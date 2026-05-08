"use client"

import * as React from "react"
import { motion } from "framer-motion"

interface MenuToggleIconProps {
  open: boolean
  className?: string
  duration?: number
}

export function MenuToggleIcon({ open, className, duration = 300 }: MenuToggleIconProps) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <motion.line
        x1="4"
        y1="6"
        x2="20"
        y2="6"
        initial={false}
        animate={{
          y1: open ? 12 : 6,
          y2: open ? 12 : 6,
          rotate: open ? 45 : 0,
        }}
        transition={{ duration: duration / 1000 }}
      />
      <motion.line
        x1="4"
        y1="12"
        x2="20"
        y2="12"
        initial={false}
        animate={{
          opacity: open ? 0 : 1,
          x1: open ? 12 : 4,
          x2: open ? 12 : 20,
        }}
        transition={{ duration: duration / 1000 }}
      />
      <motion.line
        x1="4"
        y1="18"
        x2="20"
        y2="18"
        initial={false}
        animate={{
          y1: open ? 12 : 18,
          y2: open ? 12 : 18,
          rotate: open ? -45 : 0,
        }}
        transition={{ duration: duration / 1000 }}
      />
    </svg>
  )
}
