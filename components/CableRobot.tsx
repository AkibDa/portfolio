import React from 'react';

export type RobotPose =
  | 'swing'
  | 'idle'
  | 'hop'
  | 'wave'
  | 'spin'
  | 'happy'
  | 'surprised'
  | 'dance'
  | 'pointUp';

interface CableRobotProps {
  /** Visual width in pixels (height scales proportionally via viewBox). */
  width?: number;
  pose?: RobotPose;
  /** Subtle pixel-eye offset inside the face screen (clamped ±2.2px). */
  eyeLook?: { x: number; y: number };
  /** Closed-eye idle blink state. */
  blink?: boolean;
  className?: string;
}

/**
 * Original small, boxy robot character rendered as inline SVG.
 * Slate grey body with theme accent-colour lights (--accent).
 * Zero external assets, zero WebGL.
 */
const CableRobot: React.FC<CableRobotProps> = ({
  width = 44,
  pose = 'idle',
  eyeLook = { x: 0, y: 0 },
  blink = false,
  className,
}) => {
  const isSwinging = pose === 'swing';
  const isWave = pose === 'wave';
  const isDance = pose === 'dance';
  const isPointUp = pose === 'pointUp';
  const isHappy = pose === 'happy';
  const isSurprised = pose === 'surprised';
  const isHop = pose === 'hop';

  const lx = Math.max(-2.2, Math.min(2.2, eyeLook.x));
  const ly = Math.max(-1.6, Math.min(1.6, eyeLook.y));

  return (
    <svg
      width={width}
      height={width}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Antenna stem + glowing accent tip */}
      <line
        x1="32"
        y1="14"
        x2="32"
        y2="7"
        stroke="#64748B"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="32" cy="5.5" r="3" style={{ fill: 'var(--accent)' }} />
      <circle
        cx="32"
        cy="5.5"
        r="5.2"
        style={{
          fill: 'var(--accent)',
          opacity: isSwinging || isHappy || isWave || isDance ? 0.38 : 0.2,
        }}
      />

      {/* Left stubby arm */}
      {isSwinging ? (
        <rect
          x="6"
          y="24"
          width="8"
          height="14"
          rx="3"
          transform="rotate(-38 10 31)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : isDance ? (
        <rect
          x="5"
          y="33"
          width="7.5"
          height="13.5"
          rx="3"
          transform="rotate(-35 9 40)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : isHop ? (
        <rect
          x="5.5"
          y="35"
          width="7.5"
          height="13"
          rx="3"
          transform="rotate(-22 9 41)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : (
        <rect
          x="6"
          y="40"
          width="7"
          height="13"
          rx="3"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      )}

      {/* Right stubby arm */}
      {isSwinging ? (
        <rect
          x="50"
          y="24"
          width="8"
          height="14"
          rx="3"
          transform="rotate(38 54 31)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : isWave ? (
        <rect
          x="51"
          y="27"
          width="7.5"
          height="14"
          rx="3"
          transform="rotate(32 54.5 34)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : isPointUp ? (
        <g>
          <rect
            x="51"
            y="24"
            width="7"
            height="17"
            rx="3"
            fill="#64748B"
            stroke="#334155"
            strokeWidth="2"
          />
          {/* Small upward pointer beacon above hand */}
          <path
            d="M54.5 14 L58 19 H51 Z"
            style={{ fill: 'var(--accent)' }}
          />
        </g>
      ) : isDance ? (
        <rect
          x="51.5"
          y="33"
          width="7.5"
          height="13.5"
          rx="3"
          transform="rotate(35 55 40)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : isHop ? (
        <rect
          x="51"
          y="35"
          width="7.5"
          height="13"
          rx="3"
          transform="rotate(22 55 41)"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      ) : (
        <rect
          x="51"
          y="40"
          width="7"
          height="13"
          rx="3"
          fill="#64748B"
          stroke="#334155"
          strokeWidth="2"
        />
      )}

      {/* Square head */}
      <rect
        x="14"
        y="14"
        width="36"
        height="25"
        rx="5"
        fill="#64748B"
        stroke="#334155"
        strokeWidth="2.2"
      />
      {/* Subtle bevel highlight */}
      <rect
        x="18"
        y="16.5"
        width="28"
        height="2.5"
        rx="1.2"
        fill="#94A3B8"
        opacity="0.55"
      />

      {/* Wide screen face */}
      <rect
        x="19"
        y="20"
        width="26"
        height="14"
        rx="3"
        fill="#0F172A"
        stroke="#1E293B"
        strokeWidth="1"
      />

      {/* Simple pixel eyes */}
      {blink ? (
        <>
          <rect x="23.5" y="26.5" width="5.5" height="1.8" rx="0.6" style={{ fill: 'var(--accent)' }} />
          <rect x="35" y="26.5" width="5.5" height="1.8" rx="0.6" style={{ fill: 'var(--accent)' }} />
        </>
      ) : isHappy || isDance ? (
        <>
          <path
            d="M23.5 28.5 L26 24.5 L28.5 28.5"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ stroke: 'var(--accent)' }}
          />
          <path
            d="M35.5 28.5 L38 24.5 L40.5 28.5"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ stroke: 'var(--accent)' }}
          />
        </>
      ) : isSurprised ? (
        <>
          <rect x="23.8" y="22.8" width="4.8" height="6.2" rx="1" style={{ fill: 'var(--accent)' }} />
          <rect x="35.4" y="22.8" width="4.8" height="6.2" rx="1" style={{ fill: 'var(--accent)' }} />
          <rect x="30.6" y="30" width="2.8" height="2.4" rx="1" style={{ fill: 'var(--accent)' }} />
        </>
      ) : (
        <g transform={`translate(${lx}, ${ly})`}>
          <rect
            x="24"
            y={isSwinging ? '24' : '24.5'}
            width="4.5"
            height={isSwinging ? '6' : '5'}
            rx="0.8"
            style={{ fill: 'var(--accent)' }}
          />
          <rect
            x="35.5"
            y={isSwinging ? '24' : '24.5'}
            width="4.5"
            height={isSwinging ? '6' : '5'}
            rx="0.8"
            style={{ fill: 'var(--accent)' }}
          />
          {isSwinging && (
            <>
              <rect x="26" y="24.6" width="1.5" height="1.5" fill="#FFFFFF" opacity="0.85" />
              <rect x="37.5" y="24.6" width="1.5" height="1.5" fill="#FFFFFF" opacity="0.85" />
            </>
          )}
        </g>
      )}

      {/* Compact boxy body */}
      <rect
        x="16"
        y="40.5"
        width="32"
        height="15"
        rx="4"
        fill="#475569"
        stroke="#334155"
        strokeWidth="2.2"
      />
      {/* Chest accent light bar (or upward chevron hint on last section) */}
      {isPointUp ? (
        <path
          d="M28 50 L32 45 L36 50"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ stroke: 'var(--accent)' }}
        />
      ) : (
        <rect
          x="24"
          y="46"
          width="16"
          height="3.5"
          rx="1.5"
          style={{
            fill: 'var(--accent)',
            opacity: isSwinging || isHappy || isWave || isDance ? 1 : 0.82,
          }}
        />
      )}
      {/* Side micro LEDs */}
      <circle cx="20.5" cy="47.75" r="1.3" fill="#CBD5E1" opacity="0.7" />
      <circle cx="43.5" cy="47.75" r="1.3" fill="#CBD5E1" opacity="0.7" />

      {/* Stubby feet */}
      <rect
        x="20"
        y={isHop ? '54.5' : '55.5'}
        width="8"
        height="4.5"
        rx="2"
        fill="#334155"
      />
      <rect
        x="36"
        y={isHop ? '54.5' : '55.5'}
        width="8"
        height="4.5"
        rx="2"
        fill="#334155"
      />
    </svg>
  );
};

export default CableRobot;
