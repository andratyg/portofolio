"use client";

import React, { useEffect, useRef } from "react";
import { animate, stagger } from "animejs";

/**
 * AnimeAmbientPetals (Powered by Anime.js v4)
 * Renders delicate drifting twilight sakura petals and lantern embers for Dark Mode,
 * running direct GPU transforms via Anime.js without React re-renders.
 */
export const AnimeAmbientPetals: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const petals = el.querySelectorAll<HTMLElement>("[data-petal]");
    const embers = el.querySelectorAll<HTMLElement>("[data-ember]");

    const petalAnim =
      petals.length > 0
        ? animate(Array.from(petals), {
            translateY: [
              { to: 38, duration: 2800 },
              { to: 72, duration: 2800 },
            ],
            translateX: [
              { to: 24, duration: 2600 },
              { to: -18, duration: 3000 },
            ],
            rotate: [0, 35],
            opacity: [0.25, 0.85, 0.25],
            delay: stagger(320),
            duration: 5600,
            loop: true,
            alternate: true,
            ease: "inOutSine",
          })
        : null;

    const emberAnim =
      embers.length > 0
        ? animate(Array.from(embers), {
            translateY: [0, -26],
            scale: [0.85, 1.25],
            opacity: [0.25, 0.9],
            delay: stagger(260),
            duration: 2400,
            loop: true,
            alternate: true,
            ease: "inOutQuad",
          })
        : null;

    return () => {
      petalAnim?.pause();
      emberAnim?.pause();
    };
  }, []);

  const petalPositions = [
    { top: "14%", left: "12%", size: 12, rot: 18 },
    { top: "24%", left: "28%", size: 10, rot: -24 },
    { top: "18%", left: "48%", size: 14, rot: 40 },
    { top: "36%", left: "64%", size: 11, rot: -15 },
    { top: "22%", left: "82%", size: 13, rot: 28 },
    { top: "54%", left: "20%", size: 9, rot: -35 },
    { top: "48%", left: "76%", size: 12, rot: 14 },
  ];

  const emberPositions = [
    { top: "62%", left: "24%" },
    { top: "68%", left: "34%" },
    { top: "52%", left: "42%" },
    { top: "74%", left: "58%" },
    { top: "60%", left: "70%" },
    { top: "46%", left: "85%" },
  ];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {petalPositions.map((p, idx) => (
        <span
          key={`petal-${idx}`}
          data-petal
          className="absolute block rounded-tl-full rounded-br-full bg-gradient-to-br from-pink-200/80 via-rose-300/70 to-amber-200/50 shadow-[0_0_8px_rgba(249,168,212,0.45)]"
          style={{
            top: p.top,
            left: p.left,
            width: `${p.size}px`,
            height: `${Math.round(p.size * 0.65)}px`,
            transform: `rotate(${p.rot}deg)`,
          }}
        />
      ))}

      {emberPositions.map((e, idx) => (
        <span
          key={`ember-${idx}`}
          data-ember
          className="absolute block w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(251,191,36,0.85)]"
          style={{ top: e.top, left: e.left }}
        />
      ))}
    </div>
  );
};

/**
 * AnimeOceanAtmosphere (Powered by Anime.js v4)
 * Renders animated diagonal sunlit water beams and buoyant ocean bubbles for Light Mode,
 * mirroring the serene underwater sanctuary rays & bubbles in the Origin reference video.
 */
