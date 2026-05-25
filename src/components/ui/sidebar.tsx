"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronsUpDown,
  CreditCard,
  FileText,
  Home,
  LogOut,
  Mail,
  Mic,
  PanelLeft,
  PanelLeftClose,
  ScanSearch,
  Settings,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import {
  useBillingPortalMutation,
  useSubscriptionListQuery,
} from "@/lib/queries/subscription";
import { SidebarPlanFooter } from "@/components/ui/sidebar-plan-footer";
import { cn } from "@/lib/utils";

type SidebarItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
};

const ITEMS: SidebarItem[] = [
  { label: "Home", href: "/home", icon: Home },
  { label: "Resumes", href: "/dashboard", icon: FileText },
  { label: "Cover letter", href: "/cover-letter", icon: Mail },
  { label: "Interviews", href: "/interview", icon: Mic },
  { label: "Keyword scanner", href: "/keyword-scanner", icon: ScanSearch },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);

  if (/^\/cover-letter\/[^/]+\/edit$/.test(pathname)) return null;

  const isActive = (href: string) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        "sticky top-0 z-30 flex h-svh shrink-0 flex-col border-r border-border bg-surface",
        "transition-[width] duration-200 ease-out",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <div
        className={cn(
          "flex h-(--navbar-height) items-center border-b border-border",
          collapsed ? "justify-center px-2" : "justify-between px-4",
        )}
      >
        {!collapsed && (
          <Link
            href="/"
            className="text-lg font-normal tracking-tight text-foreground"
          >
            CookMyJob
          </Link>
        )}
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-background hover:text-foreground"
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="flex flex-col gap-1">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group flex items-center gap-3 rounded-md text-sm font-medium transition-colors",
                    collapsed ? "h-10 w-full justify-center px-0" : "h-10 px-3",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted hover:bg-background hover:text-foreground",
                  )}
                >
                  <Icon
                    size={18}
                    className={cn(
                      "shrink-0",
                      active
                        ? "text-primary-foreground"
                        : "text-muted group-hover:text-foreground",
                    )}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {!collapsed && <SidebarPlanFooter />}

      <UserMenu collapsed={collapsed} />
    </aside>
  );
}

function UserMenu({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { data: subscriptions } = useSubscriptionListQuery();
  const billingPortal = useBillingPortalMutation();
  const [open, setOpen] = React.useState(false);
  const [imgError, setImgError] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const hasSubscriptionRecord = (subscriptions?.length ?? 0) > 0;

  const handleManageBilling = () => {
    billingPortal.mutate(
      { returnUrl: `${window.location.origin}${pathname}` },
      { onError: () => toast.error("Couldn't open billing portal.") },
    );
  };

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
        },
      },
    });
    setSigningOut(false);
    setOpen(false);
  };

  if (isPending) {
    return (
      <div
        className={cn(
          "border-t border-border p-2",
          collapsed ? "flex justify-center" : "",
        )}
      >
        <div
          className={cn(
            "flex items-center gap-3 rounded-md",
            collapsed ? "h-10 w-10 justify-center" : "h-12 w-full px-2",
          )}
        >
          <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-background" />
          {!collapsed && (
            <div className="h-3 flex-1 animate-pulse rounded bg-background" />
          )}
        </div>
      </div>
    );
  }

  if (!session?.user) return null;

  const { user } = session;
  const name = user.name?.trim() || user.email || "Account";
  const initial = name.charAt(0).toUpperCase();

  return (
    <div ref={containerRef} className="relative border-t border-border p-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={collapsed ? name : undefined}
        className={cn(
          "flex w-full items-center gap-3 rounded-md text-sm font-medium text-foreground transition-colors hover:bg-background",
          collapsed ? "h-10 justify-center px-0" : "h-12 px-2",
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-semibold text-primary-foreground">
          {user.image && !imgError ? (
            <Image
              src={user.image}
              alt={name}
              width={32}
              height={32}
              className="h-full w-full object-cover"
              unoptimized
              onError={() => setImgError(true)}
            />
          ) : (
            initial
          )}
        </span>
        {!collapsed && (
          <>
            <span className="flex min-w-0 flex-1 flex-col text-left">
              <span className="truncate text-sm font-medium">{name}</span>
              {user.email && (
                <span className="truncate text-xs text-muted">
                  {user.email}
                </span>
              )}
            </span>
            <ChevronsUpDown size={14} className="shrink-0 text-muted" />
          </>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className={cn(
            "absolute bottom-full z-40 mb-2 overflow-hidden rounded-md border border-border bg-white shadow-lg",
            collapsed ? "left-full ml-2 w-48" : "left-2 right-2",
          )}
        >
          <Link
            href="/settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface"
          >
            <Settings size={14} className="text-muted" />
            Settings
          </Link>
          {hasSubscriptionRecord && (
            <button
              type="button"
              role="menuitem"
              onClick={handleManageBilling}
              disabled={billingPortal.isPending}
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface disabled:opacity-60"
            >
              <CreditCard size={14} className="text-muted" />
              {billingPortal.isPending ? "Opening…" : "Manage billing"}
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            disabled={signingOut}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-foreground transition-colors hover:bg-surface disabled:opacity-60"
          >
            <LogOut size={14} className="text-muted" />
            {signingOut ? "Signing out…" : "Logout"}
          </button>
        </div>
      )}
    </div>
  );
}
