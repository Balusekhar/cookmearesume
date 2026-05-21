"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"

export function GetStartedButton({  children, className, onClick, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const handleSignIn = async (e: React.MouseEvent<HTMLButtonElement>) => {
    console.log("handleSignIn");
    if (onClick) onClick(e);

    if (session) {
      router.push("/dashboard");
      return;
    }

    await authClient.signIn.social({
      provider: "google",
      callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`,
    });
  };

  return (
    <button 
      onClick={handleSignIn} 
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-medium",
        "border border-primary-dark bg-primary text-white",
        "shadow-[inset_0px_-2px_0px_rgba(255,255,255,0.25),inset_0px_2px_0px_rgba(255,255,255,0.25)]",
        "transition-all hover:brightness-110 lg:px-6",
        className
      )} 
      {...props}
    >
      {children || "Start Cooking"}
    </button>
  )
}
