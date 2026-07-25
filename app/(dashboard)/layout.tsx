import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";
import { Briefcase, LayoutDashboard, ListTodo, FileText, Wand2, Plus } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user?.email) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="hidden sm:flex flex-col w-56 border-r border-border bg-card/50 backdrop-blur-md">
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 text-foreground">
            <div className="size-8 rounded-lg bg-primary flex items-center justify-center">
              <Briefcase className="size-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-sm">JobTracker</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <LayoutDashboard className="size-4" />
            Dashboard
          </Link>
          <Link
            href="/applications"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <ListTodo className="size-4" />
            Applications
          </Link>
          <Link
            href="/resume"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <FileText className="size-4" />
            My Resume
          </Link>
          <Link
            href="/tailor"
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <Wand2 className="size-4" />
            AI Tailor
          </Link>
        </nav>

        <div className="p-3 border-t border-border space-y-2">
          <div className="px-3 py-1.5 text-xs text-muted-foreground">
            {user.name || user.email}
          </div>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <LogoutButton />
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar - mobile only */}
        <nav className="sm:hidden border-b border-border bg-card/80 backdrop-blur-md px-3 py-2.5 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <MobileNav userName={user.name || user.email} />
              <div className="flex items-center gap-2">
                <div className="size-7 rounded-md bg-primary flex items-center justify-center">
                  <Briefcase className="size-3.5 text-primary-foreground" />
                </div>
                <span className="font-semibold text-sm">JobTracker</span>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <ThemeToggle />
              <LogoutButton />
            </div>
          </div>
        </nav>

        {/* Bottom tab bar - mobile only */}
        <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur-md border-t border-border sm:hidden z-50">
          <div className="grid grid-cols-4 h-14">
            <Link
              href="/"
              className="flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <LayoutDashboard className="size-4" />
              <span className="text-[10px]">Dashboard</span>
            </Link>
            <Link
              href="/applications"
              className="flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ListTodo className="size-4" />
              <span className="text-[10px]">Apps</span>
            </Link>
            <Link
              href="/resume"
              className="flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <FileText className="size-4" />
              <span className="text-[10px]">Resume</span>
            </Link>
            <Link
              href="/tailor"
              className="flex flex-col items-center justify-center gap-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Wand2 className="size-4" />
              <span className="text-[10px]">Tailor</span>
            </Link>
          </div>
        </nav>

        <main id="main-content" className="flex-1 mx-auto w-full max-w-5xl p-4 pb-20 sm:pb-6">
          {children}
        </main>
      </div>
    </div>
  );
}
