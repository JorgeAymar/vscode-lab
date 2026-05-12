import type { Role } from "./types";

export type Permission = keyof typeof PERMISSIONS;

export const PERMISSIONS = {
  MANAGE_USERS: ["admin" as Role],
  CREATE_PROJECT: ["admin" as Role, "deployer" as Role, "developer" as Role],
  DELETE_PROJECT: ["admin" as Role],
  VIEW_LOGS: ["admin" as Role, "qa" as Role],
  ACCESS_AI: ["admin" as Role, "qa" as Role, "deployer" as Role, "developer" as Role, "user" as Role],
};

export function canPerform(role: Role, action: Permission): boolean {
  const allowedRoles = PERMISSIONS[action];
  return allowedRoles.includes(role);
}
