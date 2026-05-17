"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home, Mail, PanelLeftClose, PanelLeft } from "lucide-react";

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
    </aside>
  );
}
