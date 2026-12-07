import React from 'react';

export default function ScoreRing({
  score = 0,
  size = 136,
  strokeWidth = 10,
  label = '',
  sublabel = '',
}) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  let strokeColor = '#39FF14';
  let textColor = 'text-[#39FF14]';
  if (clamped < 35) {
    strokeColor = '#EF4444';
    textColor = 'text-red-400';
  } else if (clamped < 60) {
    strokeColor = '#F59E0B';
    textColor = 'text-amber-400';
  } else if (clamped < 80) {
    strokeColor = '#00E676';
    textColor = 'text-[#00E676]';
  }

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90 transform">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(57, 255, 20, 0.12)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
            filter: `drop-shadow(0 0 6px ${strokeColor}55)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`font-mono text-3xl font-bold leading-none ${textColor}`}>{clamped}</span>
        {label && <span className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[#8A9A8D]">{label}</span>}
        {sublabel && <span className="mt-0.5 font-mono text-[10px] text-[#F1F5F2]/80">{sublabel}</span>}
      </div>
    </div>
  );
}
