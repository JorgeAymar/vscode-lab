import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

const mockUseSession = useSession as jest.Mock;

import ActivityPage from "./page";

describe("Activity Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSession.mockReturnValue({
      data: { user: { email: "test@test.com" } },
      status: "authenticated",
    });
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ items: [], nextCursor: null, hasMore: false }),
      })
    ) as jest.Mock;
  });

  it("shows loading state", () => {
    render(<ActivityPage />);
    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows empty state after load", async () => {
    render(<ActivityPage />);
    expect(await screen.findByText("No activity recorded yet.")).toBeInTheDocument();
  });

  it("shows event count with items", async () => {
    const logs = Array.from({ length: 5 }, (_, i) => ({
      id: `log-${i}`, userId: "user-1",
      action: "LOGIN", details: "Logged in",
      projectId: null, createdAt: new Date(Date.now() - i * 86400000).toISOString(),
      project: null,
    }));
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ items: logs, nextCursor: null, hasMore: false }),
      })
    ) as jest.Mock;

    render(<ActivityPage />);
    expect(await screen.findByText(/5 events recorded/)).toBeInTheDocument();
  });

  it("displays action icons for different event types", async () => {
    const logs = [
      { id: "1", userId: "user-1", action: "OPEN_VSCODE", details: "Opened VS Code", projectId: null, createdAt: new Date().toISOString(), project: null },
      { id: "2", userId: "user-1", action: "CREATE_PROJECT", details: "Created project", projectId: null, createdAt: new Date().toISOString(), project: null },
    ];
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ items: logs, nextCursor: null, hasMore: false }),
      })
    ) as jest.Mock;

    render(<ActivityPage />);
    expect(await screen.findByText("Opened VS Code")).toBeInTheDocument();
    expect(await screen.findByText("Created project")).toBeInTheDocument();
  });
});