export const AnimeOceanAtmosphere: React.FC<{
  rayDirection?: "left" | "right";
  className?: string;
}> = ({ rayDirection = "right", className = "" }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rays = el.querySelectorAll<HTMLElement>("[data-ray]");
    const bubbles = el.querySelectorAll<HTMLElement>("[data-bubble]");

    const rayAnim =
      rays.length > 0
        ? animate(Array.from(rays), {
            opacity: [0.35, 0.85],
            translateX: rayDirection === "right" ? [-12, 12] : [12, -12],
            delay: stagger(380),
            duration: 3800,
            loop: true,
            alternate: true,
            ease: "inOutSine",
          })
        : null;

    const bubbleAnim =
      bubbles.length > 0
        ? animate(Array.from(bubbles), {
            translateY: [0, -48],
            translateX: [-6, 6],
            opacity: [0.2, 0.75, 0.2],
            delay: stagger(280),
            duration: 3400,
            loop: true,
            alternate: true,
            ease: "inOutSine",
          })
        : null;

    return () => {
      rayAnim?.pause();
      bubbleAnim?.pause();
    };
  }, [rayDirection]);

  const bubblePositions = [
    { top: "24%", left: "14%", size: 8 },
    { top: "48%", left: "26%", size: 12 },
    { top: "68%", left: "18%", size: 6 },
    { top: "32%", left: "78%", size: 10 },
    { top: "58%", left: "84%", size: 14 },
    { top: "76%", left: "68%", size: 7 },
    { top: "40%", left: "52%", size: 9 },
  ];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Diagonal underwater sunlight shafts */}
      <div
        data-ray
        className="absolute -top-24 w-[280px] sm:w-[420px] h-[540px] bg-gradient-to-b from-white/25 via-sky-200/10 to-transparent blur-xl"
        style={{
          left: rayDirection === "right" ? "55%" : "8%",
          transform: rayDirection === "right" ? "rotate(22deg)" : "rotate(-22deg)",
        }}
      />
      <div
        data-ray
        className="absolute -top-20 w-[200px] sm:w-[320px] h-[500px] bg-gradient-to-b from-sky-100/20 via-sky-200/6 to-transparent blur-2xl"
        style={{
          left: rayDirection === "right" ? "68%" : "22%",
          transform: rayDirection === "right" ? "rotate(26deg)" : "rotate(-26deg)",
        }}
      />
      <div
        data-ray
        className="absolute -top-16 w-[160px] sm:w-[240px] h-[440px] bg-gradient-to-b from-white/15 via-cyan-200/5 to-transparent blur-2xl"
        style={{
          left: rayDirection === "right" ? "42%" : "36%",
          transform: rayDirection === "right" ? "rotate(18deg)" : "rotate(-18deg)",
        }}
      />

      {/* Rising tranquil water bubbles */}
      {bubblePositions.map((b, idx) => (
        <span
          key={`bubble-${idx}`}
          data-bubble
          className="hidden sm:block absolute rounded-full border border-white/40 bg-white/15 shadow-[0_0_8px_rgba(186,230,253,0.35)]"
          style={{
            top: b.top,
            left: b.left,
            width: `${b.size}px`,
            height: `${b.size}px`,
          }}
        />
      ))}
    </div>
  );
};

/**
 * AnimeForestMist (Powered by Anime.js v4)
 * Renders drifting mountain mist wisps and subdued forest dew motes for Bogor Sanctuary,
 * animating directly via GPU transforms without triggering React re-renders.
 */
export const AnimeForestMist: React.FC<{ className?: string }> = ({
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mists = el.querySelectorAll<HTMLElement>("[data-mist]");
    const dews = el.querySelectorAll<HTMLElement>("[data-dew]");

    const mistAnim =
      mists.length > 0
        ? animate(Array.from(mists), {
            translateX: [-24, 28],
            opacity: [0.18, 0.42],
            delay: stagger(650),
            duration: 6400,
            loop: true,
            alternate: true,
            ease: "inOutSine",
          })
        : null;

    const dewAnim =
      dews.length > 0
        ? animate(Array.from(dews), {
            translateY: [0, -22],
            translateX: [-6, 6],
            opacity: [0.15, 0.58],
            delay: stagger(320),
            duration: 3800,
            loop: true,
            alternate: true,
            ease: "inOutQuad",
          })
        : null;

    return () => {
      mistAnim?.pause();
      dewAnim?.pause();
    };
  }, []);

  const dewPositions = [
    { top: "24%", left: "16%", size: 4 },
    { top: "38%", left: "82%", size: 5 },
    { top: "58%", left: "12%", size: 4 },
    { top: "70%", left: "78%", size: 5 },
    { top: "46%", left: "48%", size: 3 },
  ];

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      <div
        data-mist
        className="absolute top-[12%] -left-24 w-[420px] sm:w-[640px] h-[220px] rounded-full bg-gradient-to-r from-emerald-900/18 via-emerald-700/10 to-transparent blur-3xl"
      />
      <div
        data-mist
        className="absolute bottom-[10%] -right-24 w-[380px] sm:w-[580px] h-[240px] rounded-full bg-gradient-to-l from-emerald-950/25 via-teal-900/10 to-transparent blur-3xl"
      />

      {dewPositions.map((d, idx) => (
        <span
          key={`dew-${idx}`}
          data-dew
          className="hidden sm:block absolute rounded-full bg-emerald-300/60 shadow-[0_0_8px_rgba(110,231,183,0.45)]"
          style={{
            top: d.top,
            left: d.left,
            width: `${d.size}px`,
            height: `${d.size}px`,
          }}
        />
      ))}
    </div>
  );
};
