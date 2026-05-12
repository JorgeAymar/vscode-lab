import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import path from 'path';
import * as fs from 'fs';

const prisma = new PrismaClient();
const LABS_BASE = process.env.LABS_BASE_PATH || path.join(process.cwd(), '..', 'workspaces');

async function main() {
  // Refuse to seed with a default password. Operators must set a strong
  // ADMIN_PASSWORD in .env before running `prisma db seed`. This prevents
  // fresh installs from inheriting the placeholder credential that lived
  // in the original committed .env (see commit bae534f) and is therefore
  // public on GitHub.
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error(
      "ADMIN_PASSWORD must be set in .env (min 8 chars). " +
      "Generate one with: openssl rand -base64 18",
    );
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  const users = [
    { email: 'admin@vscode-lab.com', name: 'Elite Admin', role: 'admin' as const },
    { email: 'validator@vscode-lab.com', name: 'QA Specialist', role: 'qa' as const },
    { email: 'shipyard@vscode-lab.com', name: 'Release Master', role: 'deployer' as const },
    { email: 'coder@vscode-lab.com', name: 'Senior Dev', role: 'user' as const },
  ];

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { password: hashedPassword, role: u.role },
      create: { email: u.email, name: u.name, password: hashedPassword, role: u.role },
    });
    console.log(`User: ${user.email} (${user.role})`);

    const userDir = path.join(LABS_BASE, user.email.split('@')[0]);
    fs.mkdirSync(userDir, { recursive: true });

    // Check if user already has a project; avoid duplicates
    const existing = await prisma.project.findFirst({
      where: { userId: user.id, name: `Lab-${u.role}-Core` },
    });

    if (!existing) {
      const projectDir = path.join(userDir, 'core');
      fs.mkdirSync(projectDir, { recursive: true });

      await prisma.project.create({
        data: {
          name: `Lab-${u.role}-Core`,
          path: projectDir,
          userId: user.id,
          status: 'active',
        },
      });
      console.log(`  Project: Lab-${u.role}-Core -> ${projectDir}`);
    } else {
      const oldPath = existing.path;
      const newPath = path.join(userDir, 'core');
      if (oldPath !== newPath) {
        await prisma.project.update({
          where: { id: existing.id },
          data: { path: newPath },
        });
        console.log(`  Project path updated: ${oldPath} -> ${newPath}`);
      }
      fs.mkdirSync(newPath, { recursive: true });
    }
  }

  console.log('\nSeed complete.');
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
