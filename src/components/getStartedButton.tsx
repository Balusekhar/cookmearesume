"use client"

import * as React from "react"
import { Button, type ButtonProps } from "@/components/ui/button"
import { ArrowRightIcon } from "lucide-react"

interface GetStartedButtonProps extends ButtonProps {
  showArrow?: boolean
}

export function GetStartedButton({ showArrow, children, className, ...props }: GetStartedButtonProps) {
  return (
    <Button className={className} {...props}>
      {children || "Get Started"}
      {showArrow && <ArrowRightIcon className="ml-2 size-4" />}
    </Button>
  )
}
