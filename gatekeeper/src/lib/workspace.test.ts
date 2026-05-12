import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { getUserDir, getProjectDir, ensureDir, LABS_BASE } from "./workspace";

describe("workspace helpers", () => {
  it("getUserDir extracts the email local-part as the dir name", () => {
    const dir = getUserDir("alice@example.com");
    expect(dir).toBe(path.join(LABS_BASE, "alice"));
  });

  it("getProjectDir nests project id under the user dir", () => {
    const dir = getProjectDir("bob@x.com", "cmp1abc");
    expect(dir).toBe(path.join(LABS_BASE, "bob", "cmp1abc"));
  });

  it("ensureDir creates nested dirs idempotently", () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "ws-"));
    const target = path.join(tmpRoot, "a", "b", "c");
    ensureDir(target);
    expect(fs.existsSync(target)).toBe(true);
    // calling again must not throw
    ensureDir(target);
    expect(fs.existsSync(target)).toBe(true);
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });
});
