"use client";

import { useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeToResize(callback) {
  window.addEventListener("resize", callback);
  return () => window.removeEventListener("resize", callback);
}

function subscribeToReducedMotion(callback) {
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getServerSnapshot() {
  return null;
}

export default function ConfettiCelebration() {
  const [done, setDone] = useState(false);

  const width = useSyncExternalStore(
    subscribeToResize,
    () => window.innerWidth,
    getServerSnapshot,
  );
  const height = useSyncExternalStore(
    subscribeToResize,
    () => window.innerHeight,
    getServerSnapshot,
  );
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(REDUCED_MOTION_QUERY).matches,
    getServerSnapshot,
  );

  if (done || prefersReducedMotion !== false || width === null) return null;

  return (
    <Confetti
      width={width}
      height={height}
      recycle={false}
      numberOfPieces={500}
      onConfettiComplete={() => setDone(true)}
      style={{ position: "fixed", top: 0, left: 0, pointerEvents: "none" }}
    />
  );
}
