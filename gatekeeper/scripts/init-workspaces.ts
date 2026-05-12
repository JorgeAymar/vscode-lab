import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();
const LABS_BASE = process.env.LABS_BASE_PATH || path.join(process.cwd(), "..", "workspaces");

async function main() {
  const users = await prisma.user.findMany();
  console.log(`Found ${users.length} users`);

  for (const user of users) {
    const userDir = path.join(LABS_BASE, user.email.split("@")[0]);
    fs.mkdirSync(userDir, { recursive: true });
    console.log(`  ${user.email} -> ${userDir}`);

    const projects = await prisma.project.findMany({ where: { userId: user.id } });
    for (const project of projects) {
      const oldPath = project.path;
      const projectName = path.basename(oldPath);
      const newPath = path.join(userDir, projectName);
      if (oldPath !== newPath) {
        await prisma.project.update({
          where: { id: project.id },
          data: { path: newPath },
        });
        console.log(`    Project "${project.name}": ${oldPath} -> ${newPath}`);
      }
      fs.mkdirSync(newPath, { recursive: true });
    }
  }

  console.log("\nDone. All workspace directories created.");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
