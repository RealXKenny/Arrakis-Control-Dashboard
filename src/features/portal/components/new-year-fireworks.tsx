'use client';
import { useEffect, useRef, useState } from 'react';
import { FIREWORKS_SHOW_MS, fireworksPlan } from '../fireworks';
import { onReducedMotionChange, prefersReducedMotion } from '../../../lib/ui/motion';

const COLORS = ['#ffd166', '#f4f1ea', '#c9a46a', '#4a90e2', '#ff8a5c', '#3ddc84'];
const CHECK_MS = 30_000;
const played = (midnight: number) => `arrakis:fireworks:${midnight}`;

type Spark = { x: number; y: number; vx: number; vy: number; life: number; color: string };

/**
 * Short fireworks over the Portal banner at local midnight on New Year's Eve. Nothing renders outside that window,
 * under reduced motion, or when the holiday look is off (HOLIDAY_THEME=off leaves no `data-holiday` on <html>).
 * Plays once per browser session and year; a canvas behind no controls, so clicks pass straight through.
 */
export function NewYearFireworks() {
  const [show, setShow] = useState<number | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let start: ReturnType<typeof setTimeout> | undefined;
    const check = () => {
      if (start || prefersReducedMotion() || !document.documentElement.dataset.holiday) return;
      const plan = fireworksPlan(new Date());
      if (!plan || sessionStorage.getItem(played(plan.midnight))) return;
      start = setTimeout(() => {
        if (prefersReducedMotion()) return;
        sessionStorage.setItem(played(plan.midnight), '1');
        setShow(plan.midnight);
      }, plan.startInMs);
    };
    check();
    const timer = setInterval(check, CHECK_MS);
    const stop = () => {
      if (prefersReducedMotion()) setShow(null);
    };
    const unsubscribe = onReducedMotionChange(stop);
    return () => {
      clearInterval(timer);
      clearTimeout(start);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext('2d');
    if (show === null || !element || !context) return;
    const sparks: Spark[] = [];
    const begun = performance.now();
    let frame = 0;
    let last = begun;
    let nextBurst = begun;
    const fit = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      element.width = Math.round(element.clientWidth * ratio);
      element.height = Math.round(element.clientHeight * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(element);
    const burst = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      const x = width * (0.15 + Math.random() * 0.7);
      const y = height * (0.15 + Math.random() * 0.45);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const count = 36 + Math.floor(Math.random() * 24);
      for (let index = 0; index < count; index++) {
        const angle = (index / count) * Math.PI * 2;
        const speed = 60 + Math.random() * 90;
        sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1, color });
      }
    };
    const draw = (now: number) => {
      const step = Math.min(0.05, (now - last) / 1000);
      last = now;
      const running = now - begun < FIREWORKS_SHOW_MS;
      if (running && now >= nextBurst) {
        burst();
        nextBurst = now + 450 + Math.random() * 650;
      }
      context.clearRect(0, 0, element.clientWidth, element.clientHeight);
      context.globalCompositeOperation = 'lighter';
      for (let index = sparks.length - 1; index >= 0; index--) {
        const spark = sparks[index];
        spark.vy += 70 * step;
        spark.vx *= 0.985;
        spark.vy *= 0.985;
        spark.x += spark.vx * step;
        spark.y += spark.vy * step;
        spark.life -= step * 0.7;
        if (spark.life <= 0) {
          sparks.splice(index, 1);
          continue;
        }
        context.globalAlpha = spark.life;
        context.fillStyle = spark.color;
        context.beginPath();
        context.arc(spark.x, spark.y, 1.6, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      if (running || sparks.length) frame = requestAnimationFrame(draw);
      else setShow(null);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
    };
  }, [show]);

  if (show === null) return null;
  return <canvas ref={canvas} className="new-year-fireworks" aria-hidden="true" data-fireworks />;
}
