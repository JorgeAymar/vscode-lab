/**
 * Unit tests for the Coder OSS client. Mocks `fetch` and `@/lib/prisma`
 * so no real network call or DB write happens.
 */

import {
  getOrCreateUser,
  getOrCreateWorkspace,
  startWorkspace,
  stopWorkspace,
  deleteWorkspace,
  getTemplateId,
  CoderError,
  _resetCaches,
} from "./client";

// ─── Prisma mock ───────────────────────────────────────────────────────────
const userFindUnique = jest.fn();
const userUpdate = jest.fn();
const projectFindUnique = jest.fn();
const projectUpdate = jest.fn();

jest.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      get findUnique() { return userFindUnique; },
      get update() { return userUpdate; },
    },
    project: {
      get findUnique() { return projectFindUnique; },
      get update() { return projectUpdate; },
    },
  },
}));

// ─── fetch mock ─────────────────────────────────────────────────────────────
type Route = {
  method?: string;
  matcher: RegExp;
  reply: { status: number; body: unknown };
};

let routes: Route[] = [];
let calls: { method: string; path: string; body?: any }[] = [];

function setRoutes(rs: Route[]) {
  routes = rs;
  calls = [];
}

beforeAll(() => {
  process.env.CODER_URL = "http://coder.test";
  process.env.CODER_SESSION_TOKEN = "test-token";
  process.env.CODER_TEMPLATE_NAME = "docker-local";

  (global.fetch as jest.Mock) = jest.fn(async (url: string, init: RequestInit = {}) => {
    const u = new URL(url);
    const path = u.pathname;
    const method = (init.method || "GET").toUpperCase();
    let body: any;
    if (init.body) {
      try { body = JSON.parse(init.body as string); } catch { body = init.body; }
    }
    calls.push({ method, path, body });

    const match = routes.find(
      (r) => (!r.method || r.method === method) && r.matcher.test(path),
    );
    if (!match) {
      return {
        ok: false,
        status: 599,
        text: async () => `no route matched for ${method} ${path}`,
      } as any;
    }
    return {
      ok: match.reply.status >= 200 && match.reply.status < 300,
      status: match.reply.status,
      json: async () => match.reply.body,
      text: async () => JSON.stringify(match.reply.body),
    } as any;
  });
});

beforeEach(() => {
  userFindUnique.mockReset();
  userUpdate.mockReset();
  projectFindUnique.mockReset();
  projectUpdate.mockReset();
  _resetCaches();
});

// ─── Tests ─────────────────────────────────────────────────────────────────

describe("Coder client / getOrCreateUser", () => {
  it("returns the cached coderUserId when the Coder user still exists", async () => {
    userFindUnique.mockResolvedValue({
      id: "gk-1",
      email: "a@b.com",
      name: "A",
      coderUserId: "coder-uid-1",
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/coder-uid-1$/, reply: { status: 200, body: { id: "coder-uid-1", email: "a@b.com", username: "a", organization_ids: ["o1"] } } },
    ]);
    const id = await getOrCreateUser("gk-1");
    expect(id).toBe("coder-uid-1");
    expect(userUpdate).not.toHaveBeenCalled();
  });

  it("creates the Coder user when no cached id exists", async () => {
    userFindUnique.mockResolvedValue({
      id: "gk-2",
      email: "newcomer@vscode-lab.com",
      name: "Newcomer",
      coderUserId: null,
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/me$/, reply: { status: 200, body: { id: "svc", email: "svc@x", username: "svc", organization_ids: ["org-7"] } } },
      { method: "GET", matcher: /\/api\/v2\/users\/newcomer$/, reply: { status: 404, body: { message: "not found" } } },
      { method: "POST", matcher: /\/api\/v2\/users$/, reply: { status: 201, body: { id: "coder-uid-new", username: "newcomer", email: "newcomer@vscode-lab.com", organization_ids: ["org-7"] } } },
    ]);

    const id = await getOrCreateUser("gk-2");
    expect(id).toBe("coder-uid-new");

    const createCall = calls.find((c) => c.method === "POST" && c.path === "/api/v2/users");
    expect(createCall).toBeDefined();
    expect(createCall?.body.username).toBe("newcomer");
    expect(createCall?.body.organization_ids).toEqual(["org-7"]);

    expect(userUpdate).toHaveBeenCalledWith({
      where: { id: "gk-2" },
      data: { coderUserId: "coder-uid-new" },
    });
  });

  it("recovers from a stale cached coderUserId (404)", async () => {
    userFindUnique.mockResolvedValue({
      id: "gk-3",
      email: "rec@vscode-lab.com",
      name: "Rec",
      coderUserId: "stale-id",
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/stale-id$/, reply: { status: 404, body: { message: "gone" } } },
      { matcher: /\/api\/v2\/users\/me$/, reply: { status: 200, body: { id: "svc", email: "svc@x", username: "svc", organization_ids: ["org-1"] } } },
      { method: "GET", matcher: /\/api\/v2\/users\/rec$/, reply: { status: 404, body: { message: "no" } } },
      { method: "POST", matcher: /\/api\/v2\/users$/, reply: { status: 201, body: { id: "fresh-id", username: "rec", email: "rec@vscode-lab.com", organization_ids: ["org-1"] } } },
    ]);
    const id = await getOrCreateUser("gk-3");
    expect(id).toBe("fresh-id");
  });

  it("sanitises emails with funky chars to valid usernames", async () => {
    userFindUnique.mockResolvedValue({
      id: "gk-4",
      email: "Foo.Bar+test@vscode-lab.com",
      name: null,
      coderUserId: null,
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/me$/, reply: { status: 200, body: { id: "svc", email: "svc@x", username: "svc", organization_ids: ["o"] } } },
      { method: "GET", matcher: /\/api\/v2\/users\/foo-bar-test$/, reply: { status: 404, body: {} } },
      { method: "POST", matcher: /\/api\/v2\/users$/, reply: { status: 201, body: { id: "uid", username: "foo-bar-test", email: "Foo.Bar+test@vscode-lab.com", organization_ids: ["o"] } } },
    ]);
    await getOrCreateUser("gk-4");
    const createCall = calls.find((c) => c.method === "POST" && c.path === "/api/v2/users");
    expect(createCall?.body.username).toBe("foo-bar-test");
  });

  it("throws when the gatekeeper user does not exist", async () => {
    userFindUnique.mockResolvedValue(null);
    await expect(getOrCreateUser("missing")).rejects.toThrow("not found");
  });
});

