import { render, screen } from "@testing-library/react";
import { useSession } from "next-auth/react";

jest.mock("next-auth/react", () => ({
  useSession: jest.fn(),
}));

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

// jsdom doesn't implement scrollTo
Element.prototype.scrollTo = jest.fn() as any;

import AILabPage from "./page";

const mockUseSession = useSession as jest.Mock;

describe("AI Lab Page", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseSession.mockReturnValue({
      data: { user: { email: "test@test.com" } },
      status: "authenticated",
    });
    Storage.prototype.getItem = jest.fn(() => null);
    Storage.prototype.setItem = jest.fn();
  });

  it("renders heading and model selector", () => {
    render(<AILabPage />);
    expect(screen.getByText("AI Lab")).toBeInTheDocument();
    expect(screen.getByDisplayValue("DeepSeek R1")).toBeInTheDocument();
  });

  it("shows empty state with suggestions", () => {
    render(<AILabPage />);
    expect(screen.getByText("Ready to help")).toBeInTheDocument();
    expect(screen.getByText("Explain this codebase")).toBeInTheDocument();
    expect(screen.getByText("Help me debug")).toBeInTheDocument();
    expect(screen.getByText("Write a README")).toBeInTheDocument();
    expect(screen.getByText("Review this code")).toBeInTheDocument();
  });

  it("renders clear button", () => {
    render(<AILabPage />);
    expect(screen.getByText("Clear")).toBeInTheDocument();
  });

  it("shows Ollama provider info", () => {
    render(<AILabPage />);
    expect(screen.getByText(/ollama.labshub.cc/)).toBeInTheDocument();
  });

  it("restores messages from localStorage", () => {
    const saved = JSON.stringify({
      messages: [{ role: "user", content: "hello" }],
      model: "llama3.2:3b",
    });
    Storage.prototype.getItem = jest.fn(() => saved);

    render(<AILabPage />);
    expect(screen.getByText("hello")).toBeInTheDocument();
  });
});
