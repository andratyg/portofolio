"use client"
import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

interface ParticleCanvasProps {
  className?: string;
  density?: number; // default 20000
}

export const ParticleCanvas = ({ className, density = 20000 }: ParticleCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Skip on mobile or reduced motion to save 100% CPU on mobile
    const isMobile = window.innerWidth < 768 || window.matchMedia('(pointer: coarse)').matches;
    if (isMobile || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    let particleRaf: number = 0;
    let lastFrameTime = 0;
    const fpsInterval = 1000 / 30; // Cap to 30 FPS
    let isVisible = false;
    let isScrolling = false;
    let scrollTimer: ReturnType<typeof setTimeout>;

    const pauseCanvas = () => {
      if (particleRaf) {
        cancelAnimationFrame(particleRaf);
        particleRaf = 0;
      }
    };

    const resumeCanvas = () => {
      if (!particleRaf && isVisible && !document.hidden && !isScrolling) {
        particleRaf = requestAnimationFrame(drawParticles);
      }
    };

    const onScroll = () => {
      if (!isScrolling) pauseCanvas();
      isScrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        isScrolling = false;
        resumeCanvas();
      }, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    // Pause rendering entirely when the canvas is off-screen
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const nextVisible = entry ? entry.isIntersecting : false;
        if (nextVisible !== isVisible) {
          isVisible = nextVisible;
          if (isVisible) resumeCanvas();
          else pauseCanvas();
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const resize = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const particles: { x: number; y: number; vx: number; vy: number; size: number; opacity: number }[] = [];
    const maxParticles = isMobile ? 0 : 8; // Ultra lightweight: 0 on mobile, max 8 on desktop
    const count = Math.min(maxParticles, Math.floor((canvas.width * canvas.height) / density));
    
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.4),
        vy: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.4),
        size: Math.random() * 1.5 + 0.5,
        opacity: Math.random() * 0.4 + 0.2,
      });
    }

    const drawParticles = (timestamp: number) => {
      particleRaf = requestAnimationFrame(drawParticles);

      // Skip render if off-screen, tab hidden, or actively scrolling
      if (!isVisible || document.hidden || isScrolling) return;

      const elapsed = timestamp - lastFrameTime;
      if (elapsed < fpsInterval) return;
      lastFrameTime = timestamp - (elapsed % fpsInterval);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      
      const themeParticleColorMap: Record<string, string> = {
        light: '56, 189, 248',
        dark: '251, 191, 36',
        ramadan: '234, 179, 8',
        imlek: '255, 215, 0',
        natal: '255, 255, 255',
        catppuccin: '179, 77, 14',
        sunset: '247, 147, 30',
        liquid: '0, 122, 255',
        bogor: '110, 231, 183',
      };

      const isLight = currentTheme === 'light' || currentTheme === 'catppuccin' || currentTheme === 'sunset' || currentTheme === 'liquid';
      const rgbArgs = themeParticleColorMap[currentTheme] || '255, 255, 255';

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgbArgs}, ${p.opacity * (isLight ? 0.7 : 0.95)})`;
        ctx.fill();

        // Only draw connecting constellation lines for structured themes (dark twilight uses fireflies; light coastal uses calm sea bubbles)
        if (currentTheme !== 'liquid' && currentTheme !== 'dark' && currentTheme !== 'light' && currentTheme !== 'bogor') {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = p.x - particles[j].x;
            const dy = p.y - particles[j].y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 14400) { // 120 * 120
              const dist = Math.sqrt(distSq);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.strokeStyle = `rgba(${rgbArgs}, ${0.15 * (1 - dist / 120)})`;
              ctx.stroke();
            }
          }
        }
      });
    };

    particleRaf = requestAnimationFrame(drawParticles);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
      if (particleRaf) cancelAnimationFrame(particleRaf);
      clearTimeout(scrollTimer);
    };
  }, [density]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      <canvas ref={canvasRef} className={cn("absolute inset-0 w-full h-full", className)} />
    </div>
  );
};
