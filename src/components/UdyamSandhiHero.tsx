"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function UdyamSandhiHero() {
  // Brand Colors matching the logo
  const brandTeal = "#4A6B74"; // Government
  const brandOrange = "#F49D4F"; // Startups
  const brandBg = "#F7F6F1"; // Off-white canvas
  const overlapColor = "#395259"; // Darkened intersection

  // Deterministic initial positions to prevent SSR hydration mismatch while keeping natural scatter
  const initialDots = [
    { x: 265, y: -35 },
    { x: 295, y: 30 },
    { x: 255, y: -55 },
    { x: 285, y: 45 },
    { x: 270, y: -10 },
  ];

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div 
      className="relative w-full h-[600px] flex items-center justify-center overflow-hidden rounded-2xl shadow-inner border border-stone-200"
      style={{ backgroundColor: brandBg }}
    >
      {/* Central Pipeline/Track */}
      <motion.div
        className="absolute h-[2px] rounded-full z-0"
        style={{ backgroundColor: brandTeal, opacity: 0.2 }}
        initial={{ width: 0 }}
        animate={{ width: "400px" }}
        transition={{ duration: 1.5, ease: "easeInOut" }}
      />

      {/* Government Side - Teal Circle */}
      <motion.div
        className="absolute z-20 rounded-full mix-blend-multiply shadow-md"
        style={{ backgroundColor: brandTeal }}
        initial={{ width: 120, height: 120, x: -250 }}
        animate={{
          x: [-250, -250, -250, -40], // Holds position, then moves to center for logo formation
        }}
        transition={{
          duration: 6,
          ease: "easeInOut",
          times: [0, 0.4, 0.7, 1],
          repeat: Infinity,
          repeatDelay: 2,
        }}
      />

      {/* Startups - Scattered Orange Dots */}
      {initialDots.map((dot, i) => (
        <motion.div
          key={`startup-${i}`}
          className="absolute z-10 rounded-full shadow-sm"
          style={{ backgroundColor: brandOrange }}
          initial={{ 
            width: 16, 
            height: 16, 
            x: dot.x, 
            y: dot.y 
          }}
          animate={{
            // Flow into the pipeline, move left, and fade out (except the winning one)
            x: [dot.x, 150, 50, i === 0 ? 40 : 0],
            y: [dot.y, 0, 0, 0],
            scale: i === 0 ? [1, 1, 1.5, 7.5] : [1, 1, 0, 0], // The first dot scales up to form the logo
            opacity: i === 0 ? 1 : [1, 1, 0, 0],
          }}
          transition={{
            duration: 6,
            ease: "easeInOut",
            times: [0, 0.3, 0.6, 1],
            repeat: Infinity,
            repeatDelay: 2,
            delay: i * 0.1, // Stagger the dots entering the pipeline
          }}
        />
      ))}

      {/* Scanning/Evaluation Beam (Challenge & Pilot phase) */}
      <motion.div
        className="absolute z-30 w-[4px] h-[60px] rounded-full"
        style={{ backgroundColor: brandTeal, opacity: 0.5 }}
        initial={{ x: 150, y: -30, opacity: 0 }}
        animate={{
          x: [150, 50, 50],
          opacity: [0, 0.8, 0],
        }}
        transition={{
          duration: 6,
          ease: "easeInOut",
          times: [0, 0.3, 0.6],
          repeat: Infinity,
          repeatDelay: 2,
        }}
      />

      {/* Typography / Platform Name appearing at the end */}
      <motion.div
        className="absolute bottom-24 flex flex-col items-center"
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: [0, 0, 0, 1],
          y: [10, 10, 10, 0],
        }}
        transition={{
          duration: 6,
          ease: "easeOut",
          times: [0, 0.6, 0.8, 1],
          repeat: Infinity,
          repeatDelay: 2,
        }}
      >
        <h1 className="text-3xl font-bold tracking-tight text-gray-800">
          Udyam Sandhi
        </h1>
        <p className="text-sm font-medium text-gray-500 mt-1 uppercase tracking-widest">
          Procurement Pipeline
        </p>
      </motion.div>
    </div>
  );
}
