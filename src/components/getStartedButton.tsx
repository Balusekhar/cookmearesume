"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";

export function GetStartedButton({
  children,
  className,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (loading) return;
    setLoading(true);

    if (onClick) {
      onClick(e);
    }

    if (session) {
      router.push("/dashboard");
      return;
    }

    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`,
      });
    } catch (error) {
      console.error("Authentication redirection failed:", error);
      setLoading(false);
    }
  };

  // Typecast button props safely for Button component integration
  const buttonProps = props as React.ComponentPropsWithoutRef<typeof Button>;

  return (
    <Button
      onClick={handleSignIn}
      loading={loading || isPending}
      className={className}
      {...buttonProps}
    >
      {children || "Start Cooking"}
    </Button>
  );
}
