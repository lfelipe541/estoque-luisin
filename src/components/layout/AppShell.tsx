import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Package, Wrench, Sparkles, BarChart3, ShoppingCart, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { toast } from "sonner";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const nav: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/app/materiais", label: "Materiais", icon: Package },
  { to: "/app/equipamentos", label: "Equipamentos", icon: Wrench },
  { to: "/app/tatuagens", label: "Tatuagens", icon: Sparkles },
  { to: "/app/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/app/compras", label: "Compras", icon: ShoppingCart },
];

export function AppShell({ children, title }: { children: ReactNode; title?: string }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();

  async function signOut() {
    await supabase.auth.signOut();
    toast.success("Você saiu da conta.");
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex fixed inset-y-0 left-0 w-60 flex-col border-r border-border bg-sidebar p-4">
        <Link to="/app" className="flex items-center gap-2 px-2 py-3">
          <div className="size-8 rounded-lg bg-primary grid place-items-center text-primary-foreground font-bold">I</div>
          <span className="font-semibold tracking-tight">Inkwell</span>
        </Link>
        <nav className="mt-4 flex-1 space-y-1">
          {nav.map((n) => {
            const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to as string}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                )}
              >
                <Icon className="size-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <Button variant="ghost" size="sm" onClick={signOut} className="justify-start gap-2">
          <LogOut className="size-4" /> Sair
        </Button>
      </aside>

      <main className="md:ml-60 pb-20 md:pb-0">
        <header className="sticky top-0 z-10 backdrop-blur bg-background/80 border-b border-border px-4 md:px-8 py-4">
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        </header>
        <div className="px-4 md:px-8 py-6">{children}</div>
      </main>

      {/* Bottom nav mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 border-t border-border bg-sidebar/95 backdrop-blur grid grid-cols-6">
        {nav.map((n) => {
          const active = n.exact ? pathname === n.to : pathname.startsWith(n.to);
          const Icon = n.icon;
          return (
            <Link
              key={n.to}
              to={n.to as string}
              className={cn(
                "flex flex-col items-center gap-1 py-2 text-[10px]",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="size-5" />
              {n.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}