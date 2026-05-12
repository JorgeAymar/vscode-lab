import { render, screen } from "@testing-library/react";

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  );
});

jest.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: jest.fn() }),
}));

import RegisterPage from "./page";

describe("Register Page", () => {
  it("shows invalid invitation message without token", async () => {
    render(<RegisterPage />);

    expect(screen.getByText("Invalid Invitation")).toBeInTheDocument();
    expect(screen.getByText("Go to Login")).toBeInTheDocument();
  });

  it("has a link to login page", () => {
    render(<RegisterPage />);
    const link = screen.getByText("Go to Login");
    expect(link.closest("a")).toHaveAttribute("href", "/login");
  });
});
