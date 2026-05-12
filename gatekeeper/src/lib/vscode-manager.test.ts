jest.mock("child_process", () => {
  const mockProcess = {
    kill: jest.fn(),
    stdout: { on: jest.fn() },
    stderr: { on: jest.fn() },
    on: jest.fn((_e: string, _cb: () => void) => {}),
  };
  return { spawn: jest.fn(() => mockProcess) };
});

jest.mock("http", () => ({
  get: jest.fn((_url: string, cb: (res: any) => void) => {
    const mockRes = { statusCode: 200, on: jest.fn() };
    if (cb) cb(mockRes);
    return { on: jest.fn(), setTimeout: jest.fn(_cb => {}), destroy: jest.fn() };
  }),
}));

describe("VSCodeManager", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.resetModules();
  });

  it("is a singleton", () => {
    const mgr = require("./vscode-manager").vscodeManager;
    expect(mgr).toBeDefined();
    expect(mgr.startInstance).toBeDefined();
    expect(mgr.stopInstance).toBeDefined();
    expect(mgr.getPort).toBeDefined();
  });

  it("starts an instance and returns a port", async () => {
    const mgr = require("./vscode-manager").vscodeManager;
    const healthSpy = jest.spyOn(mgr as any, "waitForHealth").mockResolvedValue(true);

    const port = await mgr.startInstance("proj-1", "/tmp/test");
    expect(port).toBeGreaterThanOrEqual(3001);
    const cp = require("child_process");
    expect(cp.spawn).toHaveBeenCalledTimes(1);
  });

  it("stops an instance", async () => {
    const mgr = require("./vscode-manager").vscodeManager;
    jest.spyOn(mgr as any, "waitForHealth").mockResolvedValue(true);

    await mgr.startInstance("proj-1", "/tmp/test");
    mgr.stopInstance("proj-1");
    expect(mgr.getPort("proj-1")).toBeUndefined();
  });

  it("returns undefined for non-existent instance", () => {
    const mgr = require("./vscode-manager").vscodeManager;
    expect(mgr.getPort("nonexistent")).toBeUndefined();
  });

  it("rejects if health check fails", async () => {
    const mgr = require("./vscode-manager").vscodeManager;
    jest.spyOn(mgr as any, "waitForHealth").mockResolvedValue(false);

    await expect(mgr.startInstance("proj-1", "/tmp/test")).rejects.toThrow();
  });

  it("cleanup removes old instances", async () => {
    const mgr = require("./vscode-manager").vscodeManager;
    jest.spyOn(mgr as any, "waitForHealth").mockResolvedValue(true);

    await mgr.startInstance("proj-1", "/tmp/test");
    const instance = (mgr as any).instances.get("proj-1");
    instance.startedAt = Date.now() - 7_200_000;

    (mgr as any).cleanup();
    expect(mgr.getPort("proj-1")).toBeUndefined();
  });
});
