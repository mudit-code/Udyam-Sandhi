"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkles, ArrowRight, ShieldCheck, Cpu, Zap, Activity } from "lucide-react";

export function GoogleFlowGraphic() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  const stages = [
    { label: "Challenge Brief", tag: "Stage 01", icon: "🎯", color: "from-amber-500 to-orange-600" },
    { label: "QCBS Screening", tag: "Stage 02", icon: "⚖️", color: "from-orange-500 to-rose-600" },
    { label: "Field Sandbox Pilot", tag: "Stage 03", icon: "🚀", color: "from-blue-500 to-indigo-600" },
    { label: "SHA-256 Seal", tag: "Stage 04", icon: "🔏", color: "from-emerald-500 to-teal-600" },
    { label: "GeM Procurement", tag: "Stage 05", icon: "🏛️", color: "from-indigo-600 to-purple-600" }
  ];

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setActiveStage((prev) => (prev + 1) % stages.length);
    }, 3200);
    return () => clearInterval(stageTimer);
  }, [stages.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;
    let time = 0;

    // Mouse interactive coordinates
    let mouseX = -1000;
    let mouseY = -1000;
    let targetMouseX = -1000;
    let targetMouseY = -1000;

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      targetMouseX = e.clientX - rect.left;
      targetMouseY = e.clientY - rect.top;
    };

    const handleMouseLeave = () => {
      targetMouseX = -1000;
      targetMouseY = -1000;
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("mouseleave", handleMouseLeave);

    // Flow particles
    interface Particle {
      x: number;
      y: number;
      speed: number;
      radius: number;
      color: string;
      ribbonIndex: number;
      offset: number;
      opacity: number;
      glow: number;
    }

    const particleColors = [
      "#F28832", // Orange / Saffron
      "#E07A1F", // Deep Orange
      "#38BDF8", // Cyan
      "#6366F1", // Indigo
      "#10B981", // Emerald
      "#FBBF24"  // Amber
    ];

    let particles: Particle[] = [];

    const resize = () => {
      if (!canvas || !containerRef.current) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = containerRef.current.clientWidth;
      height = containerRef.current.clientHeight || 280;
      
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);

      // Initialize flow particles
      const count = Math.floor(Math.min(width / 16, 75));
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          speed: 0.8 + Math.random() * 1.6,
          radius: 1.5 + Math.random() * 2.5,
          color: particleColors[Math.floor(Math.random() * particleColors.length)],
          ribbonIndex: Math.floor(Math.random() * 4),
          offset: Math.random() * Math.PI * 2,
          opacity: 0.4 + Math.random() * 0.6,
          glow: 8 + Math.random() * 12
        });
      }
    };

    window.addEventListener("resize", resize);
    resize();

    // Wave parameters inspired by Google Flow motion language
    const ribbons = [
      { yBase: 0.50, amp: 42, freq: 0.0022, speed: 0.016, color: "rgba(242, 136, 50, 0.45)", stroke: "#F28832", width: 2.2 },
      { yBase: 0.54, amp: 36, freq: 0.0030, speed: -0.013, color: "rgba(99, 102, 241, 0.35)", stroke: "#6366F1", width: 1.8 },
      { yBase: 0.46, amp: 50, freq: 0.0018, speed: 0.020, color: "rgba(56, 189, 248, 0.30)", stroke: "#38BDF8", width: 1.6 },
      { yBase: 0.52, amp: 28, freq: 0.0038, speed: -0.018, color: "rgba(16, 185, 129, 0.40)", stroke: "#10B981", width: 2.0 }
    ];

    const render = () => {
      time += 1;
      ctx.clearRect(0, 0, width, height);

      // Smooth mouse interpolation
      mouseX += (targetMouseX - mouseX) * 0.08;
      mouseY += (targetMouseY - mouseY) * 0.08;

      // Draw flowing ribbons
      ribbons.forEach((ribbon, rIdx) => {
        ctx.beginPath();
        const baseCenterY = height * ribbon.yBase;
        
        let startY = baseCenterY;
        ctx.moveTo(0, startY);

        const step = 6;
        for (let x = 0; x <= width + step; x += step) {
          // Compound sinusoidal waves for organic liquid flow
          const wave1 = Math.sin(x * ribbon.freq + time * ribbon.speed + ribbon.yBase) * ribbon.amp;
          const wave2 = Math.cos(x * ribbon.freq * 1.8 - time * ribbon.speed * 0.7) * (ribbon.amp * 0.35);
          const wave3 = Math.sin(x * 0.0008 + time * 0.005) * 15;
          
          let y = baseCenterY + wave1 + wave2 + wave3;

          // Mouse warp dynamic interaction
          if (mouseX > -500) {
            const dx = x - mouseX;
            const dy = y - mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 180) {
              const pull = Math.cos((dist / 180) * (Math.PI / 2)) * 32;
              y += (mouseY > y ? pull : -pull) * (1 - dist / 180);
            }
          }

          ctx.lineTo(x, y);
        }

        // Glowing continuous wave stroke
        ctx.save();
        ctx.shadowColor = ribbon.stroke;
        ctx.shadowBlur = 14;
        ctx.strokeStyle = ribbon.color;
        ctx.lineWidth = ribbon.width;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
        ctx.restore();
      });

      // Update and draw flowing light particles
      particles.forEach((p) => {
        p.x += p.speed;
        if (p.x > width + 20) {
          p.x = -20;
          p.y = Math.random() * height;
        }

        const ribbon = ribbons[p.ribbonIndex];
        const baseCenterY = height * ribbon.yBase;
        const wave = Math.sin(p.x * ribbon.freq + time * ribbon.speed + p.offset) * ribbon.amp;
        const targetY = baseCenterY + wave;
        p.y += (targetY - p.y) * 0.06;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.glow;
        ctx.globalAlpha = p.opacity;
        ctx.fill();

        // Subtle comet light trail
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.speed * 8, p.y);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.radius * 0.75;
        ctx.globalAlpha = p.opacity * 0.35;
        ctx.stroke();

        ctx.restore();
      });

      // Draw glowing pulse packets traversing the wave
      const pulseCount = 3;
      for (let i = 0; i < pulseCount; i++) {
        const pulseProgress = ((time * 0.008 + i / pulseCount) % 1);
        const px = pulseProgress * width;
        const ribbon = ribbons[i % ribbons.length];
        const py = height * ribbon.yBase + Math.sin(px * ribbon.freq + time * ribbon.speed) * ribbon.amp;

        const grad = ctx.createRadialGradient(px, py, 0, px, py, 28);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        grad.addColorStop(0.3, "rgba(242, 136, 50, 0.7)");
        grad.addColorStop(1, "rgba(242, 136, 50, 0)");

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", resize);
      if (canvas) {
        canvas.removeEventListener("mousemove", handleMouseMove);
        canvas.removeEventListener("mouseleave", handleMouseLeave);
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#FAF5F0] via-white to-[#F8F5F0] border-y border-orange-100/80 py-10 sm:py-14"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-80 h-80 bg-orange-400/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Header Ticker */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200/80 mb-2">
              <span className="flex h-2 w-2 rounded-full bg-orange-500 animate-ping" />
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C75A00]">
                Continuous Google Flow Engine
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#10334A] tracking-tight">
              Real-time Innovation $\to$ Procurement Stream
            </h3>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto bg-white/80 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200/80 shadow-2xs">
            <Activity size={14} className="text-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-700">60 FPS Live Pipeline</span>
            <span className="h-3 w-px bg-slate-200" />
            <span className="text-xs font-mono text-slate-500">GFR 149 / 192 Compliant</span>
          </div>
        </div>

        {/* 60FPS Interactive Continuous Flow Canvas */}
        <div className="relative w-full h-44 sm:h-56 rounded-3xl bg-[#10334A]/[0.03] border border-orange-100/60 shadow-[inset_0_2px_12px_rgba(0,0,0,0.03)] overflow-hidden cursor-crosshair group">
          <canvas 
            ref={canvasRef} 
            className="absolute inset-0 w-full h-full block"
          />

          {/* Interactive instruction watermark */}
          <div className="absolute bottom-3 right-4 pointer-events-none flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 group-hover:text-slate-600 transition-colors">
            <Sparkles size={12} className="text-orange-500" />
            <span>Hover across stream to deflect flow</span>
          </div>
        </div>

        {/* Dynamic Continuous Stage Sequence Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-6">
          {stages.map((st, idx) => {
            const isActive = activeStage === idx;
            return (
              <div
                key={st.tag}
                onClick={() => setActiveStage(idx)}
                className={`p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer text-left ${
                  isActive
                    ? "bg-white border-orange-400 shadow-md ring-2 ring-orange-500/20 scale-[1.02]"
                    : "bg-white/60 hover:bg-white border-slate-200/70 hover:border-slate-300 shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-lg">{st.icon}</span>
                  <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${
                    isActive ? "bg-orange-100 text-orange-800" : "bg-slate-100 text-slate-500"
                  }`}>
                    {st.tag}
                  </span>
                </div>
                <div className="text-xs font-bold text-[#10334A] truncate">{st.label}</div>
                <div className="w-full bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-700 ${
                      isActive ? "w-full bg-orange-500" : "w-0"
                    }`}
                  />
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
