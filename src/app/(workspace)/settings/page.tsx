"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Loader2,
  LogOut,
  Monitor,
  Smartphone,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { DeleteAccountDialog } from "@/components/ui/delete-account-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { useDeleteAccountMutation } from "@/lib/queries/account";
import {
  type AuthSession,
  useRevokeOtherSessionsMutation,
  useRevokeSessionMutation,
  useSessionsQuery,
} from "@/lib/queries/sessions";
import {
  useActiveSubscription,
  useBillingPortalMutation,
} from "@/lib/queries/subscription";
import { cn } from "@/lib/utils";

const PLAN_LABELS: Record<string, string> = {
  starter: "Starter",
  "chefs-special": "Chef's Special",
};

export default function SettingsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const currentToken = session?.session?.token;
  const user = session?.user;

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <main className="relative mx-auto w-full max-w-3xl flex-1 px-6 py-12 lg:px-12 lg:py-16">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
            Settings
          </h1>
          <p className="mt-2 text-base text-muted">
            Manage your active sessions, billing, and account.
          </p>
        </div>

        {user && (
          <section className="mb-6 rounded-2xl border border-border bg-white p-6">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
              Account
            </h2>
            <p className="mt-3 text-base font-medium text-foreground">
              {user.name || "—"}
            </p>
            <p className="text-sm text-muted">{user.email}</p>
          </section>
        )}

        <SessionsCard currentToken={currentToken} />

        <BillingCard />

        {user?.email && (
          <DangerZoneCard
            email={user.email}
            onDeleted={() => router.replace("/")}
          />
        )}
      </main>
    </div>
  );
}

function SessionsCard({ currentToken }: { currentToken?: string | undefined }) {
  const { data, isPending, error } = useSessionsQuery();
  const revoke = useRevokeSessionMutation();
  const revokeOthers = useRevokeOtherSessionsMutation();
  const [revokingToken, setRevokingToken] = useState<string | null>(null);

  const sessions = data ?? [];
  const otherCount = sessions.filter((s) => s.token !== currentToken).length;

  const handleRevoke = (token: string) => {
    setRevokingToken(token);
    revoke.mutate(
      { token },
      {
        onSuccess: () => toast.success("Session revoked."),
        onError: (e) =>
          toast.error(e instanceof Error ? e.message : "Couldn't revoke session."),
        onSettled: () => setRevokingToken(null),
      },
    );
  };

  const handleRevokeOthers = () => {
    revokeOthers.mutate(undefined, {
      onSuccess: () => toast.success("Signed out of other sessions."),
      onError: (e) =>
        toast.error(
          e instanceof Error ? e.message : "Couldn't revoke other sessions.",
        ),
    });
  };

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-border bg-white">
      <div className="border-b border-border px-6 py-5">
        <h2 className="text-base font-semibold text-foreground">
          Active sessions
        </h2>
        <p className="mt-1 text-sm text-muted">
          Devices and browsers where you&apos;re currently signed in.
        </p>
      </div>

      <div className="divide-y divide-border">
        {isPending && (
          <>
            <SessionRowSkeleton />
            <SessionRowSkeleton />
          </>
        )}

        {!isPending && error && (
          <p className="px-6 py-5 text-sm text-accent-red">
            Couldn&apos;t load sessions.
          </p>
        )}

        {!isPending && !error && sessions.length === 0 && (
          <p className="px-6 py-5 text-sm text-muted">No active sessions.</p>
        )}

        {!isPending &&
          !error &&
          sessions.map((s) => (
            <SessionRow
              key={s.id}
              session={s}
              isCurrent={s.token === currentToken}
              loading={revokingToken === s.token}
              onRevoke={() => handleRevoke(s.token)}
            />
          ))}
      </div>

      {!isPending && otherCount > 0 && (
        <div className="border-t border-border bg-background px-6 py-4">
          <Button
            variant="outline"
            size="sm"
            disabled={revokeOthers.isPending}
            onClick={handleRevokeOthers}
          >
            {revokeOthers.isPending ? (
              <>
                <Loader2 size={14} className="mr-2 animate-spin" />
                Signing out…
              </>
            ) : (
              <>
                <LogOut size={14} className="mr-2" />
                Sign out of all other sessions
              </>
            )}
          </Button>
        </div>
      )}
    </section>
  );
}

function SessionRow({
  session,
  isCurrent,
  loading,
  onRevoke,
}: {
  session: AuthSession;
  isCurrent: boolean;
  loading: boolean;
  onRevoke: () => void;
}) {
  const { label, isMobile } = parseUserAgent(session.userAgent);
  const Icon = isMobile ? Smartphone : Monitor;
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="flex min-w-0 items-start gap-3">
        <Icon size={18} className="mt-0.5 shrink-0 text-muted" />
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {label}
            </span>
            {isCurrent && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                Current
              </span>
            )}
          </div>
          <div className="mt-0.5 truncate text-xs text-muted">
            {session.ipAddress || "Unknown IP"} · Signed in{" "}
            {formatRelativeDate(session.createdAt)}
          </div>
        </div>
      </div>
      {!isCurrent && (
        <button
          type="button"
          onClick={onRevoke}
          disabled={loading}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-accent-red transition-colors hover:bg-accent-red/10 disabled:opacity-60",
          )}
        >
          {loading && <Loader2 size={12} className="animate-spin" />}
          Revoke
        </button>
      )}
    </div>
  );
}

