import { render, screen } from "@testing-library/react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

jest.mock("next-auth/react", () => ({
  signIn: jest.fn(),
}));

const mockPush = jest.fn();
const mockRefresh = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
  useSearchParams: jest.fn(),
}));

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  );
});

jest.mock("@/components/Providers", () => ({
  Providers: ({ children }: any) => <>{children}</>,
}));

import LoginPage from "./page";

describe("Login Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams());
  });

  it("renders login form with all fields", () => {
    render(<LoginPage />);

    expect(screen.getByText("Welcome back")).toBeInTheDocument();
    expect(screen.getByText("Sign in to your private workspace")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@agency.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
    expect(screen.getByText("Sign In")).toBeInTheDocument();
    expect(screen.getByText("RECOVER")).toBeInTheDocument();
    expect(screen.getByText("Request Invitation")).toBeInTheDocument();
  });

  it("renders left decoration panel with branding", () => {
    render(<LoginPage />);

    expect(screen.getByText("VSCode Lab")).toBeInTheDocument();
    expect(screen.getByText("Premium IDE.")).toBeInTheDocument();
  });

  it("shows success message when registered param is present", () => {
    (useSearchParams as jest.Mock).mockReturnValue(
      new URLSearchParams("registered=true")
    );

    render(<LoginPage />);
    expect(screen.getByText("Account created successfully. Please sign in.")).toBeInTheDocument();
  });

  it("has password show/hide toggle", () => {
    render(<LoginPage />);
    expect(screen.getByText("Show")).toBeInTheDocument();
  });

  it("has labels with correct text", () => {
    render(<LoginPage />);
    expect(screen.getByText("Email Address")).toBeInTheDocument();
    expect(screen.getByText("Password")).toBeInTheDocument();
  });

  it("has forgot password link", () => {
    render(<LoginPage />);
    const recoverLink = screen.getByText("RECOVER");
    expect(recoverLink.closest("a")).toHaveAttribute("href", "/forgot-password");
  });
});
