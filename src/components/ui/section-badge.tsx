"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";

type IconProps = { size?: number; className?: string };

export function SectionBadge({
  icon: Icon,
  children,
}: {
  icon: ComponentType<IconProps>;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.4 }}
      className="mx-auto flex w-fit items-center gap-2 rounded-md border border-border bg-surface px-3 py-1"
    >
      <Icon size={14} className="text-foreground" />
      <span className="text-xs font-medium text-foreground">{children}</span>
    </motion.div>
  );
}
