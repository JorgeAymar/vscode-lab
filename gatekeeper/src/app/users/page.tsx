import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import UsersList from "./UsersList";

const prisma = new PrismaClient();

export default async function UsersPage() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "admin") {
    redirect("/dashboard");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      invitationsSent: true,
    }
  });

  const invitations = await prisma.invitation.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-[#020617] p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <UsersList initialUsers={users} initialInvitations={invitations} />
      </div>
    </div>
  );
}
