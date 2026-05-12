import * as fs from "fs";
import * as path from "path";

export const LABS_BASE = process.env.LABS_BASE_PATH || path.join(process.cwd(), "..", "workspaces");

export function getUserDir(email: string): string {
  return path.join(LABS_BASE, email.split("@")[0]);
}

export function getProjectDir(email: string, projectId: string): string {
  // Folder name is the project's cuid (stable, unique, filesystem-safe).
  // Display name is kept only in DB.
  return path.join(getUserDir(email), projectId);
}

export function ensureDir(dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
}
