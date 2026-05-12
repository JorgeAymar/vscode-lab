import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import type { Role } from "./types";
import { checkRateLimit } from "./rate-limit";

class TooManyAttemptsError extends Error {
  constructor() {
    super("Too many login attempts. Try again later.");
    this.name = "TooManyAttemptsError";
  }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      language: string;
    } & import("next-auth").DefaultSession["user"];
  }
  interface User {
    role: Role;
    language?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    language: string;
  }
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.toLowerCase();

        // Per-account rate limit: 10 attempts / 15 min. Stops brute force
        // against a single user no matter how many IPs the attacker rotates.
        const accountKey = `login:account:${email}`;
        const accountRate = checkRateLimit(accountKey, { limit: 10, windowMs: 15 * 60_000 });
        if (!accountRate.allowed) {
          throw new TooManyAttemptsError();
        }

        // Per-IP rate limit: 20 attempts / 15 min. Stops password spraying
        // across many accounts from a single source.
        const ip = (req?.headers?.["x-forwarded-for"] as string | undefined)?.split(",")[0].trim()
          || (req?.headers?.["x-real-ip"] as string | undefined)
          || "unknown";
        const ipRate = checkRateLimit(`login:ip:${ip}`, { limit: 20, windowMs: 15 * 60_000 });
        if (!ipRate.allowed) {
          throw new TooManyAttemptsError();
        }

        const user = await prisma.user.findUnique({
          where: { email }
        });

        if (!user || !bcrypt.compareSync(credentials.password, user.password)) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as Role,
          language: user.language || "en",
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.language = user.language || "en";
        // Persist display fields so client useSession() shows them without a re-fetch.
        token.name = user.name ?? token.name;
        token.email = user.email ?? token.email;
      }
      // Refresh fields from DB when the client calls update() (e.g., after
      // editing the profile). Must include `name` and `email` so the UserMenu
      // and other session.user.* readers see the new value instantly.
      if (trigger === "update" && token.id) {
        const fresh = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { name: true, email: true, language: true, role: true },
        });
        if (fresh) {
          token.name = fresh.name;
          token.email = fresh.email;
          token.language = fresh.language || "en";
          token.role = fresh.role as Role;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.language = token.language || "en";
        // Bridge the JWT name/email back into the session so UserMenu reflects edits.
        if (token.name) session.user.name = token.name as string;
        if (token.email) session.user.email = token.email as string;
      }
      return session;
    }
  }
};
