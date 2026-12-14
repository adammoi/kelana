import React from 'react';
import { AbsoluteFill, interpolate, spring, useVideoConfig } from 'remotion';
import { computeLedStripColors } from '../scene/KelanaDevice3D';
import { LedVisualMode } from '../scene/timeline';

const FONT_SANS = "'Plus Jakarta Sans', 'Segoe UI', system-ui, -apple-system, sans-serif";
const FONT_MONO = "'JetBrains Mono', 'Cascadia Code', 'Consolas', monospace";

const glassStyle: React.CSSProperties = {
  background: 'rgba(9, 15, 29, 0.84)',
  backdropFilter: 'blur(14px)',
  border: '1px solid rgba(148, 163, 184, 0.24)',
  borderRadius: 22,
  boxShadow: '0 22px 60px rgba(0, 0, 0, 0.48)',
  color: '#f8fafc',
  fontFamily: FONT_SANS,
};

function windowOpacity(
  frame: number,
  inStart: number,
  inEnd: number,
  outStart: number,
  outEnd: number
): number {
  if (frame < inStart || frame > outEnd) return 0;
  if (frame < inEnd) return interpolate(frame, [inStart, inEnd], [0, 1]);
  if (frame > outStart) return interpolate(frame, [outStart, outEnd], [1, 0]);
  return 1;
}

const LiveLedBar: React.FC<{ frame: number; mode: LedVisualMode; size?: number }> = ({
  frame,
  mode,
  size = 24,
}) => {
  const leds = computeLedStripColors(frame, mode);
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 14px',
        background: '#050914',
        borderRadius: 999,
        border: '1px solid rgba(148,163,184,0.22)',
      }}
    >
      {leds.map((l, idx) => (
        <div
          key={idx}
          style={{
            width: size,
            height: size * 0.62,
            borderRadius: 5,
            background: l.color,
            boxShadow: l.intensity > 1.2 ? `0 0 14px ${l.color}` : 'none',
          }}
        />
      ))}
    </div>
  );
};

