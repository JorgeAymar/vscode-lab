import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
}));

jest.mock("next/link", () => {
  return ({ children, href, ...props }: any) => (
    <a href={href} {...props}>{children}</a>
  );
});

import AdminPage from "./page";

const mockUseSession = useSession as jest.Mock;

describe("Admin Page (Invitations)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    ) as jest.Mock;
    global.navigator.clipboard = { writeText: jest.fn() } as any;
  });

  it("redirects non-admin users to dashboard", () => {
    mockUseSession.mockReturnValue({
      data: { user: { email: "user@test.com", role: "user" } },
      status: "authenticated",
    });

    render(<AdminPage />);
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  it("redirects unauthenticated users to dashboard", () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: "unauthenticated",
    });

    render(<AdminPage />);
    expect(mockPush).toHaveBeenCalledWith("/dashboard");
  });

  it("renders without crashing in loading state", () => {
    mockUseSession.mockReturnValue({
      data: null,
      status: "loading",
    });

    const { container } = render(<AdminPage />);
    expect(container).toBeInTheDocument();
  });
});
