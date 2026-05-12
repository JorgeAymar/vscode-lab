import * as fs from "fs";
import * as path from "path";

export const LABS_BASE = process.env.LABS_BASE_PATH || path.join(process.cwd(), "..", "workspaces");

export function getUserDir(email: string): string {
  return path.join(LABS_BASE, email.split("@")[0]);
}

export function getProjectDir(email: string, projectName: string): string {
  const safeName = projectName.trim().replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 64);
  return path.join(getUserDir(email), safeName);
}

export function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}
