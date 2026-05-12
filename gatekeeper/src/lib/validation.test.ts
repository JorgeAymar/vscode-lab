import { validateEmail, validateProjectName, validatePassword, stripHtml } from "./validation";

describe("validateEmail", () => {
  it("accepts valid emails", () => {
    expect(validateEmail("user@example.com")).toBeNull();
    expect(validateEmail("test@agency.io")).toBeNull();
    expect(validateEmail("name+tag@company.co.uk")).toBeNull();
  });

  it("rejects empty email", () => {
    expect(validateEmail("")).toBe("Invalid email address");
  });

  it("rejects whitespace-only email", () => {
    expect(validateEmail("   ")).toBe("Invalid email format");
  });

  it("rejects email without @", () => {
    expect(validateEmail("notanemail")).toBe("Invalid email format");
  });

  it("rejects email without domain", () => {
    expect(validateEmail("user@")).toBe("Invalid email format");
  });

  it("rejects overly long email", () => {
    expect(validateEmail("a".repeat(255) + "@b.com")).toBe("Invalid email address");
  });
});

describe("validateProjectName", () => {
  it("accepts valid project names", () => {
    expect(validateProjectName("my-api")).toBeNull();
    expect(validateProjectName("Frontend App v2")).toBeNull();
    expect(validateProjectName("test_project-1")).toBeNull();
  });

  it("rejects empty name", () => {
    expect(validateProjectName("")).toBe("Project name is required");
    expect(validateProjectName("   ")).toBe("Project name is required");
  });

  it("rejects names with invalid characters", () => {
    expect(validateProjectName("project/foo")).toBe("Project name contains invalid characters");
    expect(validateProjectName("project;rm -rf")).toBe("Project name contains invalid characters");
  });

  it("rejects overly long names", () => {
    expect(validateProjectName("a".repeat(101))).toBe("Project name must be 100 characters or less");
  });
});

describe("validatePassword", () => {
  it("accepts passwords 8+ chars", () => {
    expect(validatePassword("12345678")).toBeNull();
    expect(validatePassword("a".repeat(128))).toBeNull();
  });

  it("rejects short passwords", () => {
    expect(validatePassword("1234567")).toBe("Password must be at least 8 characters");
  });

  it("rejects empty password", () => {
    expect(validatePassword("")).toBe("Password must be at least 8 characters");
  });

  it("rejects overly long password", () => {
    expect(validatePassword("a".repeat(129))).toBe("Password must be 128 characters or less");
  });
});

describe("stripHtml", () => {
  it("removes HTML tags", () => {
    expect(stripHtml("<script>alert('xss')</script>")).toBe("alert('xss')");
    expect(stripHtml("<p>Hello <b>world</b></p>")).toBe("Hello world");
  });

  it("returns plain text unchanged", () => {
    expect(stripHtml("hello world")).toBe("hello world");
  });
});
