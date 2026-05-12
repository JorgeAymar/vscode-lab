import { render, screen } from "@testing-library/react";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(() => ({
    data: { user: { email: "test@test.com" } },
    status: "authenticated",
  })),
}));

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  );
});

import ProjectsPage from "./page";

describe("Projects Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ owned: [], shared: [] }),
      })
    ) as jest.Mock;
  });

  it("renders heading and description", () => {
    render(<ProjectsPage />);
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Your development environments on this server")).toBeInTheDocument();
  });

  it("shows empty state", async () => {
    render(<ProjectsPage />);
    expect(await screen.findByText("No projects yet.")).toBeInTheDocument();
  });

  it("renders new project button", () => {
    render(<ProjectsPage />);
    expect(screen.getByText("+ New Project")).toBeInTheDocument();
  });

  it("shows loading state initially", () => {
    render(<ProjectsPage />);
    expect(screen.getByText("Loading projects…")).toBeInTheDocument();
  });

  it("renders project cards when data loads", async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            owned: [
              { id: "1", name: "Test API", path: "/home/labs/test/test-api", status: "running", instances: [] },
            ],
            shared: [],
          }),
      })
    ) as jest.Mock;

    render(<ProjectsPage />);
    expect(await screen.findByText("Test API")).toBeInTheDocument();
    expect(screen.getByText("Open in VS Code →")).toBeInTheDocument();
  });
});