function SessionRowSkeleton() {
  return (
    <div className="flex items-center justify-between gap-4 px-6 py-4">
      <div className="flex items-start gap-3">
        <Skeleton className="h-5 w-5 rounded" />
        <div className="space-y-2">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </div>
      <Skeleton className="h-6 w-16" />
    </div>
  );
}

function BillingCard() {
  const { active, isPending } = useActiveSubscription();
  const billingPortal = useBillingPortalMutation();
  const [upgradeOpen, setUpgradeOpen] = useState(false);

  const handleManageBilling = () => {
    billingPortal.mutate(
      { returnUrl: `${window.location.origin}/settings` },
      {
        onError: () => toast.error("Couldn't open billing portal."),
      },
    );
  };

  return (
    <>
      <section className="mb-6 overflow-hidden rounded-2xl border border-border bg-white">
        <div className="border-b border-border px-6 py-5">
          <h2 className="text-base font-semibold text-foreground">Billing</h2>
          <p className="mt-1 text-sm text-muted">
            Manage your plan and payment details.
          </p>
        </div>

        <div className="px-6 py-5">
          {isPending ? (
            <Skeleton className="h-6 w-40" />
          ) : active ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-foreground">
                    {PLAN_LABELS[active.plan] || active.plan}
                  </span>
                  <span className="rounded-full bg-accent-green/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent-green">
                    {active.status}
                  </span>
                </div>
                {active.cancelAtPeriodEnd && active.periodEnd && (
                  <p className="mt-1 text-xs text-muted">
                    Cancels {formatDate(active.periodEnd)}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                disabled={billingPortal.isPending}
                onClick={handleManageBilling}
              >
                {billingPortal.isPending ? (
                  <>
                    <Loader2 size={14} className="mr-2 animate-spin" />
                    Opening…
                  </>
                ) : (
                  <>
                    <CreditCard size={14} className="mr-2" />
                    Manage billing
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Free plan</p>
                <p className="mt-1 text-xs text-muted">
                  Upgrade to unlock unlimited resumes, cover letters, and
                  interview practice.
                </p>
              </div>
              <Button size="sm" onClick={() => setUpgradeOpen(true)}>
                Upgrade
              </Button>
            </div>
          )}
        </div>
      </section>
      <UpgradeModal open={upgradeOpen} onClose={() => setUpgradeOpen(false)} />
    </>
  );
}

function DangerZoneCard({
  email,
  onDeleted,
}: {
  email: string;
  onDeleted: () => void;
}) {
  const [open, setOpen] = useState(false);
  const deleteAccount = useDeleteAccountMutation();

  const handleConfirm = () => {
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        toast.success("Account deleted.");
        setOpen(false);
        onDeleted();
      },
      onError: (e) =>
        toast.error(
          e instanceof Error ? e.message : "Couldn't delete your account.",
        ),
    });
  };

  return (
    <>
      <section className="overflow-hidden rounded-2xl border border-accent-red/30 bg-white">
        <div className="border-b border-accent-red/20 px-6 py-5">
          <h2 className="text-base font-semibold text-accent-red">
            Danger zone
          </h2>
          <p className="mt-1 text-sm text-muted">
            Deleting your account is permanent and cannot be undone.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-5">
          <p className="text-sm text-foreground">
            Delete your account and all associated data.
          </p>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setOpen(true)}
          >
            <Trash2 size={14} className="mr-2" />
            Delete account
          </Button>
        </div>
      </section>
      <DeleteAccountDialog
        open={open}
        email={email}
        loading={deleteAccount.isPending}
        onConfirm={handleConfirm}
        onCancel={() => {
          if (!deleteAccount.isPending) setOpen(false);
        }}
      />
    </>
  );
}

function parseUserAgent(ua?: string | null): { label: string; isMobile: boolean } {
  if (!ua) return { label: "Unknown device", isMobile: false };

  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);

  let browser = "Browser";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) browser = "Chrome";
  else if (/Firefox\//.test(ua)) browser = "Firefox";
  else if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) browser = "Safari";
  else if (/OPR\//.test(ua)) browser = "Opera";

  let os = "Unknown OS";
  if (/Windows NT/.test(ua)) os = "Windows";
  else if (/Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua)) os = "macOS";
  else if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";
  else if (/Android/.test(ua)) os = "Android";
  else if (/Linux/.test(ua)) os = "Linux";

  return { label: `${browser} on ${os}`, isMobile };
}

function formatRelativeDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  const diffMs = Date.now() - date.getTime();
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return "just now";
  if (diffMs < hour) return `${Math.floor(diffMs / minute)}m ago`;
  if (diffMs < day) return `${Math.floor(diffMs / hour)}h ago`;
  if (diffMs < 7 * day) return `${Math.floor(diffMs / day)}d ago`;
  return formatDate(value);
}

function formatDate(value: string | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}
