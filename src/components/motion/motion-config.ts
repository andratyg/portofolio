/**
 * Motion Developer & Spring Physics Configuration
 * Reference: https://motiondeveloper.com/
 * 
 * Hardware-accelerated, physics-based springs that deliver lifelike mass,
 * stiffness, and damping without artificial duration cuts or layout thrashing.
 */

export const springs = {
  /** Snappy & responsive: for tabs, filter switches, and button taps */
  snappy: {
    type: "spring" as const,
    stiffness: 420,
    damping: 30,
    mass: 0.8,
  },
  /** Smooth & fluid: for card entrances, modals, and layout re-ordering */
  smooth: {
    type: "spring" as const,
    stiffness: 280,
    damping: 26,
    mass: 0.9,
  },
  /** Gentle & elegant: for hero elements and subtle background reveals */
  gentle: {
    type: "spring" as const,
    stiffness: 180,
    damping: 24,
    mass: 1.0,
  },
  /** Bouncy & tactile: for achievement badges, toast popups, and small icons */
  bouncy: {
    type: "spring" as const,
    stiffness: 480,
    damping: 18,
    mass: 0.6,
  },
  /** Magnetic tracking: for cursor-following buttons and badges */
  magnetic: {
    type: "spring" as const,
    stiffness: 240,
    damping: 18,
    mass: 0.6,
  },
} as const;

/**
 * Standard cubic-bezier easings (inspired by Anime.js & Motion One)
 * Optimal for CSS transitions and WAAPI animations.
 */
export const easings = {
  outExpo: "cubic-bezier(0.16, 1, 0.3, 1)",
  outQuint: "cubic-bezier(0.22, 1, 0.36, 1)",
  outCubic: "cubic-bezier(0.33, 1, 0.68, 1)",
  inOutCubic: "cubic-bezier(0.65, 0, 0.35, 1)",
} as const;

/**
 * Viewport configuration for scroll-triggered animations
 */
export const scrollViewportConfig = {
  once: true,
  margin: "-60px",
  amount: 0.2,
} as const;