describe("Coder client / getTemplateId", () => {
  it("looks up the configured template name", async () => {
    setRoutes([
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [
        { id: "tpl-other", name: "kubernetes" },
        { id: "tpl-docker", name: "docker-local" },
      ]}}
    ]);
    expect(await getTemplateId()).toBe("tpl-docker");
  });

  it("throws a helpful error when the template is missing", async () => {
    setRoutes([
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [] } },
    ]);
    await expect(getTemplateId()).rejects.toThrow(/docker-local.*not found/i);
  });

  it("caches the template id across calls", async () => {
    setRoutes([
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [{ id: "tpl-x", name: "docker-local" }] } },
    ]);
    await getTemplateId();
    await getTemplateId();
    const templatesCalls = calls.filter((c) => c.path === "/api/v2/templates");
    expect(templatesCalls.length).toBe(1);
  });
});

describe("Coder client / getOrCreateWorkspace", () => {
  it("creates a workspace when none exists", async () => {
    projectFindUnique.mockResolvedValue({
      id: "proj-1",
      name: "My Cool Project",
      path: "/labs/jorge/proj-1",
      coderWorkspaceId: null,
    });
    userFindUnique.mockResolvedValue({
      id: "gk-1",
      email: "jorge@vscode-lab.com",
      name: "Jorge",
      coderUserId: "coder-uid-jorge",
    });
    setRoutes([
      // user verify
      { matcher: /\/api\/v2\/users\/coder-uid-jorge$/, reply: { status: 200, body: { id: "coder-uid-jorge", email: "jorge@vscode-lab.com", username: "jorge", organization_ids: ["o1"] } } },
      // templates lookup
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [{ id: "tpl-x", name: "docker-local" }] } },
      // create workspace under that user
      { method: "POST", matcher: /\/api\/v2\/users\/coder-uid-jorge\/workspaces$/, reply: { status: 201, body: {
        id: "ws-new", name: "my-cool-project", owner_id: "coder-uid-jorge", template_id: "tpl-x",
        latest_build: { id: "b1", status: "pending", transition: "start" },
      } } },
    ]);

    const id = await getOrCreateWorkspace("gk-1", "proj-1");
    expect(id).toBe("ws-new");

    const createCall = calls.find((c) => c.method === "POST" && /workspaces$/.test(c.path));
    expect(createCall?.body.template_id).toBe("tpl-x");
    expect(createCall?.body.name).toBe("my-cool-project");

    expect(projectUpdate).toHaveBeenCalledWith({
      where: { id: "proj-1" },
      data: { coderWorkspaceId: "ws-new" },
    });
  });

  it("reuses an existing workspace when the cached id resolves", async () => {
    projectFindUnique.mockResolvedValue({
      id: "proj-2",
      name: "X",
      path: "/labs/x",
      coderWorkspaceId: "ws-existing",
    });
    setRoutes([
      { matcher: /\/api\/v2\/workspaces\/ws-existing$/, reply: { status: 200, body: { id: "ws-existing", name: "x", owner_id: "u", template_id: "t", latest_build: { id: "b", status: "running", transition: "start" } } } },
    ]);
    expect(await getOrCreateWorkspace("gk-x", "proj-2")).toBe("ws-existing");
    expect(projectUpdate).not.toHaveBeenCalled();
  });

  it("recreates the workspace when the cached id is stale", async () => {
    projectFindUnique.mockResolvedValue({
      id: "proj-3",
      name: "Recreate Me",
      path: "/labs/rm",
      coderWorkspaceId: "ws-gone",
    });
    userFindUnique.mockResolvedValue({
      id: "gk-3",
      email: "rec@vscode-lab.com",
      name: null,
      coderUserId: "coder-uid-rec",
    });
    setRoutes([
      { matcher: /\/api\/v2\/workspaces\/ws-gone$/, reply: { status: 404, body: { message: "gone" } } },
      { matcher: /\/api\/v2\/users\/coder-uid-rec$/, reply: { status: 200, body: { id: "coder-uid-rec", email: "rec@vscode-lab.com", username: "rec", organization_ids: ["o"] } } },
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [{ id: "tpl", name: "docker-local" }] } },
      { method: "POST", matcher: /\/api\/v2\/users\/coder-uid-rec\/workspaces$/, reply: { status: 201, body: { id: "ws-fresh", name: "recreate-me", owner_id: "coder-uid-rec", template_id: "tpl", latest_build: { id: "b", status: "pending", transition: "start" } } } },
    ]);
    expect(await getOrCreateWorkspace("gk-3", "proj-3")).toBe("ws-fresh");
  });

  it("falls back to a synthetic name when the project name is unsanitisable", async () => {
    projectFindUnique.mockResolvedValue({
      id: "cmpABCDEFGHwxyz",
      name: "!!!",
      path: "/x",
      coderWorkspaceId: null,
    });
    userFindUnique.mockResolvedValue({
      id: "gk-x",
      email: "x@y.com",
      name: null,
      coderUserId: "coder-uid-x",
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/coder-uid-x$/, reply: { status: 200, body: { id: "coder-uid-x", email: "x@y.com", username: "x", organization_ids: ["o"] } } },
      { matcher: /\/api\/v2\/templates$/, reply: { status: 200, body: [{ id: "t", name: "docker-local" }] } },
      { method: "POST", matcher: /\/workspaces$/, reply: { status: 201, body: { id: "ws", name: "ws-EFGHwxyz", owner_id: "coder-uid-x", template_id: "t", latest_build: { id: "b", status: "pending", transition: "start" } } } },
    ]);
    await getOrCreateWorkspace("gk-x", "cmpABCDEFGHwxyz");
    const createCall = calls.find((c) => c.method === "POST" && /workspaces$/.test(c.path));
    expect(createCall?.body.name).toMatch(/^ws-/);
  });
});

