import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

jest.mock("@/components/PersonalTodo", () => ({
  __esModule: true,
  default: () => <div data-testid="personal-todo">Tasks</div>,
}));

jest.mock("@/lib/auth", () => ({ authOptions: {} }));
jest.mock("@/lib/prisma", () => ({
  prisma: {
    project: { findMany: jest.fn(), count: jest.fn() },
    sharedProject: { findMany: jest.fn() },
    usageLog: { findMany: jest.fn(), count: jest.fn() },
    user: { findMany: jest.fn(), count: jest.fn() },
    instance: { count: jest.fn() },
  },
}));

jest.mock("next-auth/next", () => ({
  getServerSession: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));

const mockGetServerSession = jest.requireMock("next-auth/next").getServerSession;
const mockPrisma = jest.requireMock("@/lib/prisma").prisma;

describe("Dashboard Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockGetServerSession.mockResolvedValue({
      user: { id: "user-1", name: "Test Developer", email: "test@test.com", role: "user" },
    });

    mockPrisma.project.findMany.mockResolvedValue([]);
    mockPrisma.sharedProject.findMany.mockResolvedValue([]);
    mockPrisma.usageLog.findMany.mockResolvedValue([]);
    mockPrisma.user.findMany.mockResolvedValue([]);
  });

  it("redirects unauthenticated users", async () => {
    mockGetServerSession.mockResolvedValue(null);
    const { redirect } = jest.requireMock("next/navigation");

    try {
      const DashboardPage = (await import("./page")).default;
      await DashboardPage();
    } catch {}

    expect(redirect).toHaveBeenCalledWith("/login");
  });

  it("renders user name and heading", async () => {
    const DashboardPage = (await import("./page")).default;
    const { container } = render(await DashboardPage());

    expect(screen.getByText("Welcome back, Test")).toBeInTheDocument();
    expect(screen.getByText("Here's your workspace overview")).toBeInTheDocument();
  });

  it("shows empty state when no projects", async () => {
    const DashboardPage = (await import("./page")).default;
    render(await DashboardPage());

    expect(screen.getByText("No environments yet.")).toBeInTheDocument();
  });

  it("shows stat cards with zero values", async () => {
    const DashboardPage = (await import("./page")).default;
    render(await DashboardPage());

    expect(screen.getByText("My Projects")).toBeInTheDocument();
    expect(screen.getByText("Active Instances")).toBeInTheDocument();
    expect(screen.getByText("Sessions")).toBeInTheDocument();
    expect(screen.getByText("Last Active")).toBeInTheDocument();
  });

  it("shows team section", async () => {
    const DashboardPage = (await import("./page")).default;
    render(await DashboardPage());

    expect(screen.getByText(/members/)).toBeInTheDocument();
  });
});
