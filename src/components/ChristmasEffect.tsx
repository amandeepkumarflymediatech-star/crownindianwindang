"use client";

import { useEffect, useRef, useState } from "react";

interface SnowFlake {
  x: number;
  y: number;
  size: number;
  speed: number;
  swing: number;
  angle: number;
  opacity: number;
}

export function ChristmasHeaderGarland({ active = true }: { active?: boolean }) {
  const [count, setCount] = useState(42);

  useEffect(() => {
    function updateCount() {
      setCount(window.innerWidth < 768 ? 23 : 42);
    }
    updateCount();
    window.addEventListener("resize", updateCount, { passive: true });
    return () => window.removeEventListener("resize", updateCount);
  }, []);

  if (!active) return null;

  return (
    <div className="xmas2-garland" aria-hidden="true">
      <svg className="xmas2-wire" viewBox="0 0 1200 30" preserveAspectRatio="none">
        <path d="M0 2 Q150 27 300 2 T600 2 T900 2 T1200 2" />
      </svg>
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className="xmas2-bulb"
          style={{
            left: `${(i / Math.max(1, count - 1)) * 98 + 1}%`,
            top: `${5 + Math.abs(Math.sin(i * 0.5) * 10)}px`,
          }}
        />
      ))}
    </div>
  );
}

export function ChristmasOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [lightsOff, setLightsOff] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = window.innerWidth;
    let h = window.innerHeight;
    let flakes: SnowFlake[] = [];
    let frameId = 0;
    let running = false;

    function resize() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const total = w < 768 ? 28 : 65;
      flakes = Array.from({ length: total }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        size: Math.random() * 3 + 1.5,
        speed: Math.random() * 0.65 + 0.25,
        swing: Math.random() * 1.2 + 0.3,
        angle: Math.random() * 6,
        opacity: Math.random() * 0.5 + 0.35,
      }));
    }

    function draw() {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.angle += 0.012;
        f.x += Math.sin(f.angle) * f.swing * 0.25;
        f.y += f.speed;
        if (f.y > h + 10) {
          f.y = -10;
          f.x = Math.random() * w;
        }
        if (f.x > w + 10) f.x = -10;
        if (f.x < -10) f.x = w + 10;

        ctx.save();
        ctx.globalAlpha = f.opacity;
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 7;
        ctx.shadowColor = "#ffffff";
        ctx.font = `${f.size * 4}px Arial`;
        ctx.fillText("❄", f.x, f.y);
        ctx.restore();
      }
    }

    function animate() {
      if (!running) return;
      draw();
      frameId = requestAnimationFrame(animate);
    }

    let timerId: ReturnType<typeof setTimeout> | null = null;
    let lastDraw = 0;

    function throttledAnimate(now: number) {
      if (!running) return;
      if (now - lastDraw >= 33) {
        lastDraw = now;
        draw();
      }
      frameId = requestAnimationFrame(throttledAnimate);
    }

    function start() {
      if (running || reducedMotion) return;
      running = true;
      frameId = requestAnimationFrame(throttledAnimate);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frameId);
    }

    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    resize();
    if (reducedMotion) {
      draw();
    } else {
      timerId = setTimeout(() => {
        start();
      }, 450);
      window.addEventListener("resize", resize, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      if (timerId) clearTimeout(timerId);
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} id="xmas2-snow" aria-hidden="true" />
      <button
        id="xmas-tree-toggle"
        type="button"
        className={lightsOff ? "lights-off" : ""}
        aria-label={
          lightsOff ? "Turn Christmas tree lights on" : "Turn Christmas tree lights off"
        }
        aria-pressed={!lightsOff}
        title="Click to switch Christmas tree lights"
        onClick={() => setLightsOff((prev) => !prev)}
      >
        <svg viewBox="0 0 130 180" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="xTreeGreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26965a" />
              <stop offset="100%" stopColor="#06442a" />
            </linearGradient>
            <linearGradient id="xTreeGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff0a4" />
              <stop offset="100%" stopColor="#d69c24" />
            </linearGradient>
          </defs>
          <ellipse cx="65" cy="171" rx="38" ry="5" fill="#000" opacity=".15" />
          <rect x="56" y="146" width="18" height="25" rx="3" fill="#81502c" />
          <path
            d="M65 13 L43 52 L53 52 L29 88 L43 88 L16 129 Q65 141 114 129 L87 88 L101 88 L77 52 L87 52 Z"
            fill="url(#xTreeGreen)"
            stroke="#155c37"
            strokeWidth="1.5"
          />
          <path
            d="M49 51 Q65 59 82 51"
            fill="none"
            stroke="#dff8eb"
            strokeWidth="2"
            opacity=".7"
          />
          <path
            d="M37 87 Q65 98 93 87"
            fill="none"
            stroke="#dff8eb"
            strokeWidth="2"
            opacity=".6"
          />
          <path
            className="tree-star"
            d="M65 0 L70 11 L82 12 L73 20 L76 32 L65 25 L54 32 L57 20 L48 12 L60 11 Z"
            fill="url(#xTreeGold)"
            stroke="#c58d26"
            strokeWidth="1"
          />
          <path
            d="M51 47 Q88 62 48 78 Q23 95 65 108 Q101 119 48 133"
            fill="none"
            stroke="#e7d39a"
            strokeWidth="1.5"
            opacity=".8"
          />
          <g>
            <circle
              className="tree-light"
              cx="56"
              cy="51"
              r="4"
              fill="#ff414b"
              style={{ color: "#ff414b" }}
            />
            <circle
              className="tree-light"
              cx="74"
              cy="63"
              r="4"
              fill="#ffd34e"
              style={{ color: "#ffd34e" }}
            />
            <circle
              className="tree-light"
              cx="44"
              cy="76"
              r="4"
              fill="#56c8ff"
              style={{ color: "#56c8ff" }}
            />
            <circle
              className="tree-light"
              cx="76"
              cy="88"
              r="4"
              fill="#ff4f9a"
              style={{ color: "#ff4f9a" }}
            />
            <circle
              className="tree-light"
              cx="56"
              cy="103"
              r="4"
              fill="#ffe05c"
              style={{ color: "#ffe05c" }}
            />
            <circle
              className="tree-light"
              cx="83"
              cy="116"
              r="4"
              fill="#55e5a2"
              style={{ color: "#55e5a2" }}
            />
            <circle
              className="tree-light"
              cx="43"
              cy="126"
              r="4"
              fill="#ff414b"
              style={{ color: "#ff414b" }}
            />
            <circle
              className="tree-light"
              cx="68"
              cy="138"
              r="4"
              fill="#61caff"
              style={{ color: "#61caff" }}
            />
          </g>
          <circle cx="65" cy="68" r="4" fill="#e9b84e" />
          <circle cx="36" cy="105" r="4" fill="#dc3643" />
          <circle cx="94" cy="101" r="4" fill="#e9b84e" />
          <circle cx="65" cy="119" r="4" fill="#e8d7c0" />
          <circle cx="24" cy="48" r="2" fill="#fff" />
          <circle cx="105" cy="42" r="2.5" fill="#fff" />
          <circle cx="109" cy="145" r="2" fill="#fff" />
        </svg>
      </button>
    </>
  );
}
