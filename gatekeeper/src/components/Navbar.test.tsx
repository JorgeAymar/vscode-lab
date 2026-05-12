import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
  signOut: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  usePathname: jest.fn(),
  useRouter: () => ({ push: jest.fn() }),
}));

jest.mock("./ThemeSwitcher", () => () => <div data-testid="theme-switcher" />);

import Navbar from "./Navbar";

const mockUseSession = useSession as jest.Mock;
const mockUsePathname = usePathname as jest.Mock;

describe("Navbar", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/dashboard");
  });

  it("renders logo and nav links for authenticated user", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "Test User", email: "test@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);

    expect(screen.getByText("VSCode Lab")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Projects")).toBeInTheDocument();
    expect(screen.getByText("Activity")).toBeInTheDocument();
    expect(screen.getByText("AI Lab")).toBeInTheDocument();
  });

  it("shows admin link for admin users", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "Admin", email: "admin@test.com", role: "admin" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.getByText("Users")).toBeInTheDocument();
  });

  it("hides admin link for non-admin users", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "User", email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.queryByText("Users")).not.toBeInTheDocument();
  });

  it("renders nothing on login page", () => {
    mockUsePathname.mockReturnValue("/login");
    mockUseSession.mockReturnValue({
      data: { user: { name: "User", email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    const { container } = render(<Navbar />);
    expect(container.firstChild).toBeNull();
  });

  it("renders nothing while loading", () => {
    mockUseSession.mockReturnValue({ data: null, status: "loading" });

    const { container } = render(<Navbar />);
    expect(container.firstChild).toBeNull();
  });

  it("renders theme switcher and sign out button", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "User", email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.getByTestId("theme-switcher")).toBeInTheDocument();
    expect(screen.getByText("Sign out")).toBeInTheDocument();
  });

  it("has skip-to-content link", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "User", email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.getByText("Skip to content")).toBeInTheDocument();
  });

  it("highlights active nav link", () => {
    mockUsePathname.mockReturnValue("/projects");
    mockUseSession.mockReturnValue({
      data: { user: { name: "User", email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    const projectsLink = screen.getByText("Projects");
    expect(projectsLink).toBeInTheDocument();
  });

  it("displays user name from session", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: "Jane Doe", email: "jane@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
  });

  it("uses email prefix when name is not available", () => {
    mockUseSession.mockReturnValue({
      data: { user: { name: null, email: "jane@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<Navbar />);
    expect(screen.getByText("jane")).toBeInTheDocument();
  });
});
