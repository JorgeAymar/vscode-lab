import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const projects = await prisma.project.findMany({
    where: { userId: (session.user as any).id },
    include: { instances: true }
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">VSCode Lab Dashboard</h1>
            <p className="text-slate-500 mt-2 text-lg">Welcome back, <span className="font-bold text-slate-900 dark:text-slate-200">{session.user?.name || session.user?.email}</span></p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all active:scale-95">
            + New Project
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800">
              <p className="text-slate-400 text-lg">No projects yet. Start by creating one!</p>
            </div>
          ) : (
            projects.map(project => (
              <div key={project.id} className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-all group">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <span className="text-2xl">📁</span>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${project.status === 'running' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {project.status}
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white">{project.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-mono truncate">{project.path}</p>
                
                <div className="mt-8">
                  <Link 
                    href={`/api/vscode/open?projectId=${project.id}`}
                    className="block w-full py-3 bg-slate-900 dark:bg-slate-800 hover:bg-blue-600 dark:hover:bg-blue-600 text-white text-center font-bold rounded-xl transition-colors"
                  >
                    Launch Editor
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
