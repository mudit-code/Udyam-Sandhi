"use client";

import { useEffect, useRef } from "react";

export function HeroBackgroundFlow() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = 0;
    let height = 0;
    let time = 0;

    const resize = () => {
      if (!canvas || !canvas.parentElement) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.parentElement.clientWidth;
      height = canvas.parentElement.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };

    window.addEventListener("resize", resize);
    resize();

    const waves = [
      { yRatio: 0.42, amp: 26, freq: 0.0028, speed: 0.012, color: "rgba(242, 136, 50, 0.18)", stroke: "rgba(242, 136, 50, 0.40)", width: 1.5 },
      { yRatio: 0.50, amp: 34, freq: 0.0020, speed: -0.009, color: "rgba(99, 102, 241, 0.14)", stroke: "rgba(99, 102, 241, 0.35)", width: 1.5 },
      { yRatio: 0.58, amp: 28, freq: 0.0032, speed: 0.015, color: "rgba(56, 189, 248, 0.16)", stroke: "rgba(56, 189, 248, 0.38)", width: 1.2 }
    ];

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      waves.forEach((w) => {
        ctx.beginPath();
        const baseY = height * w.yRatio;
        ctx.moveTo(0, baseY);

        const step = 8;
        for (let x = 0; x <= width + step; x += step) {
          const y = baseY + 
            Math.sin(x * w.freq + time * w.speed) * w.amp +
            Math.cos(x * w.freq * 1.5 - time * w.speed * 0.8) * (w.amp * 0.4);
          ctx.lineTo(x, y);
        }

        ctx.strokeStyle = w.stroke;
        ctx.lineWidth = w.width;
        ctx.stroke();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="absolute inset-0 w-full h-full pointer-events-none opacity-80 z-0" 
      aria-hidden="true"
    />
  );
}
