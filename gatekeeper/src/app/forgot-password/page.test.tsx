import { render, screen } from "@testing-library/react";

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  );
});

import ForgotPasswordPage from "./page";

describe("Forgot Password Page", () => {
  it("renders heading and form", () => {
    render(<ForgotPasswordPage />);

    expect(screen.getByText("Recover Password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("name@company.com")).toBeInTheDocument();
    expect(screen.getByText("Send Recovery Link")).toBeInTheDocument();
  });

  it("has return link", () => {
    render(<ForgotPasswordPage />);
    const returnLink = screen.getByText("Return to Login");
    expect(returnLink.closest("a")).toHaveAttribute("href", "/login");
  });

  it("has email input with required attribute", () => {
    render(<ForgotPasswordPage />);
    const input = screen.getByPlaceholderText("name@company.com");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toBeRequired();
  });
});