export const HudOverlays: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // Persistent KELANA corner brand (Scene 2..8, hidden at frame 0 & 2400)
  const cornerBrandOp = windowOpacity(frame, 142, 168, 2295, 2330);

  // Top-right thin exhibition navigation pill (helps walk-up visitors follow chapters)
  let navPillLabel = '';
  let navPillAccent = '#94a3b8';
  let navPillOp = 0;
  if (frame >= 150 && frame < 660) {
    navPillLabel = 'CERITA 1 · LAPOR 1 TEKAN & ANTI-HOAX';
    navPillAccent = '#fca5a5';
    navPillOp = windowOpacity(frame, 155, 178, 638, 658);
  } else if (frame >= 660 && frame < 1335) {
    navPillLabel = 'KORIDOR 400 m · SEARAH vs BERLAWANAN';
    navPillAccent = '#fecaca';
    navPillOp = windowOpacity(frame, 665, 688, 1312, 1332);
  } else if (frame >= 1335 && frame < 1770) {
    navPillLabel = '4 KATEGORI KONDISI JALAN';
    navPillAccent = '#fde68a';
    navPillOp = windowOpacity(frame, 1340, 1362, 1748, 1768);
  } else if (frame >= 1770 && frame < 2130) {
    navPillLabel = 'CERITA 2 · RUTE JARAK JAUH (> 1 KM)';
    navPillAccent = '#6ee7b7';
    navPillOp = windowOpacity(frame, 1775, 1798, 2108, 2128);
  } else if (frame >= 2130 && frame < 2310) {
    navPillLabel = 'PORTAL PUBLIK & ADMIN · SSE REAL-TIME';
    navPillAccent = '#7dd3fc';
    navPillOp = windowOpacity(frame, 2132, 2155, 2285, 2308);
  }

  // Scene 1 (0..150): Larger Hero Lockup
  const s1Op = windowOpacity(frame, 6, 26, 120, 146);
  const s1Slide = interpolate(
    spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 16, stiffness: 120 } }),
    [0, 1],
    [28, 0]
  );

  // Scene 2 (150..315): Halangan Pohon Tumbang
  const s2Op = windowOpacity(frame, 158, 182, 290, 314);

  // Scene 3 (315..495): 1-Press SW1 Red & MQTT QoS 1
  const s3Op = windowOpacity(frame, 318, 342, 470, 494);
  const s3Pressed = frame >= 382;
  const s3LedMode: LedVisualMode =
    frame >= 384 && frame <= 400
      ? 'FLASH_GREEN'
      : frame > 400
      ? 'PENDING_AMBER'
      : 'CLEAR_GREEN';

  // Scene 4 (495..660): Pelapor #2 Anti-Hoax 50% -> 100% CONFIRMED
  const s4Op = windowOpacity(frame, 498, 522, 636, 658);
  const s4Confirmed = frame >= 585;
  const trustPct = Math.round(
    interpolate(frame, [564, 598], [50, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );

  // Scene 5A (660..870) & Scene 5B (870..1125): Sean 90-deg Close-Up
  const s5MapCardsOp = windowOpacity(frame, 665, 688, 848, 870);
  const s5SeanOp = windowOpacity(frame, 874, 896, 1100, 1124);
  const seanAlert = frame < 870 ? frame >= 695 : frame >= 890;
  const seanMuted = frame < 870 ? frame >= 748 : frame >= 956;
  const seanSafe = frame < 870 ? frame >= 785 : frame >= 1030;
  const seanHudLed: LedVisualMode =
    (frame >= 748 && frame <= 764) || (frame >= 954 && frame <= 972)
      ? 'FLASH_VIOLET'
      : seanAlert && !seanSafe
      ? 'CONFIRMED_RED_FAST'
      : 'CLEAR_GREEN';

  // Scene 5C (1125..1335): Uril Opposite Carriageway Close-Up
  const s5UrilOp = windowOpacity(frame, 1130, 1152, 1310, 1334);

  // Scene 6A (1335..1470): MACET (SW2 Kuning)
  const s6MacetOp = windowOpacity(frame, 1340, 1362, 1448, 1470);
  const macetPressed = frame >= 1420;
  const macetLed: LedVisualMode =
    frame >= 1420 && frame <= 1432
      ? 'FLASH_GREEN'
      : frame > 1432
      ? 'MACET_YELLOW'
      : 'CLEAR_GREEN';

  // Scene 6B (1470..1605): GENANGAN (SW3 Biru)
  const s6GenanganOp = windowOpacity(frame, 1475, 1498, 1582, 1605);
  const genanganPressed = frame >= 1560;
  const genanganLed: LedVisualMode =
    frame >= 1560 && frame <= 1572
      ? 'FLASH_GREEN'
      : frame > 1572
      ? 'GENANGAN_BLUE'
      : 'CLEAR_GREEN';

  // Scene 6C (1605..1770): HUJAN OTOMATIS (Sensor LM393, 3-second hold bar)
  const s6RainOp = windowOpacity(frame, 1610, 1632, 1748, 1770);
  const rainHoldPct = Math.round(
    interpolate(frame, [1630, 1720], [0, 100], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const rainAutoSent = frame >= 1720;

  // Scene 7A (1770..1965): Cerita 2 Andy & Dehan -> 8-LED rleds (Seg 2 blink green, Seg 6 red)
  const s7LedOp = windowOpacity(frame, 1774, 1796, 1945, 1965);

  // Scene 7B (1965..2130): Dehan Buka Portal Publik -> Belok Lebih Awal (> 1 km)
  const s7PortalOp = windowOpacity(frame, 1966, 1988, 2108, 2130);
  const andyRerouted = frame >= 2030;

  // Scene 8 (2130..2310): Portal Publik & Admin SSE + SW5 CLEAR + Credit
  const s8PortalOp = windowOpacity(frame, 2132, 2154, 2248, 2268);
  const s8Cleared = frame >= 2200;
  const s8CreditOp = windowOpacity(frame, 2232, 2252, 2292, 2312);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', fontFamily: FONT_SANS }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0) 16%, rgba(15,23,42,0) 76%, rgba(15,23,42,0.52) 100%)',
        }}
      />

      {/* Persistent KELANA Brand Pill */}
      {cornerBrandOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            top: 32,
            left: 44,
            opacity: cornerBrandOp,
            display: 'flex',
            alignItems: 'center',
            gap: 13,
            padding: '12px 24px',
            ...glassStyle,
            borderRadius: 999,
          }}
        >
          <div
            style={{
              width: 13,
              height: 13,
              borderRadius: '50%',
              background: '#22c55e',
              boxShadow: '0 0 14px #22c55e',
            }}
          />
          <span style={{ fontSize: 25, fontWeight: 900, letterSpacing: '0.07em' }}>KELANA</span>
          <span style={{ fontSize: 17, color: '#94a3b8', fontWeight: 600 }}>
            Smart Road Alert · Surabaya
          </span>
        </div>
      )}

      {/* Thin Exhibition Chapter Navigation Pill (Top-Right) */}
      {navPillOp > 0.01 && navPillLabel && (
        <div
          style={{
            position: 'absolute',
            top: 34,
            right: 44,
            opacity: navPillOp,
            ...glassStyle,
            borderRadius: 999,
            padding: '10px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: navPillAccent,
              boxShadow: `0 0 10px ${navPillAccent}`,
            }}
          />
          <span style={{ fontSize: 16, fontWeight: 800, color: navPillAccent, letterSpacing: '0.05em' }}>
            {navPillLabel}
          </span>
        </div>
      )}

      {/* ===================== SCENE 1: HERO LOCKUP ===================== */}
      {s1Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 64,
            bottom: 62,
            opacity: s1Op,
            transform: `translateY(${s1Slide}px)`,
            maxWidth: 940,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '12px 22px',
              marginBottom: 18,
              ...glassStyle,
              borderRadius: 999,
              borderColor: 'rgba(34, 197, 94, 0.45)',
            }}
          >
            <LiveLedBar frame={frame} mode="CLEAR_GREEN" size={18} />
            <span style={{ fontSize: 20, fontWeight: 800, color: '#4ade80', letterSpacing: '0.04em' }}>
              8-LED: JALUR AMAN
            </span>
          </div>
          <div
            style={{
              fontSize: 128,
              fontWeight: 900,
              lineHeight: 0.94,
              letterSpacing: '-0.03em',
              color: '#ffffff',
              textShadow: '0 14px 44px rgba(0,0,0,0.72)',
            }}
          >
            kelana
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 34,
              fontWeight: 700,
              color: '#f1f5f9',
              textShadow: '0 6px 26px rgba(0,0,0,0.7)',
            }}
          >
            Smart Road Alert · Tekan Tombol. Aman Tanpa HP.
          </div>
        </div>
      )}

      {/* ===================== SCENE 2: POHON TUMBANG (HALANGAN) ===================== */}
      {s2Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            bottom: 52,
            opacity: s2Op,
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div
            style={{
              ...glassStyle,
              padding: '22px 30px',
              borderColor: 'rgba(239, 68, 68, 0.58)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div
                style={{
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: '#ef4444',
                  boxShadow: '0 0 16px #ef4444',
                }}
              />
              <span style={{ fontSize: 32, fontWeight: 800, color: '#ffffff' }}>
                Pohon Tumbang di Depan!
              </span>
            </div>
            <div style={{ marginTop: 10, fontSize: 22, color: '#cbd5e1', fontWeight: 600 }}>
              Adam rem aman dan tekan SW1 Merah di stang.
            </div>
          </div>

          <div
            style={{
              ...glassStyle,
              alignSelf: 'flex-start',
              padding: '12px 22px',
              borderRadius: 999,
              borderColor: 'rgba(239, 68, 68, 0.55)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}
          >
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#ef4444' }} />
            <span style={{ fontSize: 19, fontWeight: 700, color: '#fca5a5' }}>
              HALANGAN · SW1 Merah
            </span>
          </div>
        </div>
      )}

      {/* ===================== SCENE 3: 1-PRESS RED & MQTT QoS 1 ===================== */}
      {s3Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            bottom: 52,
            opacity: s3Op,
            width: 650,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: s3Pressed ? 'rgba(245, 158, 11, 0.55)' : 'rgba(148, 163, 184, 0.25)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em' }}>
              UNIT STANG KELANA · 6 TOMBOL
            </span>
            <span
              style={{
                padding: '6px 14px',
                borderRadius: 999,
                fontSize: 17,
                fontWeight: 800,
                background: s3Pressed ? 'rgba(239,68,68,0.22)' : 'rgba(34,197,94,0.18)',
                color: s3Pressed ? '#fca5a5' : '#86efac',
                border: `1px solid ${s3Pressed ? 'rgba(239,68,68,0.5)' : 'rgba(34,197,94,0.4)'}`,
              }}
            >
              {s3Pressed ? 'SW1 MERAH DITEKAN' : 'SIAGA'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 18 }}>
            <LiveLedBar frame={frame} mode={s3LedMode} size={26} />
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: s3Pressed ? '#fbbf24' : '#4ade80' }}>
                {s3Pressed ? 'PENDING 50%' : 'HIJAU AMAN'}
              </div>
              <div style={{ fontSize: 17, color: '#94a3b8', fontWeight: 600 }}>
                {s3Pressed ? '1 Pelapor (Adam)' : '8-LED WS2812'}
              </div>
            </div>
          </div>

          {s3Pressed && (
            <div
              style={{
                marginTop: 18,
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(14, 165, 233, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                fontFamily: FONT_MONO,
                fontSize: 17,
                color: '#7dd3fc',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>PUB kelana/v1/dev/kl-0ae6d1/report</span>
              <span style={{ color: '#4ade80', fontWeight: 700 }}>MQTT QoS 1 ✓</span>
            </div>
          )}
        </div>
      )}

      {/* ===================== SCENE 4: ANTI-HOAX 50% -> 100% CONFIRMED ===================== */}
      {s4Op > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            bottom: 52,
            opacity: s4Op,
            width: 660,
            ...glassStyle,
            padding: '26px 30px',
            borderColor: s4Confirmed ? 'rgba(239, 68, 68, 0.65)' : 'rgba(245, 158, 11, 0.45)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 20, fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em' }}>
              VALIDASI ANTI-HOAX KELANA
            </span>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                fontVariantNumeric: 'tabular-nums',
                color: s4Confirmed ? '#ff4d5a' : '#fbbf24',
              }}
            >
              {s4Confirmed ? 'CONFIRMED' : 'PENDING'} {trustPct}%
            </span>
          </div>

          <div
            style={{
              marginTop: 14,
              height: 16,
              borderRadius: 999,
              background: 'rgba(255,255,255,0.1)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${trustPct}%`,
                borderRadius: 999,
                background: s4Confirmed
                  ? 'linear-gradient(90deg, #f59e0b 0%, #ef4444 100%)'
                  : '#f59e0b',
                boxShadow: s4Confirmed ? '0 0 22px #ef4444' : '0 0 14px #f59e0b',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 14, marginTop: 18 }}>
            <div
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: 14,
                background: 'rgba(37, 99, 235, 0.18)',
                border: '1px solid rgba(96, 165, 250, 0.4)',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              ✓ Pelapor #1 (Adam) <span style={{ color: '#93c5fd', float: 'right' }}>+1.0</span>
            </div>
            <div
              style={{
                flex: 1,
                padding: '12px 16px',
                borderRadius: 14,
                background: frame >= 564 ? 'rgba(13, 148, 136, 0.22)' : 'rgba(255,255,255,0.05)',
                border: `1px solid ${frame >= 564 ? 'rgba(45, 212, 191, 0.5)' : 'rgba(255,255,255,0.12)'}`,
                fontSize: 18,
                fontWeight: 700,
                color: frame >= 564 ? '#ffffff' : '#64748b',
              }}
            >
              {frame >= 564 ? '✓ Pelapor #2 (≤ 50 m)' : 'Tunggu Pelapor #2'}
              {frame >= 564 && <span style={{ color: '#5eead4', float: 'right' }}>+1.0</span>}
            </div>
          </div>

          {s4Confirmed && (
            <div style={{ marginTop: 14, fontSize: 20, fontWeight: 700, color: '#fca5a5' }}>
              Skor ≥ 2.0. Radius 400 m aktif searah.
            </div>
          )}
        </div>
      )}

      {/* ===================== SCENE 5A/5B/5C: PETA KIPAS 400M, SEAN 90°, & URIL ===================== */}
      {(s5MapCardsOp > 0.01 || s5SeanOp > 0.01) && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            bottom: 48,
            opacity: Math.max(s5MapCardsOp, s5SeanOp),
            width: 630,
            ...glassStyle,
            padding: '22px 26px',
            borderColor: seanSafe
              ? 'rgba(34, 197, 94, 0.65)'
              : seanAlert
              ? 'rgba(239, 68, 68, 0.65)'
              : 'rgba(249, 115, 22, 0.45)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#f97316' }} />
              <span style={{ fontSize: 23, fontWeight: 800 }}>
                {s5SeanOp > 0.01 ? 'SEAN · SIMPANG 90° (400 m)' : 'SEAN · RADIUS 400 m'}
              </span>
            </div>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#94a3b8' }}>
              {seanSafe ? 'RUTE AMAN' : 'BUZZER 5 Hz'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode={seanHudLed} size={20} />
            <div
              style={{
                fontSize: 20,
                fontWeight: 800,
                color: seanSafe ? '#4ade80' : seanMuted ? '#c084fc' : seanAlert ? '#ff4d5a' : '#cbd5e1',
              }}
            >
              {seanSafe
                ? 'Belok 90° ke Jalur Alternatif ✓'
                : seanMuted
                ? 'SW6 Hitam: MUTE'
                : seanAlert
                ? 'ALERT 400 m + Buzzer'
                : 'Masuk Radius 400 m'}
            </div>
          </div>
        </div>
      )}

      {s5MapCardsOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 44,
            bottom: 48,
            opacity: s5MapCardsOp,
            width: 590,
            ...glassStyle,
            padding: '22px 26px',
            borderColor: 'rgba(34, 197, 94, 0.5)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#a855f7' }} />
              <span style={{ fontSize: 23, fontWeight: 800 }}>URIL · ARAH BERLAWANAN</span>
            </div>
            <span style={{ fontSize: 17, fontFamily: FONT_MONO, color: '#86efac' }}>CROSS-TRACK ≤ 75 m</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode="CLEAR_GREEN" size={20} />
            <div style={{ fontSize: 21, fontWeight: 800, color: '#4ade80' }}>
              Bebas Alarm Palsu ✓
            </div>
          </div>
        </div>
      )}

      {s5UrilOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 44,
            bottom: 48,
            opacity: s5UrilOp,
            width: 670,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: 'rgba(34, 197, 94, 0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#a855f7' }} />
              <span style={{ fontSize: 24, fontWeight: 800 }}>URIL · ARAH BERLAWANAN</span>
            </div>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#86efac' }}>
              TOLERANSI ≤ 50° · SERVER: CLEAR
            </span>
          </div>

          <div style={{ fontSize: 19, color: '#cbd5e1', marginBottom: 14, fontWeight: 600 }}>
            Masuk sisi kipas 400 m, tapi selisih arah 180°. Server tetap kirim CLEAR.
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode="CLEAR_GREEN" size={22} />
            <div style={{ fontSize: 21, fontWeight: 800, color: '#4ade80' }}>
              Bebas Alarm Palsu ✓
            </div>
          </div>
        </div>
      )}

      {/* ===================== SCENE 6A: MACET (SW2 KUNING) ===================== */}
      {s6MacetOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            bottom: 52,
            opacity: s6MacetOp,
            width: 640,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: 'rgba(245, 158, 11, 0.65)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: '#fbbf24' }}>
              ● MACET · TOMBOL SW2 KUNING
            </span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#fde68a' }}>KATEGORI 2/4</span>
          </div>
          <div style={{ fontSize: 19, color: '#cbd5e1', marginBottom: 14, fontWeight: 600 }}>
            Antrean kendaraan melambat. Tekan SW2 Kuning.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode={macetLed} size={22} />
            <span style={{ fontSize: 20, fontWeight: 800, color: macetPressed ? '#fbbf24' : '#cbd5e1' }}>
              {macetPressed ? '8-LED Kuning · Terkirim ✓' : 'Tekan SW2 Kuning'}
            </span>
          </div>
        </div>
      )}

      {/* ===================== SCENE 6B: GENANGAN (SW3 BIRU) ===================== */}
      {s6GenanganOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            bottom: 52,
            opacity: s6GenanganOp,
            width: 640,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: 'rgba(59, 130, 246, 0.7)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: '#60a5fa' }}>
              ● GENANGAN · TOMBOL SW3 BIRU
            </span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#bfdbfe' }}>KATEGORI 3/4</span>
          </div>
          <div style={{ fontSize: 19, color: '#cbd5e1', marginBottom: 14, fontWeight: 600 }}>
            Air menggenangi badan jalan. Tekan SW3 Biru.
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode={genanganLed} size={22} />
            <span style={{ fontSize: 20, fontWeight: 800, color: genanganPressed ? '#60a5fa' : '#cbd5e1' }}>
              {genanganPressed ? '8-LED Biru · Terkirim ✓' : 'Tekan SW3 Biru'}
            </span>
          </div>
        </div>
      )}

      {/* ===================== SCENE 6C: HUJAN OTOMATIS (SENSOR LM393 + 3s ANTI-SPLASH BAR) ===================== */}
      {s6RainOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            bottom: 52,
            opacity: s6RainOp,
            width: 680,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: 'rgba(56, 189, 248, 0.7)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: '#7dd3fc' }}>
              ● HUJAN · SENSOR LM393 OTOMATIS
            </span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#bae6fd' }}>ADC &lt; 2800</span>
          </div>
          <div style={{ fontSize: 19, color: '#cbd5e1', marginBottom: 12, fontWeight: 600 }}>
            Tangan tetap di stang. Filter anti-cipratan tahan 3 detik.
          </div>

          {/* 3-second LM393 Anti-Splash Progress Bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <div
              style={{
                flex: 1,
                height: 12,
                borderRadius: 999,
                background: 'rgba(255,255,255,0.1)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${rainHoldPct}%`,
                  borderRadius: 999,
                  background: rainAutoSent ? '#38bdf8' : '#7dd3fc',
                  boxShadow: '0 0 12px #38bdf8',
                }}
              />
            </div>
            <span style={{ fontSize: 15, fontFamily: FONT_MONO, color: '#bae6fd', minWidth: 96, textAlign: 'right' }}>
              {rainAutoSent ? '3.0 dtk OK' : `${((rainHoldPct / 100) * 3).toFixed(1)} / 3.0 dtk`}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode={rainAutoSent ? 'HUJAN_CYAN' : 'CLEAR_GREEN'} size={22} />
            <span style={{ fontSize: 20, fontWeight: 800, color: rainAutoSent ? '#7dd3fc' : '#cbd5e1' }}>
              {rainAutoSent ? 'Auto +0.5 · MQTT QoS 1 ✓' : 'Membaca LM393...'}
            </span>
          </div>
        </div>
      )}

      {/* ===================== SCENE 7A: CERITA 2 — ANDY & DEHAN (8-LED rleds SEG 2 + SEG 6) ===================== */}
      {s7LedOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 44,
            bottom: 52,
            opacity: s7LedOp,
            width: 730,
            ...glassStyle,
            padding: '24px 28px',
            borderColor: 'rgba(16, 185, 129, 0.6)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 23, fontWeight: 800, color: '#6ee7b7' }}>
              ANDY &amp; DEHAN · MODE 8-LED rleds
            </span>
            <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#cbd5e1' }}>SEGMEN 2/8 → 6 RED</span>
          </div>
          <div style={{ fontSize: 19, color: '#e2e8f0', marginBottom: 14, fontWeight: 600 }}>
            LED 2 kedip hijau (posisi sekarang). LED 6 merah (halangan jauh di depan).
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <LiveLedBar frame={frame} mode="ROUTE_SEGMENTS" size={24} />
            <div style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#94a3b8' }}>
              Awal (1) ····· (6) Tujuan
            </div>
          </div>
        </div>
      )}

      {/* ===================== SCENE 7B: DEHAN CEK PORTAL PUBLIK & HINDARI LEBIH AWAL ===================== */}
      {s7PortalOp > 0.01 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 44,
              bottom: 52,
              opacity: s7PortalOp,
              width: 640,
              ...glassStyle,
              padding: '22px 26px',
              borderColor: 'rgba(34, 197, 94, 0.65)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 23, fontWeight: 800, color: '#4ade80' }}>
                DEHAN BUKA PORTAL PUBLIK
              </span>
              <span style={{ fontSize: 16, fontFamily: FONT_MONO, color: '#86efac' }}>PEMBONCENG AMAN</span>
            </div>
            <div style={{ fontSize: 19, color: '#e2e8f0', fontWeight: 600 }}>
              {andyRerouted
                ? 'Andy belok lebih awal ke rute lain. Ruas bermasalah terlewati ✓'
                : 'Dehan cek pin merah di Segmen 6 lewat ponsel.'}
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              right: 48,
              top: 90,
              opacity: s7PortalOp,
              width: 540,
              ...glassStyle,
              padding: 20,
              borderColor: 'rgba(56, 189, 248, 0.5)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 22, fontWeight: 900 }}>kelana · Portal Publik</span>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#4ade80' }}>Privacy by Design</span>
            </div>
            <div style={{ borderRadius: 14, overflow: 'hidden', background: '#0d1b32', border: '1px solid rgba(148,163,184,0.2)' }}>
              <svg width="500" height="230" viewBox="0 0 500 230">
                <path d="M 330 20 L 330 215" stroke="#334155" strokeWidth="16" fill="none" />
                <path d="M 330 165 L 125 165 L 125 25 L 330 25" stroke="#22c55e" strokeWidth="6" strokeDasharray="10 7" fill="none" />
                <path d="M 330 55 L 290 140 A 95 95 0 0 0 370 140 Z" fill="rgba(239,68,68,0.34)" stroke="#ef4444" strokeWidth="2" />
                <circle cx="330" cy="55" r="10" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
                <text x="352" y="59" fill="#fca5a5" fontSize="13" fontWeight="800">Segmen 6</text>
                <circle cx={andyRerouted ? 125 : 225} cy={andyRerouted ? 85 : 165} r="10" fill="#22c55e" stroke="#ffffff" strokeWidth="3" />
              </svg>
            </div>
            <div style={{ marginTop: 10, fontSize: 16, fontWeight: 700, color: '#4ade80' }}>
              ✓ Hindari Segmen 6 lebih awal
            </div>
          </div>
        </>
      )}

      {/* ===================== SCENE 8A: LIVE WEB PORTAL SSE (FAN + CLEAR) ===================== */}
      {s8PortalOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            top: 86,
            opacity: s8PortalOp,
            width: 680,
            ...glassStyle,
            padding: 24,
            borderColor: s8Cleared ? 'rgba(34, 197, 94, 0.55)' : 'rgba(56, 189, 248, 0.45)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 24, fontWeight: 900, letterSpacing: '0.02em' }}>kelana</span>
              <span
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: 999,
                  background: 'rgba(56,189,248,0.16)',
                  color: '#7dd3fc',
                }}
              >
                Portal Publik &amp; Admin
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: '#22c55e',
                  boxShadow: '0 0 10px #22c55e',
                }}
              />
              <span style={{ fontSize: 16, fontWeight: 700, color: '#4ade80' }}>SSE Real-Time</span>
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              height: 290,
              borderRadius: 16,
              background: 'linear-gradient(135deg, #0d1b32 0%, #10243e 100%)',
              border: '1px solid rgba(148,163,184,0.2)',
              overflow: 'hidden',
            }}
          >
            <svg width="632" height="290" viewBox="0 0 632 290">
              <path d="M 40 250 L 210 180 L 420 155 L 590 70" stroke="#334155" strokeWidth="10" fill="none" strokeLinecap="round" />
              <path d="M 140 20 L 210 180 L 280 275" stroke="#1e293b" strokeWidth="7" fill="none" />
              <path d="M 380 20 L 420 155 L 500 270" stroke="#1e293b" strokeWidth="7" fill="none" />
              <path
                d="M 40 250 L 210 180 L 420 155 L 590 70"
                stroke="#22c55e"
                strokeWidth="4"
                strokeDasharray="10 8"
                fill="none"
              />
              {!s8Cleared && (
                <>
                  <path
                    d="M 330 165 L 205 150 A 126 126 0 0 0 226 226 Z"
                    fill="rgba(239,68,68,0.28)"
                    stroke="#ef4444"
                    strokeWidth="2.5"
                  />
                  <circle cx="330" cy="165" r="14" fill="#ef4444" />
                  <circle cx="330" cy="165" r="6" fill="#ffffff" />
                </>
              )}
              {s8Cleared && (
                <>
                  <circle cx="330" cy="165" r="32" fill="rgba(34,197,94,0.18)" stroke="#22c55e" strokeWidth="2.5" />
                  <circle cx="330" cy="165" r="12" fill="#22c55e" />
                </>
              )}
            </svg>

            <div
              style={{
                position: 'absolute',
                top: 14,
                left: 14,
                padding: '7px 14px',
                borderRadius: 10,
                background: 'rgba(9,15,29,0.85)',
                border: '1px solid rgba(148,163,184,0.25)',
                fontSize: 15,
                fontWeight: 700,
                color: '#e2e8f0',
              }}
            >
              🔒 Privacy by Design · Posisi Anonim
            </div>

            <div
              style={{
                position: 'absolute',
                bottom: 14,
                left: 14,
                right: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 18px',
                borderRadius: 12,
                background: s8Cleared ? 'rgba(20, 83, 45, 0.9)' : 'rgba(127, 29, 29, 0.9)',
                border: `1px solid ${s8Cleared ? '#4ade80' : '#f87171'}`,
              }}
            >
              <span style={{ fontSize: 19, fontWeight: 800, color: '#ffffff' }}>
                {s8Cleared ? '✓ SW5 HIJAU: AMAN (CLEAR)' : '● HALANGAN CONFIRMED (100%)'}
              </span>
              <span style={{ fontSize: 16, fontWeight: 700, color: s8Cleared ? '#bbf7d0' : '#fecaca' }}>
                {s8Cleared ? '0 Laporan Aktif' : 'Radius 400 m'}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 14,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 17, fontFamily: FONT_MONO, color: '#94a3b8' }}>
              kelana.hxms.web.id
            </span>
            <LiveLedBar frame={frame} mode={s8Cleared ? 'CLEAR_GREEN' : 'CONFIRMED_RED_FAST'} size={16} />
          </div>
        </div>
      )}

      {/* ===================== SCENE 8B: CLOSING TECH SUMMARY & CREDIT ===================== */}
      {s8CreditOp > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 58,
            transform: 'translateX(-50%)',
            opacity: s8CreditOp,
            ...glassStyle,
            padding: '24px 40px',
            textAlign: 'center',
            borderColor: 'rgba(34, 197, 94, 0.45)',
            minWidth: 1020,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 14,
            }}
          >
            {['ESP32 FreeRTOS', 'GPS NEO-6M + LM393', 'MQTT QoS 1 & SSE', '8-LED WS2812 + Buzzer'].map(
              (spec) => (
                <span
                  key={spec}
                  style={{
                    padding: '8px 18px',
                    borderRadius: 999,
                    background: 'rgba(34, 197, 94, 0.14)',
                    border: '1px solid rgba(74, 222, 128, 0.35)',
                    fontSize: 20,
                    fontWeight: 700,
                    color: '#dcfce7',
                  }}
                >
                  {spec}
                </span>
              )
            )}
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#ffffff', letterSpacing: '0.02em' }}>
            KELANA — Kelompok 4 · Kelas 2 TRI A · Politeknik Elektronika Negeri Surabaya
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