describe("Coder client / lifecycle transitions", () => {
  it("startWorkspace posts transition=start", async () => {
    setRoutes([
      { method: "POST", matcher: /\/api\/v2\/workspaces\/ws-1\/builds$/, reply: { status: 200, body: { id: "b", status: "pending", transition: "start" } } },
    ]);
    await startWorkspace("ws-1");
    const c = calls.find((x) => x.path === "/api/v2/workspaces/ws-1/builds");
    expect(c?.body.transition).toBe("start");
  });

  it("stopWorkspace posts transition=stop", async () => {
    setRoutes([
      { method: "POST", matcher: /\/builds$/, reply: { status: 200, body: { id: "b", status: "stopping", transition: "stop" } } },
    ]);
    await stopWorkspace("ws-2");
    expect(calls.at(-1)?.body.transition).toBe("stop");
  });

  it("deleteWorkspace posts transition=delete", async () => {
    setRoutes([
      { method: "POST", matcher: /\/builds$/, reply: { status: 200, body: { id: "b", status: "deleting", transition: "delete" } } },
    ]);
    await deleteWorkspace("ws-3");
    expect(calls.at(-1)?.body.transition).toBe("delete");
  });
});

describe("Coder client / error surfacing", () => {
  it("throws CoderError with the offending path and status", async () => {
    userFindUnique.mockResolvedValue({
      id: "gk-x",
      email: "e@x.com",
      name: null,
      coderUserId: "uid",
    });
    setRoutes([
      { matcher: /\/api\/v2\/users\/uid$/, reply: { status: 500, body: { message: "boom" } } },
    ]);
    await expect(getOrCreateUser("gk-x")).rejects.toBeInstanceOf(CoderError);
  });

  it("throws when CODER_SESSION_TOKEN is missing", async () => {
    const prev = process.env.CODER_SESSION_TOKEN;
    delete process.env.CODER_SESSION_TOKEN;
    try {
      setRoutes([]);
      await expect(getTemplateId()).rejects.toThrow(/CODER_SESSION_TOKEN/);
    } finally {
      process.env.CODER_SESSION_TOKEN = prev;
    }
  });
});
