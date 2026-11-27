"use client";

import React, { useRef, useState, useEffect } from "react";
import { m as motion, useMotionValue, useSpring } from "framer-motion";
import { springs } from "./motion-config";
import { cn } from "@/lib/utils";

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number; // Distance multiplier (default: 0.35)
  maxOffset?: number; // Max pixel offset (default: 16)
  disabled?: boolean;
}

/**
 * MagneticWrapper / MagneticButton — Inspired by 21st.dev & Motion Developer
 *
 * Attracts elements towards the mouse cursor using physics-based spring dampening.
 * When cursor leaves, elements return to equilibrium smoothly.
 */
export const MagneticButton: React.FC<MagneticProps> = ({
  children,
  className,
  strength = 0.35,
  maxOffset = 14,
  disabled = false,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  const springX = useSpring(rawX, springs.magnetic);
  const springY = useSpring(rawY, springs.magnetic);

  useEffect(() => {
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    setIsTouchDevice(isTouch);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || isTouchDevice || !ref.current) return;

    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;

    const distanceX = (e.clientX - centerX) * strength;
    const distanceY = (e.clientY - centerY) * strength;

    // Clamp offset to avoid excessive detachment
    const clampedX = Math.max(-maxOffset, Math.min(maxOffset, distanceX));
    const clampedY = Math.max(-maxOffset, Math.min(maxOffset, distanceY));

    rawX.set(clampedX);
    rawY.set(clampedY);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  if (disabled || isTouchDevice) {
    return <div className={cn("inline-block", className)}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className={cn("inline-block will-change-transform", className)}
    >
      {children}
    </motion.div>
  );
};
