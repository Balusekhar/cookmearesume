"use client"

import * as React from "react"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ArrowRightIcon } from "lucide-react"
import { authClient } from "@/lib/auth-client"

interface GetStartedButtonProps extends ButtonProps {
  showArrow?: boolean
}

export function GetStartedButton({ showArrow, children, className, onClick, ...props }: GetStartedButtonProps) {
  const handleSignIn = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (onClick) onClick(e);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: `${process.env.NEXT_PUBLIC_BASE_URL}/`,
    });
  };

  return (
    <Button className={className} onClick={handleSignIn} {...props}>
      {children || "Get Started"}
      {showArrow && <ArrowRightIcon className="ml-2 size-4" />}
    </Button>
  )
}
