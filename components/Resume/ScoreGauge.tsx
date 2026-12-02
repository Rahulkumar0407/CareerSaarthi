"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ScoreGaugeProps {
  score?: number;
  size?: number;
}

const ScoreGauge = ({ score = 0, size = 180 }: ScoreGaugeProps) => {
  const [displayScore, setDisplayScore] = useState(0);
  const radius = size * 0.4;
  const stroke = size * 0.08;
  const normalizedRadius = radius - stroke * 0.5;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (displayScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDisplayScore(score);
    }, 300);
    return () => clearTimeout(timer);
  }, [score]);

  const getColor = (value: number) => {
    if (value >= 75) return "var(--success)";
    if (value >= 50) return "var(--warning)";
    return "var(--destructive)";
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <svg
        height={size}
        width={size}
        className="-rotate-90"
        role="img"
        aria-label={`Resume match score ${Math.round(displayScore)} out of 100`}
      >
        <circle
          className="text-border"
          stroke="currentColor"
          fill="transparent"
          strokeWidth={stroke}
          r={normalizedRadius}
          cx={size / 2}
          cy={size / 2}
        />
        <motion.circle
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={`${circumference} ${circumference}`}
          style={{ stroke: getColor(displayScore), strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={size / 2}
          cy={size / 2}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
          {Math.round(displayScore)}
        </span>
        <span className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          Match score
        </span>
      </div>
    </div>
  );
};

export default ScoreGauge;
