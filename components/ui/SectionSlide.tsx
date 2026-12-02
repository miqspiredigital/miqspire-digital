"use client";

import { motion, type Variants } from "framer-motion";

export type SlideEffect =
  | "push-up"
  | "cover-left"
  | "scale-up"
  | "wipe-right"
  | "book-open"
  | "curtains-open"
  | "popup";

interface SectionSlideProps {
  children: React.ReactNode;
  effect?: SlideEffect;
  className?: string;
}

const SLIDE_VARIANTS: Record<SlideEffect, Variants> = {
  "push-up": {
    hidden: { opacity: 0, y: 75 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
    },
  },
  "cover-left": {
    hidden: { opacity: 0, x: 90 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
    },
  },
  "scale-up": {
    hidden: { opacity: 0, scale: 0.9, y: 30 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.68, ease: [0.22, 1, 0.36, 1] },
    },
  },
  "wipe-right": {
    hidden: { opacity: 0, x: -90 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
    },
  },
  "book-open": {
    hidden: { opacity: 0, scaleX: 0.78, rotateY: -16 },
    visible: {
      opacity: 1,
      scaleX: 1,
      rotateY: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  },
  "curtains-open": {
    hidden: { opacity: 0, scaleX: 0.86 },
    visible: {
      opacity: 1,
      scaleX: 1,
      transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
    },
  },
  popup: {
    hidden: { opacity: 0, scale: 0.86, y: 28 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: "spring", stiffness: 135, damping: 17 },
    },
  },
};

export default function SectionSlide({
  children,
  effect = "push-up",
  className = "",
}: SectionSlideProps) {
  const is3d = effect === "book-open";

  return (
    <div style={is3d ? { perspective: 1200 } : undefined} className="relative z-0 isolate">
      <motion.div
        variants={SLIDE_VARIANTS[effect]}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.05 }}
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}