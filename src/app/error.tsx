"use client";

import React, { useEffect } from 'react';
import { BrokenPage } from '@/components/site/missing';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return <BrokenPage reset={reset} digest={error.digest} />;
}
