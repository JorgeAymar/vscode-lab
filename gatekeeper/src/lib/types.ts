import { DefaultSession } from "next-auth";

export type Role = "admin" | "qa" | "deployer" | "user";

export interface SessionUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role: Role;
}

export interface SessionWithRole extends DefaultSession {
  user: SessionUser;
}
