"use client";

import { useEffect, useRef } from "react";

interface ParticleNode {
  posX: number;
  posY: number;
  velX: number;
  velY: number;
  radius: number;
}

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let isDarkMode = document.documentElement.classList.contains("dark");

    const pointer = { posX: -9999, posY: -9999 };
    const particles: ParticleNode[] = [];

    const resizeCanvas = () => {
      const devicePixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * devicePixelRatio);
      canvas.height = Math.floor(height * devicePixelRatio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

      const targetCount = Math.min(Math.max(Math.floor(width / 26), 24), 56);
      particles.length = 0;
      for (let index = 0; index < targetCount; index += 1) {
        particles.push({
          posX: Math.random() * width,
          posY: Math.random() * height,
          velX: (Math.random() - 0.5) * 0.36,
          velY: (Math.random() - 0.5) * 0.36,
          radius: Math.random() * 1.6 + 1,
        });
      }
    };

    const handlePointerMove = (event: MouseEvent) => {
      pointer.posX = event.clientX;
      pointer.posY = event.clientY;
    };

    const handlePointerLeave = () => {
      pointer.posX = -9999;
      pointer.posY = -9999;
    };

    const themeObserver = new MutationObserver(() => {
      isDarkMode = document.documentElement.classList.contains("dark");
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("mousemove", handlePointerMove, { passive: true });
    window.addEventListener("mouseleave", handlePointerLeave);

    const renderFrame = () => {
      context.clearRect(0, 0, width, height);

      const nodeColor = isDarkMode
        ? "rgba(56, 189, 248, 0.55)"
        : "rgba(14, 116, 144, 0.35)";
      const maxLinkDistance = 135;
      const pointerInfluenceRadius = 170;

      for (let index = 0; index < particles.length; index += 1) {
        const node = particles[index];

        if (!prefersReducedMotion) {
          node.posX += node.velX;
          node.posY += node.velY;

          if (node.posX < 0 || node.posX > width) node.velX *= -1;
          if (node.posY < 0 || node.posY > height) node.velY *= -1;
        }

        const pointerDeltaX = pointer.posX - node.posX;
        const pointerDeltaY = pointer.posY - node.posY;
        const pointerDistance = Math.hypot(pointerDeltaX, pointerDeltaY);

        if (pointerDistance < pointerInfluenceRadius && pointerDistance > 0) {
          const pullAlpha = (1 - pointerDistance / pointerInfluenceRadius) * 0.38;
          context.beginPath();
          context.strokeStyle = isDarkMode
            ? `rgba(168, 85, 247, ${pullAlpha})`
            : `rgba(124, 58, 237, ${pullAlpha * 0.7})`;
          context.lineWidth = 1;
          context.moveTo(node.posX, node.posY);
          context.lineTo(pointer.posX, pointer.posY);
          context.stroke();
        }

        for (let otherIndex = index + 1; otherIndex < particles.length; otherIndex += 1) {
          const other = particles[otherIndex];
          const deltaX = node.posX - other.posX;
          const deltaY = node.posY - other.posY;
          const distance = Math.hypot(deltaX, deltaY);

          if (distance < maxLinkDistance) {
            const alpha = (1 - distance / maxLinkDistance) * (isDarkMode ? 0.22 : 0.14);
            context.beginPath();
            context.strokeStyle = isDarkMode
              ? `rgba(34, 211, 238, ${alpha})`
              : `rgba(8, 145, 178, ${alpha})`;
            context.lineWidth = 0.85;
            context.moveTo(node.posX, node.posY);
            context.lineTo(other.posX, other.posY);
            context.stroke();
          }
        }

        context.beginPath();
        context.fillStyle = nodeColor;
        context.arc(node.posX, node.posY, node.radius, 0, Math.PI * 2);
        context.fill();
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseleave", handlePointerLeave);
      themeObserver.disconnect();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden pointer-events-none"
    >
      <div className="absolute inset-0 architectural-grid opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_80%)]" />

      <div className="absolute -top-32 -left-24 h-[28rem] w-[28rem] rounded-full bg-cyan-500/20 dark:bg-cyan-500/15 blur-[110px] animate-pulse-glow" />
      <div
        className="absolute top-1/4 -right-28 h-[30rem] w-[30rem] rounded-full bg-purple-500/20 dark:bg-purple-600/18 blur-[120px] animate-pulse-glow"
        style={{ animationDelay: "1.6s" }}
      />
      <div
        className="absolute -bottom-36 left-1/3 h-[26rem] w-[26rem] rounded-full bg-indigo-500/15 dark:bg-indigo-600/15 blur-[120px] animate-pulse-glow"
        style={{ animationDelay: "3.1s" }}
      />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
