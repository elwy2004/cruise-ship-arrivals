"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowRightLeft,
  BookOpen,
  ChevronsLeft,
  ChevronsRight,
  ExternalLink,
  FileText,
  HelpCircle,
  Home,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Navigation,
  RefreshCw,
  Settings,
  Ship,
  Trash2,
  UserCircle,
  Compass,
  Sailboat,
  Users,
  Waves,
  X,
  CreditCard,
} from "lucide-react";
import { createAuthClient } from "better-auth/react";
import { atLeast, roleLabels, type Role } from "@/cms/roles";
import { refreshSiteAction } from "@/app/admin/actions";
import { AdminProviders, Badge, Button, useToast } from "./ui";

const authClient = createAuthClient();

type Item = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; min?: Role };
const groups: { label: string; items: Item[] }[] = [
  { label: "", items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboard }] },
  {
    label: "Content",
    items: [
      { href: "/admin/content/home", label: "Homepage", icon: Home },
      { href: "/admin/content/page", label: "Pages", icon: FileText },
      { href: "/admin/content/excursion", label: "Excursions", icon: Ship },
      { href: "/admin/content/port", label: "Ports", icon: MapPin },
      { href: "/admin/content/nile", label: "Nile cruises page", icon: Waves },
      { href: "/admin/content/dahabiya", label: "Dahabiyas", icon: Sailboat },
      { href: "/admin/content/tour", label: "Egypt tours", icon: Compass },
      { href: "/admin/content/post", label: "Blog posts", icon: BookOpen },
      { href: "/admin/content/faq", label: "FAQs", icon: HelpCircle },
      { href: "/admin/content/testimonial", label: "Testimonials", icon: MessageSquareQuote },
    ],
  },
  { label: "Bookings", items: [{ href: "/admin/payments", label: "Payment links", icon: CreditCard }] },
  {
    label: "Site",
    items: [
      { href: "/admin/media", label: "Media library", icon: ImageIcon },
      { href: "/admin/content/navigation", label: "Navigation", icon: Navigation },
      { href: "/admin/content/settings", label: "Site settings", icon: Settings, min: "SUPER_ADMIN" },
      { href: "/admin/redirects", label: "Redirects", icon: ArrowRightLeft, min: "SUPER_ADMIN" },
    ],
  },
  {
    label: "Admin",
    items: [
      { href: "/admin/trash", label: "Trash", icon: Trash2 },
      { href: "/admin/activity", label: "Activity log", icon: Activity },
      { href: "/admin/users", label: "Users", icon: Users, min: "SUPER_ADMIN" },
      { href: "/admin/account", label: "My account", icon: UserCircle },
    ],
  },
];

/** Lets editors warn before navigating away from unsaved changes. */
const DirtyContext = createContext<{ setDirty: (v: boolean) => void; confirmLeave: () => boolean }>({
  setDirty: () => {},
  confirmLeave: () => true,
});
export const useUnsavedGuard = () => useContext(DirtyContext);

/** An admin link that asks before leaving a form with unsaved changes. */
export function AdminLink(props: React.ComponentProps<typeof NextLink>) {
  const { confirmLeave } = useUnsavedGuard();
  return <NextLink {...props} onClick={(e) => (confirmLeave() ? props.onClick?.(e) : e.preventDefault())} />;
}

