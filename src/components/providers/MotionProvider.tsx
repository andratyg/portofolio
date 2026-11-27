"use client"

import { LazyMotion, domMax } from 'framer-motion';
import { SmoothScrollProvider } from './SmoothScrollProvider';

export const MotionProvider = ({ children }: { children: React.ReactNode }) => {
  return (
    <LazyMotion features={domMax}>
      <SmoothScrollProvider />
      {children}
    </LazyMotion>
  );
};
