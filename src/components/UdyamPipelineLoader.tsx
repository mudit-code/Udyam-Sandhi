"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export interface UdyamPipelineLoaderProps {
  /** Whether to show the text below the animation (true for first load, false for subsequent) */
  showText?: boolean;
  /** Whether the animation loops continuously */
  loop?: boolean;
  /** Speed of the animation loop in seconds (default: 1.25s for fast loop, 1.8s for first screen) */
  duration?: number;
  /** Callback fired when single-play animation completes */
  onComplete?: () => void;
  /** Whether component is in fullScreen overlay mode */
  fullScreen?: boolean;
  /** Background transparency */
  transparent?: boolean;
  /** Custom additional styling */
  className?: string;
}

export function UdyamPipelineLoader({
  showText = true,
  loop = false,
  duration,
  onComplete,
  fullScreen = true,
  transparent = false,
  className = "",
}: UdyamPipelineLoaderProps) {
  // Brand Colors matching the logo
  const brandTeal = "#4A6B74"; // Government
  const brandOrange = "#F49D4F"; // Startups
  const brandBg = "#F7F6F1"; // Canvas tone

  // Effective duration: 1.25s for fast loop without text, 1.75s for initial intro
  const animDuration = duration ?? (loop ? 1.25 : 1.75);

  // Scattered initial positions for competing startups
  const initialDots = [
    { x: 170, y: -24 },
    { x: 195, y: 20 },
    { x: 160, y: -36 },
    { x: 200, y: 32 },
    { x: 180, y: -6 },
  ];

  useEffect(() => {
    if (!loop && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, animDuration * 1000 + 100);
      return () => clearTimeout(timer);
    }
  }, [loop, onComplete, animDuration]);

  // Transition definition for continuous jump-free looping or single pass
  const loopTransition = loop
    ? {
        duration: animDuration,
        ease: "easeInOut" as const,
        repeat: Infinity,
        repeatType: "loop" as const,
      }
    : {
        duration: animDuration,
        ease: [0.22, 1, 0.36, 1] as const,
      };

  const content = (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      {/* Central Pipeline Track & Animation Stage */}
      <div className="relative w-[340px] sm:w-[400px] h-[240px] flex items-center justify-center overflow-visible">
        
        {/* Pipeline Track (Center Axis) */}
        <motion.div
          className="absolute h-[2px] rounded-full z-0"
          style={{ backgroundColor: brandTeal, opacity: 0.22 }}
          initial={{ width: loop ? 320 : 0 }}
          animate={{
            width: loop ? [280, 330, 280] : [0, 320, 320],
            opacity: [0.15, 0.3, 0.15],
          }}
          transition={{
            duration: loop ? animDuration * 1.5 : 0.6,
            ease: "easeInOut",
            repeat: loop ? Infinity : 0,
          }}
        />

        {/* Government Teal Sphere */}
        <motion.div
          className="absolute z-20 rounded-full mix-blend-multiply shadow-xs"
          style={{ backgroundColor: brandTeal }}
          initial={{
            width: 88,
            height: 88,
            x: loop ? -160 : -190,
            opacity: loop ? 0 : 0.95,
          }}
          animate={
            loop
              ? {
                  // Jump-free loop: starts transparent at -160, glides to center -28, fades out at -28, resets at 0 opacity
                  x: [-160, -160, -28, -28, -160],
                  opacity: [0, 0.95, 0.95, 0, 0],
                }
              : {
                  x: [-190, -190, -30],
                  opacity: 0.95,
                }
          }
          transition={{
            ...loopTransition,
            times: loop ? [0, 0.12, 0.72, 0.88, 1] : [0, 0.3, 1],
          }}
        />

        {/* Startups - Competing Orange Dots */}
        {initialDots.map((dot, i) => {
          const isWinner = i === 0;

          if (isWinner) {
            // Dot 0: Scales up to 88px (15.7 * 5.6 = 88) and meets teal circle in center
            return (
              <motion.div
                key={`startup-winner-${i}`}
                className="absolute z-15 rounded-full"
                style={{ backgroundColor: brandOrange }}
                initial={{
                  width: 15.7,
                  height: 15.7,
                  x: loop ? 160 : dot.x,
                  y: loop ? 0 : dot.y,
                  opacity: 0,
                }}
                animate={
                  loop
                    ? {
                        // Jump-free loop: starts transparent, enters track, scales into logo, dissolves together with teal circle
                        x: [160, 140, 70, 28, 28, 160],
                        y: [0, 0, 0, 0, 0, 0],
                        scale: [1, 1, 1.4, 5.6, 5.6, 1],
                        opacity: [0, 0.95, 0.95, 0.95, 0, 0],
                      }
                    : {
                        x: [dot.x, 100, 30],
                        y: [dot.y, 0, 0],
                        scale: [1, 1.4, 5.6],
                        opacity: [0.8, 1, 0.95],
                      }
                }
                transition={{
                  ...loopTransition,
                  times: loop ? [0, 0.1, 0.35, 0.72, 0.88, 1] : [0, 0.35, 1],
                }}
              />
            );
          }

          // Dots 1-4: Filtered out candidates
          return (
            <motion.div
              key={`startup-candidate-${i}`}
              className="absolute z-10 rounded-full"
              style={{ backgroundColor: brandOrange }}
              initial={{
                width: 13,
                height: 13,
                x: dot.x,
                y: dot.y,
                opacity: 0,
              }}
              animate={
                loop
                  ? {
                      x: [dot.x, dot.x, 80, 20, 20, dot.x],
                      y: [dot.y, dot.y, 0, 0, 0, dot.y],
                      scale: [1, 1, 0.8, 0, 0, 1],
                      opacity: [0, 0.85, 0.7, 0, 0, 0],
                    }
                  : {
                      x: [dot.x, 80, 20],
                      y: [dot.y, 0, 0],
                      scale: [1, 0.8, 0],
                      opacity: [0.85, 0.6, 0],
                    }
              }
              transition={{
                ...loopTransition,
                times: loop ? [0, 0.1, 0.32, 0.52, 0.88, 1] : [0, 0.35, 0.65],
                delay: i * 0.03,
              }}
            />
          );
        })}

        {/* Scanning Evaluation Beam */}
        <motion.div
          className="absolute z-30 w-[3px] h-[48px] rounded-full"
          style={{ backgroundColor: brandTeal }}
          initial={{ x: 100, opacity: 0 }}
          animate={
            loop
              ? {
                  x: [100, 90, 40, 20, 20, 100],
                  opacity: [0, 0.75, 0.8, 0, 0, 0],
                }
              : {
                  x: [100, 50, 30],
                  opacity: [0, 0.8, 0],
                }
          }
          transition={{
            ...loopTransition,
            times: loop ? [0, 0.15, 0.38, 0.55, 0.88, 1] : [0, 0.35, 0.65],
          }}
        />

        {/* Typography (Only rendered when showText is true) */}
        {showText && (
          <motion.div
            className="absolute bottom-2 flex flex-col items-center pointer-events-none"
            initial={{ opacity: 0, y: 12 }}
            animate={{
              opacity: [0, 0, 1],
              y: [12, 12, 0],
            }}
            transition={{
              duration: animDuration,
              ease: "easeOut",
              times: [0, 0.5, 1],
            }}
          >
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-stone-800">
              Udyam Sandhi
            </h1>
            <p className="text-[10px] sm:text-xs font-semibold text-stone-500 mt-0.5 uppercase tracking-widest">
              Procurement Pipeline
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );

  if (fullScreen) {
    return (
      <div
        className={`fixed inset-0 z-[99999] flex items-center justify-center overflow-hidden ${
          transparent ? "bg-white/95 dark:bg-slate-950/95 backdrop-blur-md" : ""
        }`}
        style={transparent ? undefined : { backgroundColor: brandBg }}
      >
        {content}
      </div>
    );
  }

  return content;
}

export default UdyamPipelineLoader;
