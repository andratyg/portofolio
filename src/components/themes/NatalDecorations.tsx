"use client";

import React, { useEffect, useState, useRef } from 'react';
import { m as motion } from 'framer-motion';

export default function NatalDecorations() {
  const [isEligible, setIsEligible] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      setIsEligible(true);
    }
  }, []);

  useEffect(() => {
    if (!isEligible) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number;
    let lastTime = performance.now();

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    // Multi-depth Snowflakes (Foreground bokeh, crisp midground, soft background)
    interface Snowflake {
      x: number;
      y: number;
      radius: number;
      speedY: number;
      swaySpeed: number;
      swayOffset: number;
      swayAmplitude: number;
      opacity: number;
      blur: number;
    }

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 22 : 55;
    const particles: Snowflake[] = [];

    for (let i = 0; i < particleCount; i++) {
      const depthTier = Math.random();
      let radius: number;
      let speedY: number;
      let opacity: number;
      let blur: number;

      if (depthTier > 0.88) {
        // Foreground flurry (cinematic bokeh)
        radius = Math.random() * 2 + 3.2;
        speedY = Math.random() * 0.9 + 1.2;
        opacity = Math.random() * 0.25 + 0.35;
        blur = 2;
      } else if (depthTier > 0.4) {
        // Midground crisp flakes
        radius = Math.random() * 1.5 + 1.6;
        speedY = Math.random() * 0.7 + 0.8;
        opacity = Math.random() * 0.35 + 0.55;
        blur = 0;
      } else {
        // Background soft snowfall
        radius = Math.random() * 1 + 0.8;
        speedY = Math.random() * 0.4 + 0.4;
        opacity = Math.random() * 0.25 + 0.2;
        blur = 0;
      }

      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius,
        speedY,
        swaySpeed: Math.random() * 0.015 + 0.008,
        swayOffset: Math.random() * Math.PI * 2,
        swayAmplitude: Math.random() * 1.2 + 0.5,
        opacity,
        blur,
      });
    }

    const animate = (timestamp: number) => {
      rafId = requestAnimationFrame(animate);

      if (document.hidden) return;

      const delta = Math.min((timestamp - lastTime) / 16.67, 2.5); // Normalized to 60fps
      lastTime = timestamp;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.swayOffset += p.swaySpeed * delta;
        p.x += Math.sin(p.swayOffset) * p.swayAmplitude * delta;
        p.y += p.speedY * delta;

        // Wrap around seamlessly
        if (p.y > canvas.height + 10) {
          p.y = -10;
          p.x = Math.random() * canvas.width;
        }
        if (p.x > canvas.width + 10) p.x = -5;
        if (p.x < -10) p.x = canvas.width + 5;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(224, 242, 254, ${p.opacity})`;
        if (p.blur > 0 && ctx.filter !== undefined) {
          ctx.filter = `blur(${p.blur}px)`;
          ctx.fill();
          ctx.filter = 'none';
        } else {
          ctx.fill();
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isEligible]);

  // Festive Garland Fairy Lights
  const fairyLights = [
    { left: '8%', color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.65)', delay: 0 },
    { left: '18%', color: '#e11d48', glow: 'rgba(225, 29, 72, 0.65)', delay: 0.8 },
    { left: '28%', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.65)', delay: 0.3 },
    { left: '38%', color: '#10b981', glow: 'rgba(16, 185, 129, 0.65)', delay: 1.1 },
    { left: '48%', color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.65)', delay: 0.5 },
    { left: '58%', color: '#e11d48', glow: 'rgba(225, 29, 72, 0.65)', delay: 1.4 },
    { left: '68%', color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.65)', delay: 0.2 },
    { left: '78%', color: '#10b981', glow: 'rgba(16, 185, 129, 0.65)', delay: 0.9 },
    { left: '88%', color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.65)', delay: 0.6 },
  ];

  return (
    <div className="fixed inset-0 pointer-events-none z-[1] overflow-hidden select-none">
      {/* 1. Warm Fireside Hearth Breathing Glow at Bottom */}
      <div 
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-72 rounded-t-full bg-[radial-gradient(ellipse_at_bottom,_rgba(245,158,11,0.2)_0%,_rgba(225,29,72,0.08)_40%,_transparent_75%)] animate-hearth-breathe pointer-events-none blur-2xl" 
        aria-hidden="true"
      />

      {/* 2. Top Cabin Window Frost Edge Ambient Highlights */}
      <div 
        className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-sky-500/10 via-cyan-400/5 to-transparent pointer-events-none" 
        aria-hidden="true"
      />

      {/* 3. Festive Garland String Wire */}
      <svg className="absolute top-0 left-0 w-full h-12 opacity-40 text-emerald-950 pointer-events-none" preserveAspectRatio="none" viewBox="0 0 100 8">
        <path fill="transparent" stroke="currentColor" strokeWidth="0.6" d="M0,0 Q12,7 24,0 T48,0 T72,0 T96,0 L100,0" />
      </svg>

      {/* 4. Elegant Holiday Fairy Lights */}
      {isEligible && fairyLights.map((light, idx) => (
        <motion.div
          key={idx}
          className="absolute top-0 flex flex-col items-center pointer-events-none"
          style={{ left: light.left }}
          animate={{
            opacity: [0.55, 1, 0.55],
            scale: [0.96, 1.05, 0.96],
          }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: "easeInOut",
            delay: light.delay,
          }}
        >
          {/* Wire Socket */}
          <div className="w-0.5 h-3 bg-emerald-950/80" />
          <div className="w-1.5 h-1.5 bg-emerald-900 rounded-xs shadow-xs" />
          {/* Glowing Bulb */}
          <div
            className="w-2.5 h-3.5 rounded-full mt-0.5"
            style={{
              backgroundColor: light.color,
              boxShadow: `0 0 10px ${light.glow}, 0 0 20px ${light.glow}`,
            }}
          />
        </motion.div>
      ))}

      {/* 5. Smooth Multi-Depth Snowfall Canvas */}
      {isEligible && (
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none"
        />
      )}
    </div>
  );
}
