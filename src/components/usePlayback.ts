import { useEffect, useState } from 'react';

export type Speed = 'slow' | 'normal' | 'fast' | 'instant';
const delays: Record<Speed, number> = { slow: 140, normal: 45, fast: 12, instant: 0 };

export function usePlayback(length: number) {
  const [frame, setFrame] = useState(0);
  const [running, setRunning] = useState(false);
  const [speed, setSpeed] = useState<Speed>('normal');
  const playing = running && frame < length - 1;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setFrame((current) => Math.min(current + (speed === 'instant' ? length : 1), length - 1));
    }, delays[speed]);
    return () => window.clearInterval(timer);
  }, [playing, length, speed]);

  const reset = () => {
    setRunning(false);
    setFrame(0);
  };
  const start = (lastFrame: number) => {
    if (speed === 'instant' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRunning(false);
      setFrame(lastFrame);
    } else {
      setFrame(0);
      setRunning(true);
    }
  };

  return {
    frame,
    playing,
    speed,
    setSpeed,
    start,
    reset,
    pause: () => setRunning(false),
    resume: () => setRunning(true),
    step: () => {
      setRunning(false);
      setFrame((current) => Math.min(current + 1, length - 1));
    },
  };
}
