#!/usr/bin/env node
/**
 * Synthesizes clean, copyright-free 16-bit PCM 44.1 kHz WAV SFX & 60s seamless BGM loop
 * for KELANA Remotion video (v2 — 1800 frames @ 30fps). Zero external downloads required.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '..', 'public', 'sfx');
fs.mkdirSync(OUT_DIR, { recursive: true });

const SR = 44100;

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); // PCM chunk
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(1, 22);  // Mono
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buf);
}

function makeBuf(durationSec, fn) {
  const n = Math.floor(durationSec * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = fn(i / SR, durationSec, i);
  }
  return out;
}

// Deterministic pseudo-noise for repeatable SFX synthesis
function hashNoise(i) {
  let x = (i * 374761393) ^ (i * 668265263);
  x = (x ^ (x >> 13)) * 1274126177;
  return ((x ^ (x >> 16)) & 0xffff) / 32768 - 1;
}

// 1. Tactile Omron button click
writeWav(
  'click.wav',
  makeBuf(0.16, (t) => {
    const snap = Math.exp(-t * 160) * Math.sin(2 * Math.PI * 1900 * t) * 0.55;
    const blip =
      t > 0.025
        ? Math.exp(-(t - 0.025) * 35) * Math.sin(2 * Math.PI * 1320 * (t - 0.025)) * 0.35
        : 0;
    return snap + blip;
  })
);

// 2. MQTT publish chime
writeWav(
  'mqtt-send.wav',
  makeBuf(0.42, (t) => {
    const n1 = Math.exp(-t * 14) * Math.sin(2 * Math.PI * 660 * t) * 0.32;
    const n2 =
      t > 0.09
        ? Math.exp(-(t - 0.09) * 11) * Math.sin(2 * Math.PI * 990 * (t - 0.09)) * 0.36
        : 0;
    return n1 + n2;
  })
);

// 3. Confirmed 100% verification chord
writeWav(
  'confirmed.wav',
  makeBuf(0.75, (t) => {
    const env = Math.min(1, t / 0.015) * Math.exp(-t * 4.5);
    const f1 = Math.sin(2 * Math.PI * 523.25 * t);
    const f2 = Math.sin(2 * Math.PI * 659.25 * t);
    const f3 = Math.sin(2 * Math.PI * 783.99 * t);
    return env * (f1 * 0.28 + f2 * 0.24 + f3 * 0.22);
  })
);

// 4. Authentic KELANA buzzer alert pattern
writeWav(
  'buzzer-alert.wav',
  makeBuf(2.1, (t) => {
    const cycle = t % 0.52;
    const beep1 = cycle >= 0.0 && cycle < 0.09;
    const beep2 = cycle >= 0.14 && cycle < 0.23;
    if (!beep1 && !beep2) return 0;
    const localT = beep1 ? cycle : cycle - 0.14;
    const env = Math.min(1, localT / 0.006) * Math.min(1, (0.09 - localT) / 0.008);
    const raw =
      Math.sin(2 * Math.PI * 2150 * t) * 0.7 +
      Math.sin(2 * Math.PI * 4300 * t) * 0.18;
    return env * raw * 0.26;
  })
);

// 5. Mute click
writeWav(
  'mute.wav',
  makeBuf(0.24, (t) => {
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 16);
    const freq = 760 - t * 900;
    return env * Math.sin(2 * Math.PI * freq * t) * 0.35;
  })
);

// 6. Clear / Aman chime
writeWav(
  'clear-chime.wav',
  makeBuf(1.1, (t) => {
    const env = Math.min(1, t / 0.02) * Math.exp(-t * 3.1);
    const c5 = Math.sin(2 * Math.PI * 523.25 * t) * 0.22;
    const g5 = Math.sin(2 * Math.PI * 783.99 * t) * 0.20;
    const b5 = t > 0.07 ? Math.sin(2 * Math.PI * 987.77 * (t - 0.07)) * Math.exp(-(t - 0.07) * 3.5) * 0.16 : 0;
    const d6 = t > 0.14 ? Math.sin(2 * Math.PI * 1174.66 * (t - 0.14)) * Math.exp(-(t - 0.14) * 3.8) * 0.14 : 0;
    return env * (c5 + g5) + b5 + d6;
  })
);

// 7. Tree snap + heavy ground thud (Scene 2)
writeWav(
  'tree-fall.wav',
  makeBuf(1.35, (t, _dur, i) => {
    // Wood crackle at t = 0.0 .. 0.35
    const crackEnv = t < 0.35 ? Math.exp(-t * 11) * (0.6 + 0.4 * Math.sin(t * 95)) : 0;
    const crack = crackEnv * (hashNoise(i) * 0.45 + Math.sin(2 * Math.PI * 320 * t) * 0.2);
    // Heavy low impact thud at t = 0.92
    const dt = t - 0.92;
    let thud = 0;
    if (dt >= 0) {
      const pitch = 115 * Math.exp(-dt * 9) + 38;
      const body = Math.sin(2 * Math.PI * pitch * dt) * Math.exp(-dt * 7.5) * 0.65;
      const rustle = hashNoise(i) * Math.exp(-dt * 12) * 0.28;
      thud = body + rustle;
    }
    return crack + thud;
  })
);

// 8. Scooter brake squeal / decel (Scene 2)
writeWav(
  'brake.wav',
  makeBuf(0.72, (t, _dur, i) => {
    const env = Math.min(1, t / 0.04) * Math.exp(-t * 4.2);
    const f = 1480 - t * 620;
    const squeal = Math.sin(2 * Math.PI * f * t) * 0.22 + Math.sin(2 * Math.PI * f * 1.5 * t) * 0.09;
    const tire = hashNoise(i) * 0.11;
    return env * (squeal + tire);
  })
);

// 9. Cartoon emotion badge pop (`!` / `✓`)
writeWav(
  'pop.wav',
  makeBuf(0.18, (t) => {
    const env = Math.min(1, t / 0.005) * Math.exp(-t * 26);
    const freq = 420 + Math.min(1, t / 0.06) * 520;
    return env * Math.sin(2 * Math.PI * freq * t) * 0.48;
  })
);

// 10. Smooth UI/camera transition whoosh
writeWav(
  'whoosh.wav',
  makeBuf(0.45, (t, dur, i) => {
    const norm = t / dur;
    const env = Math.sin(norm * Math.PI);
    const sweep = Math.sin(2 * Math.PI * (220 + norm * 480) * t) * 0.16;
    const air = hashNoise(i) * 0.18 * (0.4 + 0.6 * Math.sin(norm * Math.PI));
    return env * (sweep + air);
  })
);

// 10b. Water splash + tire ripple for Scene 6B (Genangan SW3 Biru)
writeWav(
  'puddle-splash.wav',
  makeBuf(1.1, (t, dur, i) => {
    const env = Math.min(1, t / 0.03) * Math.exp(-t * 3.8);
    const water = hashNoise(i) * (0.28 + 0.18 * Math.sin(t * 28));
    const bubble = Math.sin(2 * Math.PI * (340 + 180 * Math.sin(t * 22)) * t) * 0.08;
    return (water + bubble) * env * Math.min(1, (dur - t) / 0.05);
  })
);

// 10c. Gentle localized rain patter for Scene 6C (LM393 rain sensor)
writeWav(
  'rain.wav',
  makeBuf(5.5, (t, dur, i) => {
    const fade = Math.min(1, t / 0.35, (dur - t) / 0.35);
    const patter = hashNoise(i) * 0.22 + (hashNoise(i * 7 + 3) > 0.94 ? 0.35 : 0);
    return patter * fade * 0.45;
  })
);

// 11. Seamless 80.0s gentle ambient synth bed (exact integer cycles at 80.0s)
writeWav(
  'ambient-bed.wav',
  makeBuf(80.0, (t, dur) => {
    const f1 = 110.0; // A2 (8800 cycles)
    const f2 = 165.0; // E3 (13200 cycles)
    const f3 = 220.0; // A3 (17600 cycles)
    const f4 = 275.0; // ~C#4 (22000 cycles)
    const lfo = 0.55 + 0.45 * Math.sin((2 * Math.PI * 5 * t) / dur);
    return (
      Math.sin(2 * Math.PI * f1 * t) * 0.05 +
      Math.sin(2 * Math.PI * f2 * t) * 0.035 +
      Math.sin(2 * Math.PI * f3 * t) * 0.022 * lfo +
      Math.sin(2 * Math.PI * f4 * t) * 0.014 * (1 - lfo * 0.4)
    );
  })
);

// 12. Upbeat 80.0s @ 120 BPM Tech Synth BGM Loop (40 bars = 80.000s, 50 ms end-to-end crossfade!)
{
  const dur = 80.0;
  const totalSamples = Math.floor(dur * SR);
  const fadeSamples = Math.floor(0.05 * SR); // 50 ms exact crossfade!
  const bassFreqs = [131, 98, 110, 87];
  const arpChords = [
    [523, 659, 784, 1046],
    [392, 494, 587, 784],
    [440, 523, 659, 880],
    [349, 440, 523, 698],
  ];
  const sampleAt = (t, i) => {
    const beatSec = 0.5;
    const stepSec = 0.25;
    const beatIdx = Math.floor(t / beatSec);
    const beatPos = t - beatIdx * beatSec;
    const stepIdx = Math.floor(t / stepSec);
    const stepPos = t - stepIdx * stepSec;
    const chordIdx = Math.floor(t / 1.0) % 4;

    const kickPitch = 128 * Math.exp(-beatPos * 26) + 46;
    const kick = Math.sin(2 * Math.PI * kickPitch * beatPos) * Math.exp(-beatPos * 14) * 0.28;
    const hat =
      stepIdx % 2 === 1 && stepPos < 0.055
        ? hashNoise(i) * Math.exp(-stepPos * 65) * 0.09
        : 0;
    const bassFreq = bassFreqs[chordIdx];
    const bassEnv = Math.min(1, stepPos / 0.01) * Math.exp(-stepPos * 7.5);
    const bass =
      (Math.sin(2 * Math.PI * bassFreq * t) * 0.7 +
        Math.sin(2 * Math.PI * bassFreq * 2 * t) * 0.25) *
      bassEnv *
      0.2;
    const arpFreq = arpChords[chordIdx][stepIdx % 4];
    const arpEnv = Math.min(1, stepPos / 0.008) * Math.exp(-stepPos * 10.5);
    const arp =
      (Math.sin(2 * Math.PI * arpFreq * t) * 0.72 +
        Math.sin(2 * Math.PI * arpFreq * 2 * t) * 0.16) *
      arpEnv *
      0.16;
    return kick + hat + bass + arp;
  };

  const out = new Float32Array(totalSamples);
  for (let i = 0; i < totalSamples; i++) {
    const sMain = sampleAt(i / SR, i);
    if (i < fadeSamples) {
      // 50 ms seamless crossfade from tail (80.0s + t) into head (t)
      const alpha = i / fadeSamples;
      const sTail = sampleAt(dur + i / SR, totalSamples + i);
      out[i] = sTail * (1 - alpha) + sMain * alpha;
    } else {
      out[i] = sMain;
    }
  }
  writeWav('bgm-loop.wav', out);
}

console.log('Generated 14 WAV audio files (SFX + 80s 50ms-crossfade BGM) in', OUT_DIR);