export function AdminShell({ user, children }: { user: { name: string; email: string; role: Role }; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dirty = useRef(false);

  useEffect(() => {
    try {
      // Restore the sidebar preference after hydration.
       
      setCollapsed(localStorage.getItem("admin-sidebar") === "collapsed");
    } catch {}
  }, []);
  useEffect(() => {
    // Close the mobile menu after navigating.
     
    setMobileOpen(false);
  }, [pathname]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const guard = {
    setDirty: (v: boolean) => {
      dirty.current = v;
    },
    confirmLeave: () => {
      if (!dirty.current) return true;
      const ok = window.confirm("You have unsaved changes. Leave this page and lose them?");
      if (ok) dirty.current = false;
      return ok;
    },
  };

  function toggle() {
    setCollapsed((c) => {
      try {
        localStorage.setItem("admin-sidebar", c ? "open" : "collapsed");
      } catch {}
      return !c;
    });
  }

  const nav = (compact: boolean) => (
    <nav aria-label="Admin" className="flex-1 overflow-y-auto px-2 py-3">
      {groups.map((g) => {
        const items = g.items.filter((i) => !i.min || atLeast(user.role, i.min));
        if (!items.length) return null;
        return (
          <div key={g.label || "main"} className="mb-4">
            {g.label && !compact && <p className="px-3 pb-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-ivory/45">{g.label}</p>}
            <ul className="space-y-0.5">
              {items.map((i) => {
                const active = i.href === "/admin" ? pathname === "/admin" : pathname === i.href || pathname.startsWith(`${i.href}/`);
                return (
                  <li key={i.href}>
                    <AdminLink
                      href={i.href}
                      title={compact ? i.label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-10 items-center gap-3 rounded-md px-3 text-[0.92rem] font-medium transition ${
                        active ? "bg-white/12 text-white" : "text-ivory/75 hover:bg-white/8 hover:text-white"
                      } ${compact ? "justify-center px-0" : ""}`}
                    >
                      <i.icon className="h-[1.1rem] w-[1.1rem] shrink-0" aria-hidden="true" />
                      <span className={compact ? "sr-only" : ""}>{i.label}</span>
                    </AdminLink>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );

  return (
    <AdminProviders>
      <DirtyContext.Provider value={guard}>
        <div className="flex min-h-dvh">
          {/* Desktop sidebar */}
          <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col bg-navy-deep text-ivory transition-[width] lg:flex ${collapsed ? "w-[4.25rem]" : "w-64"}`}>
            <div className={`flex h-16 items-center border-b border-white/10 ${collapsed ? "justify-center" : "justify-between px-4"}`}>
              {!collapsed && <span className="font-display text-[1.05rem] font-bold">Cruise Ship Arrivals</span>}
              <button
                type="button"
                onClick={toggle}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                aria-expanded={!collapsed}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-ivory/70 hover:bg-white/10 hover:text-white"
              >
                {collapsed ? <ChevronsRight className="h-5 w-5" aria-hidden="true" /> : <ChevronsLeft className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
            {nav(collapsed)}
          </aside>

          {/* Mobile drawer */}
          {mobileOpen && (
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
              <div className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
              <aside className="relative flex h-full w-72 max-w-[85%] flex-col bg-navy-deep text-ivory">
                <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                  <span className="font-display font-bold">Cruise Ship Arrivals</span>
                  <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close menu" className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-white/10">
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                </div>
                {nav(false)}
              </aside>
            </div>
          )}

          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar user={user} onMenu={() => setMobileOpen(true)} />
            <main id="admin-main" className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
              {children}
            </main>
          </div>
        </div>
      </DirtyContext.Provider>
    </AdminProviders>
  );
}

function TopBar({ user, onMenu }: { user: { name: string; email: string; role: Role }; onMenu: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { confirmLeave } = useUnsavedGuard();
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} aria-label="Open admin menu" className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 lg:hidden">
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="flex-1" />
      {atLeast(user.role, "EDITOR") && (
        <Button
          size="sm"
          variant="ghost"
          busy={busy}
          title="Use after importing content outside the admin"
          onClick={async () => {
            setBusy(true);
            const r = await refreshSiteAction();
            setBusy(false);
            toast(r.ok ? r.message! : r.error, r.ok ? "success" : "error");
          }}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Refresh site</span>
        </Button>
      )}
      <a href="/" target="_blank" rel="noopener" className="inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 text-[0.85rem] font-semibold text-slate-700 hover:bg-slate-100">
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">View site</span>
      </a>
      <div className="hidden text-right leading-tight md:block">
        <p className="text-[0.88rem] font-semibold text-slate-900">{user.name}</p>
        <p className="text-[0.75rem] text-slate-500">{user.email}</p>
      </div>
      <Badge tone={user.role === "SUPER_ADMIN" ? "blue" : user.role === "EDITOR" ? "green" : "slate"}>{roleLabels[user.role]}</Badge>
      <Button
        size="sm"
        variant="ghost"
        aria-label="Sign out"
        onClick={async () => {
          if (!confirmLeave()) return;
          await authClient.signOut();
          router.replace("/admin/login");
          router.refresh();
        }}
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
      </Button>
    </header>
  );
}
