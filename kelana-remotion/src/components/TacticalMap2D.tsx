import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { clamp, lerp, smootherstep } from '../scene/timeline';

const FONT_SANS = "'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace";

/**
 * Full-Screen 2D Flat City Map Overlay for Scene 5A (frames 695..865):
 * - True directional FAN / KIPAS 400 m (mengerucut ke titik pelapor di sisi jalur datang, tidak menyeberangi median)
 * - Displays all 4 KELANA categories across city segments: HALANGAN, MACET, GENANGAN, HUJAN (LM393)
 * - Sean at 400 m (last-chance turn 90-deg), Uril opposite lane (steady green), Andy & Dehan > 1 km away
 */
export const TacticalMap2D: React.FC<{ frame: number }> = ({ frame }) => {
  if (frame < 658 || frame > 872) return null;

  const fadeIn = interpolate(frame, [660, 682], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(frame, [848, 870], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = fadeIn * fadeOut;

  const zoomIn = interpolate(frame, [660, 690], [1.12, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoomOut = interpolate(frame, [845, 870], [1.0, 1.16], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = frame < 800 ? zoomIn : zoomOut;

  // Sean's 400m journey across frames 660..870
  let seanX = 932;
  let seanY = 955;
  let seanAngle = 0;

  if (frame <= 765) {
    const t = clamp((frame - 660) / (765 - 660), 0, 1);
    seanY = lerp(890, 635, t);
    seanX = 932;
    seanAngle = 0;
  } else {
    const tTurn = clamp((frame - 765) / 98, 0, 1);
    if (tTurn < 0.58) {
      const p = smootherstep(tTurn / 0.58);
      seanX = lerp(932, 520, p);
      seanY = 635;
      seanAngle = lerp(0, -90, clamp(p * 2.4, 0, 1));
    } else {
      const p = smootherstep((tTurn - 0.58) / 0.42);
      seanX = 520;
      seanY = lerp(635, 360, p);
      seanAngle = lerp(-90, 0, clamp(p * 2.4, 0, 1));
    }
  }

  const seanAlert = frame >= 695;
  const seanMuted = frame >= 748;
  const seanOnAlt = frame >= 785;

  // Uril opposite lane (Southbound)
  const urilT = clamp((frame - 670) / 190, 0, 1);
  const urilX = 988;
  const urilY = lerp(310, 795, urilT);

  const pulse = (frame % 24) / 24;
  const ringR1 = 18 + pulse * 58;
  const ringR2 = 18 + ((pulse + 0.5) % 1) * 58;

  return (
    <AbsoluteFill
      style={{
        opacity,
        backgroundColor: '#0c1629',
        fontFamily: FONT_SANS,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${scale})`,
          transformOrigin: '46% 58%',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          <defs>
            <pattern id="cityGrid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="rgba(148,163,184,0.06)" strokeWidth="1" />
            </pattern>
            <radialGradient id="fanGrad" cx="932" cy="185" r="610" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ef4444" stopOpacity="0.62" />
              <stop offset="65%" stopColor="#ef4444" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#ef4444" stopOpacity="0.08" />
            </radialGradient>
          </defs>

          <rect width="1920" height="1080" fill="#0f1b2e" />
          <rect width="1920" height="1080" fill="url(#cityGrid)" />

          {/* Urban City Blocks */}
          <g fill="#16243b" stroke="rgba(148,163,184,0.14)" strokeWidth="2">
            <rect x="70" y="90" width="380" height="220" rx="16" />
            <rect x="70" y="360" width="380" height="215" rx="16" />
            <rect x="70" y="695" width="380" height="230" rx="16" />
            <rect x="580" y="100" width="275" height="210" rx="16" />
            <rect x="580" y="360" width="275" height="215" rx="16" />
            <rect x="580" y="695" width="275" height="230" rx="16" />
            <rect x="1065" y="100" width="350" height="210" rx="16" />
            <rect x="1065" y="360" width="350" height="215" rx="16" />
            <rect x="1065" y="695" width="350" height="230" rx="16" />
            <rect x="1475" y="100" width="360" height="210" rx="16" />
            <rect x="1475" y="360" width="360" height="215" rx="16" />
            <rect x="1475" y="695" width="360" height="230" rx="16" />
          </g>
          <rect x="615" y="395" width="205" height="145" rx="14" fill="rgba(34,197,94,0.13)" stroke="rgba(74,222,128,0.28)" strokeWidth="2" />
          <rect x="1110" y="135" width="260" height="140" rx="14" fill="rgba(34,197,94,0.12)" stroke="rgba(74,222,128,0.25)" strokeWidth="2" />

          {/* Connected City Road Network */}
          <g stroke="#24344d" strokeLinecap="butt">
            <line x1="0" y1="68" x2="1920" y2="68" strokeWidth="44" />
            <line x1="0" y1="335" x2="1920" y2="335" strokeWidth="36" />
            <line x1="0" y1="635" x2="1920" y2="635" strokeWidth="56" />
            <line x1="0" y1="885" x2="1920" y2="885" strokeWidth="36" />
            <line x1="1445" y1="0" x2="1445" y2="1080" strokeWidth="38" />
          </g>

          {/* Western Jalur Alternatif Collector Avenue (x = 520) */}
          <line x1="520" y1="0" x2="520" y2="1080" stroke="#24344d" strokeWidth="56" />

          {/* Main Dual-Carriageway Arterial (x = 960) */}
          <rect x="898" y="0" width="124" height="1080" fill="#2c3e58" />
          <line x1="932" y1="0" x2="932" y2="1080" stroke="rgba(248,250,252,0.28)" strokeWidth="2" strokeDasharray="16 14" />
          <line x1="988" y1="0" x2="988" y2="1080" stroke="rgba(248,250,252,0.28)" strokeWidth="2" strokeDasharray="16 14" />

          {/* Physical Green Center Median */}
          <rect x="952" y="0" width="16" height="602" fill="#22c55e" stroke="#e2e8f0" strokeWidth="3" />
          <rect x="952" y="668" width="16" height="412" fill="#22c55e" stroke="#e2e8f0" strokeWidth="3" />

          {/* Highlighted Jalur Alternatif */}
          <path
            d="M 932 635 L 520 635 L 520 68 L 932 68"
            fill="none"
            stroke="#22c55e"
            strokeWidth="10"
            strokeDasharray="22 14"
            strokeDashoffset={-frame * 2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.92"
          />
          <g transform="translate(275, 452)">
            <rect x="0" y="0" width="215" height="58" rx="14" fill="rgba(20, 83, 45, 0.92)" stroke="#4ade80" strokeWidth="2" />
            <text x="107" y="25" fill="#4ade80" fontSize="15" fontWeight="800" textAnchor="middle" letterSpacing="1">
              JALUR ALTERNATIF ↰
            </text>
            <text x="107" y="45" fill="#dcfce7" fontSize="14" fontWeight="600" textAnchor="middle">
              Belok 90° ke Utara
            </text>
          </g>

          {/* ===================== SYMMETRIC DIRECTIONAL FAN / KIPAS 400M (OVERLAPS URIL'S LANE!) ===================== */}
          {/* Apex at Adam (932, 185), symmetric fan (±35° cone / cross-track ≤ 75m) covering incoming lane AND overlapping opposite lane! */}
          <path
            d="M 932 185 L 690 735 A 600 600 0 0 0 1174 735 Z"
            fill="url(#fanGrad)"
            stroke="#ff2a3c"
            strokeWidth="3"
          />
          {/* Inner 200m & outer 400m directional arcs */}
          <path
            d="M 811 460 A 300 300 0 0 0 1053 460"
            fill="none"
            stroke="rgba(255,42,60,0.65)"
            strokeWidth="2.5"
            strokeDasharray="8 6"
          />
          <rect x="610" y="455" width="176" height="58" rx="14" fill="rgba(127, 29, 29, 0.92)" stroke="#f87171" strokeWidth="2" />
          <text x="698" y="481" fill="#ffffff" fontSize="20" fontWeight="900" textAnchor="middle" fontFamily={FONT_MONO}>
            KIPAS 400 m
          </text>
          <text x="698" y="501" fill="#fecaca" fontSize="13" fontWeight="700" textAnchor="middle">
            Mengerucut ke Pelapor
          </text>

          {/* ===================== MULTI-CATEGORY PINS ACROSS SURABAYA SEGMENTS ===================== */}
          {/* 2. MACET (Kuning SW2) */}
          <g transform="translate(1220, 335)">
            <path d="M 0 0 L -150 -36 A 155 155 0 0 0 -150 36 Z" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="0" cy="0" r="15" fill="#f59e0b" stroke="#ffffff" strokeWidth="3" />
            <rect x="24" y="-22" width="164" height="44" rx="11" fill="rgba(15,23,42,0.9)" stroke="#f59e0b" strokeWidth="2" />
            <text x="36" y="-2" fill="#fcd34d" fontSize="14" fontWeight="800">● MACET · SW2</text>
            <text x="36" y="15" fill="#e2e8f0" fontSize="12" fontWeight="600">Segmen Timur</text>
          </g>

          {/* 3. GENANGAN (Biru SW3) */}
          <g transform="translate(1445, 760)">
            <circle cx="0" cy="0" r="15" fill="#3b82f6" stroke="#ffffff" strokeWidth="3" />
            <rect x="-195" y="-22" width="172" height="44" rx="11" fill="rgba(15,23,42,0.9)" stroke="#3b82f6" strokeWidth="2" />
            <text x="-183" y="-2" fill="#93c5fd" fontSize="14" fontWeight="800">● GENANGAN · SW3</text>
            <text x="-183" y="15" fill="#e2e8f0" fontSize="12" fontWeight="600">Underpass Selatan</text>
          </g>

          {/* 4. HUJAN (Cyan LM393) */}
          <g transform="translate(260, 335)">
            <circle cx="0" cy="0" r="34" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" strokeWidth="2" strokeDasharray="6 4" />
            <circle cx="0" cy="0" r="14" fill="#38bdf8" stroke="#ffffff" strokeWidth="3" />
            <rect x="-18" y="-76" width="196" height="44" rx="11" fill="rgba(15,23,42,0.9)" stroke="#38bdf8" strokeWidth="2" />
            <text x="-6" y="-56" fill="#7dd3fc" fontSize="14" fontWeight="800">● HUJAN · LM393</text>
            <text x="-6" y="-39" fill="#e2e8f0" fontSize="12" fontWeight="600">Otomatis +0.5</text>
          </g>

          {/* ===================== 1. HALANGAN: ADAM (POHON TUMBANG CONFIRMED 100%) ===================== */}
          <g transform="translate(932, 185)">
            <circle cx="0" cy="0" r={ringR1} fill="none" stroke="#ef4444" strokeWidth="3" opacity={1 - pulse} />
            <circle cx="0" cy="0" r="24" fill="#ef4444" stroke="#ffffff" strokeWidth="4" />
            <text x="0" y="7" fill="#ffffff" fontSize="22" fontWeight="900" textAnchor="middle">!</text>
            <g transform="translate(-330, -34)">
              <rect x="0" y="0" width="298" height="68" rx="16" fill="rgba(15, 23, 42, 0.92)" stroke="#ef4444" strokeWidth="2.5" />
              <text x="16" y="28" fill="#fca5a5" fontSize="16" fontWeight="800">
                ● HALANGAN: POHON TUMBANG
              </text>
              <text x="16" y="51" fill="#e2e8f0" fontSize="14" fontWeight="600">
                Adam + Pelapor #2 (Confirmed)
              </text>
            </g>
          </g>

          {/* ===================== SEAN (400m -> ALERT -> BELOK 90°) ===================== */}
          <g transform={`translate(${seanX}, ${seanY})`}>
            {seanAlert && !seanMuted && (
              <>
                <circle cx="0" cy="0" r={ringR1 * 1.15} fill="none" stroke="#ff2a3c" strokeWidth="4" opacity={1 - pulse} />
                <circle cx="0" cy="0" r={ringR2 * 1.15} fill="none" stroke="#fb7185" strokeWidth="3" opacity={1 - ((pulse + 0.5) % 1)} />
              </>
            )}
            <g transform={`rotate(${seanAngle})`}>
              <circle
                cx="0"
                cy="0"
                r="22"
                fill={seanOnAlt ? '#22c55e' : seanAlert ? '#ef4444' : '#f97316'}
                stroke="#ffffff"
                strokeWidth="4"
              />
              <polygon points="0,-12 9,8 0,3 -9,8" fill="#ffffff" />
            </g>
            <g transform="translate(-236, -24)">
              <rect
                x="0"
                y="0"
                width="202"
                height="48"
                rx="12"
                fill="rgba(15, 23, 42, 0.94)"
                stroke={seanOnAlt ? '#4ade80' : seanAlert ? '#f87171' : '#fb923c'}
                strokeWidth="2"
              />
              <text x="14" y="21" fill="#ffffff" fontSize="16" fontWeight="800">
                SEAN {seanOnAlt ? '✓ BELOK 90°' : seanMuted ? '(MUTE)' : seanAlert ? '⚡ ALERT!' : ''}
              </text>
              <text x="14" y="39" fill="#cbd5e1" fontSize="13" fontWeight="600">
                {seanOnAlt ? 'Masuk Jalur Alternatif' : 'Radius 400 m searah'}
              </text>
            </g>
          </g>

          {/* ===================== URIL (OPPOSITE CARRIAGEWAY — GREEN) ===================== */}
          <g transform={`translate(${urilX}, ${urilY})`}>
            <circle cx="0" cy="0" r="34" fill="rgba(34,197,94,0.18)" stroke="#4ade80" strokeWidth="2.5" />
            <g transform="rotate(180)">
              <circle cx="0" cy="0" r="20" fill="#8b5cf6" stroke="#ffffff" strokeWidth="4" />
              <polygon points="0,-11 8,7 0,3 -8,7" fill="#ffffff" />
            </g>
            <g transform="translate(38, -24)">
              <rect x="0" y="0" width="268" height="48" rx="12" fill="rgba(15, 23, 42, 0.94)" stroke="#4ade80" strokeWidth="2" />
              <text x="14" y="21" fill="#4ade80" fontSize="15" fontWeight="800">
                URIL · 8-LED HIJAU ✓
              </text>
              <text x="14" y="39" fill="#cbd5e1" fontSize="12" fontWeight="600">
                Masuk kipas, ditolak filter arah 180°
              </text>
            </g>
          </g>

          <text x="1038" y="235" fill="rgba(148,163,184,0.65)" fontSize="15" fontWeight="700" fontFamily={FONT_MONO}>
            JL. UTAMA (2 ARAH + MEDIAN)
          </text>
          <text x="548" y="608" fill="rgba(74,222,128,0.88)" fontSize="15" fontWeight="800" fontFamily={FONT_MONO}>
            SIMPANG ALTERNATIF 90°
          </text>
        </svg>
      </div>
    </AbsoluteFill>
  );
};
