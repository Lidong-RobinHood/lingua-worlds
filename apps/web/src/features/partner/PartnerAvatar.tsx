// ADR-0093: the built-in partner's face. An illustrated person (hair, face, neck, shoulders and a collar), not an icon or
// a blob: soft shading gives it a little depth, the head turns a few degrees towards where you touch, the eyes blink and the
// mouth moves while the partner speaks. Colours come from the talk it plays in (a small fixed set), so each place has its own
// person. No browser API here; the head turn is driven by the parent with pointer events (CSS custom properties).
import type { CSSProperties } from 'react';

export interface Look {
  skin: [string, string];
  hair: string;
  shirt: [string, string];
  hairStyle: 'short' | 'long' | 'bun' | 'cap';
  glasses: boolean;
}

const LOOKS: Look[] = [
  { skin: ['#f1c9a5', '#d9a47c'], hair: '#3a2a22', shirt: ['#3f6f9a', '#2d5476'], hairStyle: 'short', glasses: false },
  { skin: ['#8a5a3c', '#6c4329'], hair: '#1d1512', shirt: ['#b5562f', '#8f4222'], hairStyle: 'long', glasses: false },
  { skin: ['#f6d7b8', '#e0b48d'], hair: '#9a9aa0', shirt: ['#4a7c59', '#355c41'], hairStyle: 'bun', glasses: true },
  { skin: ['#e2b48c', '#c68e63'], hair: '#241a15', shirt: ['#7a4f8f', '#5c386c'], hairStyle: 'cap', glasses: false },
  { skin: ['#c98f66', '#a8704a'], hair: '#4b2f20', shirt: ['#c79a2f', '#9f7a21'], hairStyle: 'long', glasses: true },
  { skin: ['#f3cfae', '#dcae88'], hair: '#6a3d24', shirt: ['#2f7f86', '#215e64'], hairStyle: 'short', glasses: true },
];

/** A stable look for a talk id (a plain string hash: nothing random). */
export function lookFor(id: string): Look {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return LOOKS[h % LOOKS.length]!;
}

export function PartnerAvatar({ look, speaking, label, size = 132 }: { look: Look; speaking: boolean; label: string; size?: number }) {
  const uid = `${look.hair.slice(1)}${look.shirt[0].slice(1)}`;
  const style = { width: size, height: size } as CSSProperties;
  return (
    <svg className="partner-avatar" data-speaking={speaking ? 'true' : 'false'} viewBox="0 0 200 200" role="img" aria-label={label} style={style}>
      <defs>
        <linearGradient id={`sk-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={look.skin[0]} />
          <stop offset="1" stopColor={look.skin[1]} />
        </linearGradient>
        <linearGradient id={`sh-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.shirt[0]} />
          <stop offset="1" stopColor={look.shirt[1]} />
        </linearGradient>
        <radialGradient id={`bg-${uid}`} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="var(--partner-glow, #f6efe2)" />
          <stop offset="1" stopColor="var(--partner-bg, #e4d9c4)" />
        </radialGradient>
        <clipPath id={`ring-${uid}`}>
          <circle cx="100" cy="100" r="96" />
        </clipPath>
      </defs>
      <circle cx="100" cy="100" r="96" fill={`url(#bg-${uid})`} />
      <g clipPath={`url(#ring-${uid})`}>
        {/* shoulders and shirt */}
        <path d="M18 206 C20 160 52 146 100 146 C148 146 180 160 182 206 Z" fill={`url(#sh-${uid})`} />
        <path d="M78 148 L100 176 L122 148 Z" fill={look.skin[1]} opacity="0.9" />
        <path d="M70 146 L100 182 L82 150 Z M130 146 L100 182 L118 150 Z" fill="#fff" opacity="0.22" />
        {/* neck */}
        <path d="M84 118 L84 150 C92 160 108 160 116 150 L116 118 Z" fill={`url(#sk-${uid})`} />
        <path d="M84 132 C94 142 106 142 116 132 L116 142 C106 152 94 152 84 142 Z" fill="#000" opacity="0.1" />
        <g className="partner-head">
          {look.hairStyle === 'long' && <path d="M52 92 C44 50 70 28 100 28 C134 28 158 52 148 98 C150 130 146 146 136 152 L136 110 L64 110 L64 152 C54 146 52 128 52 92 Z" fill={look.hair} />}
          {look.hairStyle === 'bun' && <circle cx="100" cy="30" r="17" fill={look.hair} />}
          {/* ears */}
          <ellipse cx="57" cy="96" rx="7" ry="11" fill={look.skin[1]} />
          <ellipse cx="143" cy="96" rx="7" ry="11" fill={look.skin[1]} />
          {/* face */}
          <path d="M60 86 C60 50 78 38 100 38 C122 38 140 50 140 86 C140 122 122 140 100 140 C78 140 60 122 60 86 Z" fill={`url(#sk-${uid})`} />
          {/* hair on top */}
          {look.hairStyle !== 'cap' && <path d="M58 84 C52 46 76 30 102 31 C130 32 150 50 142 86 C138 70 128 58 100 56 C80 56 66 66 58 84 Z" fill={look.hair} />}
          {look.hairStyle === 'cap' && (
            <>
              <path d="M56 72 C58 40 80 28 102 28 C126 28 146 42 144 72 Z" fill={look.shirt[1]} />
              <path d="M140 68 C158 66 170 72 172 78 C156 80 146 78 138 74 Z" fill={look.shirt[0]} />
              <path d="M60 74 C70 66 130 66 140 74 L140 80 C130 72 70 72 60 80 Z" fill={look.hair} opacity="0.85" />
            </>
          )}
          {/* brows, eyes, nose */}
          <path d="M72 76 C78 71 88 71 93 75" stroke={look.hair} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M107 75 C112 71 122 71 128 76" stroke={look.hair} strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <g className="partner-eyes">
            <ellipse cx="83" cy="90" rx="6.5" ry="5.2" fill="#fff" />
            <ellipse cx="117" cy="90" rx="6.5" ry="5.2" fill="#fff" />
            <circle cx="84" cy="90.5" r="3.4" fill="#2a1d17" />
            <circle cx="116" cy="90.5" r="3.4" fill="#2a1d17" />
            <circle cx="85.2" cy="89.2" r="1.1" fill="#fff" />
            <circle cx="117.2" cy="89.2" r="1.1" fill="#fff" />
          </g>
          {look.glasses && (
            <g fill="none" stroke="#2a2a30" strokeWidth="2.4">
              <rect x="70" y="80" width="26" height="20" rx="8" />
              <rect x="104" y="80" width="26" height="20" rx="8" />
              <path d="M96 88 L104 88" />
            </g>
          )}
          <path d="M100 94 C98 104 96 108 101 110 C104 110.5 106 109.5 106 108.5" stroke="#000" strokeOpacity="0.28" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <ellipse cx="73" cy="110" rx="8" ry="5" fill="#d9695f" opacity="0.18" />
          <ellipse cx="127" cy="110" rx="8" ry="5" fill="#d9695f" opacity="0.18" />
          {/* mouth */}
          <g className="partner-mouth">
            <path className="mouth-smile" d="M86 120 C94 128 106 128 114 120" stroke="#8d3d3a" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <ellipse className="mouth-open" cx="100" cy="123" rx="9" ry="6" fill="#7a2f2f" />
          </g>
        </g>
      </g>
      <circle cx="100" cy="100" r="96" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
    </svg>
  );
}
