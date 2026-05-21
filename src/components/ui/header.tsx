"use client";

import React from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { MenuToggleIcon } from "@/components/ui/menu-toggle-icon";
import { cn } from "@/lib/utils";
import { GetStartedButton } from "../getStartedButton";

const NAV_LINKS = [
  { label: "Features", href: "#features" },
  { label: "Workflow", href: "#workflow" },
  { label: "Pricing", href: "#pricing" },
  { label: "Compare", href: "/compare" },
  { label: "Agents", href: "/agents" },
  { label: "Docs", href: "/docs" },
  { label: "Login", href: "/login" },
];

export function Header() {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  const { data: session } = authClient.useSession();

  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const handleLoginClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (session) {
      router.push("/dashboard");
    } else {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`,
      });
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-white">
      <div className="container">
        <div className="grid h-(--navbar-height) w-full grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center justify-self-start">
            <Link href="/" className="font-normal text-xl tracking-tight text-foreground">
              CookMyJob
            </Link>
          </div>

          <nav className="hidden lg:flex lg:justify-self-center">
            <ul className="flex flex-row items-center gap-10">
              {NAV_LINKS.map((link) => {
                const isLogin = link.href === "/login";
                return (
                  <li key={link.label}>
                    <a
                      className="text-sm font-light text-muted transition-colors hover:text-primary"
                      href={link.href}
                      onClick={isLogin ? handleLoginClick : undefined}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3 justify-self-end lg:gap-0">
            <GetStartedButton />
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label="Toggle menu"
              className={cn(
                "relative z-50 inline-flex h-10 cursor-pointer items-center justify-center px-4 lg:hidden",
                "border border-primary-dark bg-primary text-white",
                "shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)]",
                "transition-all hover:brightness-110",
              )}>
              <MenuToggleIcon open={open} className="size-5" duration={300} />
            </button>
          </div>
        </div>
      </div>

      <MobileMenu open={open} onClose={() => setOpen(false)} onLoginClick={handleLoginClick} />
    </header>
  );
}

function MobileMenu({
  open,
  onClose,
  onLoginClick,
}: {
  open: boolean;
  onClose: () => void;
  onLoginClick: (e: React.MouseEvent) => void;
}) {
  if (!open || typeof window === "undefined") return null;

  return createPortal(
    <div
      id="mobile-menu"
      className="fixed inset-x-0 top-(--navbar-height) bottom-0 z-40 flex flex-col overflow-y-auto bg-white lg:hidden">
      <ul className="flex flex-col p-6">
        {NAV_LINKS.map((link) => {
          const isLogin = link.href === "/login";
          return (
            <li key={link.label}>
              <a
                href={link.href}
                onClick={(e) => {
                  onClose();
                  if (isLogin) {
                    onLoginClick(e);
                  }
                }}
                className="block border-b border-black/10 py-4 text-base font-light text-muted transition-colors hover:text-primary"
              >
                {link.label}
              </a>
            </li>
          );
        })}
      </ul>
    </div>,
    document.body,
  );
}
