"use client";

import React, { useState } from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { useLanguage } from "@/components/providers/LanguageContext";
import { cn } from "@/lib/utils";

export interface EnhancedTooltipProps {
  children: React.ReactNode;
  content: React.ReactNode | { id: React.ReactNode; en: React.ReactNode };
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  delayDuration?: number;
  showArrow?: boolean;
  className?: string;
}

export function EnhancedTooltip({
  children,
  content,
  side = "top",
  align = "center",
  delayDuration = 200,
  showArrow = true,
  className,
}: EnhancedTooltipProps) {
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);

  // Resolve bilingual content if object
  const resolvedContent =
    content && typeof content === "object" && ("en" in content || "id" in content)
      ? (content as { id: React.ReactNode; en: React.ReactNode })[language] ??
        (content as { id: React.ReactNode; en: React.ReactNode }).en
      : (content as React.ReactNode);

  if (!resolvedContent) return <>{children}</>;

  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root open={open} onOpenChange={setOpen}>
        <TooltipPrimitive.Trigger asChild onClick={() => setOpen((prev) => !prev)}>
          {children}
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={6}
            avoidCollisions
            className={cn(
              "z-50 overflow-hidden rounded-lg border border-border/40 bg-popover/90 px-3 py-1.5",
              "text-xs font-mono font-medium text-popover-foreground shadow-md backdrop-blur-md",
              "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
              "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
              className
            )}
          >
            {resolvedContent}
            {showArrow && (
              <TooltipPrimitive.Arrow className="fill-popover/90 border-border/40" width={8} height={4} />
            )}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}

export default EnhancedTooltip;
