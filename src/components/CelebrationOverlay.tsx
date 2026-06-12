'use client';

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface CelebrationOverlayProps {
  campaignName: string;
  reach: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  r: number;
  d: number;
  color: string;
  tilt: number;
  tiltAngleIncremental: number;
  tiltAngle: number;
}

export default function CelebrationOverlay({ campaignName, reach }: CelebrationOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Resizing handler
    const handleResize = () => {
      if (canvas) {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    // Particle colors
    const colors = [
      '#6366f1', // Indigo
      '#818cf8', // Indigo light
      '#10b981', // Emerald
      '#34d399', // Emerald light
      '#3b82f6', // Blue
      '#f472b6', // Pink
      '#fbbf24'  // Amber
    ];

    // Initialize particles
    const maxParticles = 120;
    const particles: ConfettiParticle[] = [];
    for (let i = 0; i < maxParticles; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height - height, // Start above viewport
        r: Math.random() * 6 + 4, // radius
        d: Math.random() * maxParticles, // density
        color: colors[Math.floor(Math.random() * colors.length)],
        tilt: Math.random() * 10 - 5,
        tiltAngleIncremental: Math.random() * 0.07 + 0.02,
        tiltAngle: 0
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < maxParticles; i++) {
        const p = particles[i];
        p.tiltAngle += p.tiltAngleIncremental;
        p.y += (Math.cos(p.d) + 3 + p.r / 2) / 2; // Speed fall
        p.x += Math.sin(p.tiltAngle);
        p.tilt = Math.sin(p.tiltAngle - i / 3) * 15;

        ctx.beginPath();
        ctx.lineWidth = p.r;
        ctx.strokeStyle = p.color;
        ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
        ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
        ctx.stroke();

        // Recycle particles that fall off bottom
        if (p.y > height) {
          particles[i] = {
            ...p,
            x: Math.random() * width,
            y: -20,
            tilt: Math.random() * 10 - 5,
            tiltAngle: 0
          };
        }
      }

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      {/* Dynamic confetti canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none w-full h-full" />

      {/* Floating glassmorphism card */}
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="relative max-w-md w-full bg-slate-900/90 border border-indigo-500/30 p-8 rounded-3xl text-center shadow-[0_20px_50px_rgba(99,102,241,0.25)] space-y-6 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Animated Check icon */}
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0.5, rotate: -45 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.1, damping: 12 }}
            className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-full flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]"
          >
            <CheckCircle2 className="w-12 h-12" />
          </motion.div>
        </div>

        {/* Success header */}
        <div className="space-y-2">
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-black text-slate-100 tracking-tight"
          >
            Campaign Deployed!
          </motion.h3>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xs text-slate-400 font-medium"
          >
            Simulator callback sequence triggered successfully
          </motion.p>
        </div>

        {/* Metadata summary card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-slate-950/80 border border-slate-850 p-4.5 rounded-2xl text-left space-y-2.5"
        >
          <div className="text-[10px] uppercase font-bold tracking-wider text-indigo-400">Launch Metadata</div>
          <p className="text-xs text-slate-200 truncate font-semibold">
            <span className="text-slate-400 font-medium">Goal:</span> {campaignName}
          </p>
          <p className="text-xs text-slate-250 font-bold">
            <span className="text-slate-400 font-medium">Audience Reach:</span> {reach} Customers
          </p>
        </motion.div>

        {/* Redirect status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-[10px] uppercase font-extrabold tracking-widest text-indigo-400/80 flex items-center justify-center gap-2"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-ping"></span>
          Redirecting to visualizer...
        </motion.div>
      </motion.div>
    </div>
  );
}
