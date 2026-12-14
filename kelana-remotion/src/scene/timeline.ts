import { FaceExpression } from './RobloxFaces';

/**
 * Deterministic 2400-frame (80.0s @ 30fps) choreography & seamless-loop engine.
 *
 * Frame Schedule:
 * - Scene 1  (0..150):     Hero Intro (`kelana`, Adam & Sean cruising)
 * - Scene 2  (150..315):   Fallen Tree (`HALANGAN` / `SW1` Merah) + long SHOCKED close-up on Adam
 * - Scene 3  (315..495):   1-Press `SW1` Merah & `MQTT QoS 1` -> `PENDING 50%`
 * - Scene 4  (495..660):   Pelapor #2 confirms `50% -> 100% CONFIRMED` -> Fan 400 m aktif
 * - Scene 5A (660..870):   2D City Map + Symmetric Fan 400 m (overlaps opposite edge!) + 4 Categories
 * - Scene 5B (870..1125):  Sean Close-Up at 90-deg Intersection (`SHOCKED` -> `SW6` Mute -> 90-deg turn -> `RELIEVED`)
 * - Scene 5C (1125..1335): Uril Close-Up Opposite Carriageway (Spatial Engine rejects 180-deg -> `CLEAR`)
 * - Scene 6A (1335..1470): `MACET` (`SW2` Kuning)
 * - Scene 6B (1470..1605): `GENANGAN` (`SW3` Biru)
 * - Scene 6C (1605..1770): `HUJAN OTOMATIS` (`LM393` 3s hold bar, hands on grip)
 * - Scene 7A (1770..1965): Cerita 2 Andy & Dehan (> 1 km) — `8-LED` `rleds` (Seg 2 blink green, Seg 6 red)
 * - Scene 7B (1965..2130): Dehan opens `Portal Publik` on phone -> Andy takes early turn away
 * - Scene 8  (2130..2310): `Portal Publik & Admin` SSE + `SW5` Hijau `CLEAR` + Credit
 * - Scene 9  (2310..2400): Seamless Loop Bridge -> exact Frame 0
 */

export const FPS = 30;
export const DURATION_FRAMES = 2400; // 80.0s exact
export const ROAD_TILE = 20;
export const TOTAL_LOOP_SCROLL = 200; // 10 * ROAD_TILE -> exact seamless loop!

export const LANE_FORWARD_X = -2.8;
export const DINA_FORWARD_X = -4.85;
export const LANE_OPPOSITE_X = 3.6;
export const HAZARD_Z = -18.0;
export const ALT_EXIT_Z = 76.0;
export const ALT_COLLECTOR_X = -34.0;

export type LedVisualMode =
  | 'CLEAR_GREEN'
  | 'FLASH_GREEN'
  | 'PENDING_AMBER'
  | 'CONFIRMED_RED_FAST'
  | 'FLASH_VIOLET'
  | 'ROUTE_PREVIEW'
  | 'ROUTE_SEGMENTS'
  | 'MACET_YELLOW'
  | 'GENANGAN_BLUE'
  | 'HUJAN_CYAN';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface CameraState {
  pos: Vec3;
  lookAt: Vec3;
  fov: number;
}

export const clamp = (v: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, v));

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export const smootherstep = (t: number): number => {
  const x = clamp(t, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

export const lerpVec3 = (a: Vec3, b: Vec3, t: number): Vec3 => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  z: lerp(a.z, b.z, t),
});

export const rangeProgress = (frame: number, start: number, end: number): number =>
  smootherstep((frame - start) / Math.max(1, end - start));

function rawWorldSpeed(f: number): number {
  const cruise = 0.38;
  if (f < 160) return cruise;
  if (f < 235) {
    const t = smootherstep((f - 160) / 75);
    return cruise * (1 - t);
  }
  if (f < 2225) return 0;
  if (f < 2310) {
    const t = smootherstep((f - 2225) / 85);
    return cruise * t;
  }
  return cruise;
}

const SCROLL_LUT: number[] = (() => {
  const raw: number[] = new Array(DURATION_FRAMES + 1).fill(0);
  for (let f = 1; f <= DURATION_FRAMES; f++) {
    raw[f] = raw[f - 1] + rawWorldSpeed(f - 0.5);
  }
  const scale = TOTAL_LOOP_SCROLL / raw[DURATION_FRAMES];
  return raw.map((v) => v * scale);
})();

export function getRoadScroll(frame: number): number {
  const f = clamp(Math.floor(frame), 0, DURATION_FRAMES);
  return SCROLL_LUT[f];
}

export function getRoadSpeed(frame: number): number {
  const f = clamp(Math.floor(frame), 0, DURATION_FRAMES - 1);
  return SCROLL_LUT[f + 1] - SCROLL_LUT[f];
}

interface CamKeyframe {
  frame: number;
  pos: Vec3;
  lookAt: Vec3;
  fov: number;
}

const CAM_KEYS: CamKeyframe[] = [
  // Scene 1 (0..150): Front-3/4 Hero Cruising Shot (LOOP ANCHOR)
  { frame: 0, pos: { x: 2.6, y: 3.1, z: -10.2 }, lookAt: { x: -2.8, y: 1.65, z: -1.4 }, fov: 40 },
  { frame: 118, pos: { x: 2.2, y: 3.0, z: -9.2 }, lookAt: { x: -2.8, y: 1.65, z: -1.6 }, fov: 40 },

  // Scene 2 (150..315): Tree SNAP & FALL + longer close-up on Adam SHOCKED + `!`
  { frame: 155, pos: { x: 3.6, y: 4.2, z: -3.5 }, lookAt: { x: -3.4, y: 1.8, z: -16.5 }, fov: 43 },
  { frame: 222, pos: { x: 2.8, y: 3.8, z: -5.5 }, lookAt: { x: -3.2, y: 1.5, z: -16.8 }, fov: 42 },
  { frame: 248, pos: { x: -0.75, y: 2.42, z: -13.4 }, lookAt: { x: -2.8, y: 2.2, z: -10.55 }, fov: 36 },
  { frame: 306, pos: { x: -0.92, y: 2.38, z: -13.3 }, lookAt: { x: -2.8, y: 2.2, z: -10.55 }, fov: 36 },

  // Scene 3 (315..495): Handlebar close-up (SW1 Red -> MQTT QoS 1 beam)
  { frame: 342, pos: { x: -1.76, y: 2.38, z: -11.04 }, lookAt: { x: -2.82, y: 1.52, z: -11.38 }, fov: 38 },
  { frame: 416, pos: { x: -1.8, y: 2.36, z: -11.08 }, lookAt: { x: -2.82, y: 1.52, z: -11.38 }, fov: 38 },
  { frame: 486, pos: { x: 4.2, y: 5.4, z: -4.8 }, lookAt: { x: -1.4, y: 2.4, z: -16.8 }, fov: 44 },

  // Scene 4 (495..660): Pelapor #2 confirms 50% -> 100% CONFIRMED
  { frame: 545, pos: { x: 2.0, y: 3.8, z: -14.2 }, lookAt: { x: -3.8, y: 1.9, z: -9.2 }, fov: 41 },
  { frame: 598, pos: { x: 3.8, y: 6.0, z: -4.5 }, lookAt: { x: -2.8, y: 1.7, z: -16.2 }, fov: 44 },
  { frame: 648, pos: { x: 3.0, y: 9.2, z: -1.0 }, lookAt: { x: -2.8, y: 1.5, z: -15.5 }, fov: 45 },

  // Scene 5A (660..870): TacticalMap2D active; camera positions cleanly at Sean's 90-deg junction
  { frame: 700, pos: { x: 0.4, y: 14.0, z: 68.0 }, lookAt: { x: -2.8, y: 1.8, z: 92.0 }, fov: 42 },
  { frame: 860, pos: { x: 0.2, y: 2.95, z: 74.2 }, lookAt: { x: -2.8, y: 1.9, z: 93.0 }, fov: 38 },

  // Scene 5B (870..1125): Extended close-up on Sean (SHOCKED -> SW6 Mute -> 90-deg turn -> RELIEVED)
  { frame: 925, pos: { x: -0.55, y: 2.52, z: 74.4 }, lookAt: { x: -2.8, y: 1.95, z: 79.2 }, fov: 37 },
  { frame: 978, pos: { x: -0.75, y: 2.48, z: 74.0 }, lookAt: { x: -2.8, y: 1.92, z: 78.0 }, fov: 36 },
  { frame: 1045, pos: { x: -29.5, y: 3.15, z: 79.6 }, lookAt: { x: -19.5, y: 1.85, z: 76.0 }, fov: 39 },
  { frame: 1112, pos: { x: -30.5, y: 2.65, z: 54.0 }, lookAt: { x: -34.0, y: 2.0, z: 60.5 }, fov: 38 },

  // Scene 5C (1125..1335): Dedicated Uril Close-Up opposite carriageway (x = +3.6)
  { frame: 1148, pos: { x: 0.85, y: 2.55, z: -11.0 }, lookAt: { x: 3.6, y: 1.82, z: -17.0 }, fov: 38 },
  { frame: 1320, pos: { x: 0.9, y: 2.58, z: 16.5 }, lookAt: { x: 3.6, y: 1.82, z: 10.5 }, fov: 38 },

  // Scene 6A (1335..1470): MACET (SW2 Kuning)
  { frame: 1355, pos: { x: 2.1, y: 3.9, z: 61.5 }, lookAt: { x: -3.5, y: 1.45, z: 47.0 }, fov: 42 },
  { frame: 1405, pos: { x: 1.5, y: 3.2, z: 58.2 }, lookAt: { x: -3.2, y: 1.5, z: 49.5 }, fov: 40 },
  { frame: 1448, pos: { x: -1.45, y: 2.48, z: 52.8 }, lookAt: { x: -2.8, y: 1.68, z: 54.65 }, fov: 39 },

  // Scene 6B (1470..1605): GENANGAN (SW3 Biru)
  { frame: 1492, pos: { x: 1.5, y: 3.45, z: 47.5 }, lookAt: { x: -3.3, y: 1.1, z: 56.2 }, fov: 42 },
  { frame: 1582, pos: { x: -1.25, y: 2.58, z: 51.4 }, lookAt: { x: -2.8, y: 1.72, z: 54.6 }, fov: 40 },

  // Scene 6C (1605..1770): HUJAN OTOMATIS (LM393 3s hold bar)
  { frame: 1635, pos: { x: -1.35, y: 2.55, z: 51.8 }, lookAt: { x: -2.88, y: 1.72, z: 55.2 }, fov: 40 },
  { frame: 1750, pos: { x: -0.95, y: 2.75, z: 48.8 }, lookAt: { x: -2.8, y: 1.75, z: 53.5 }, fov: 41 },

  // Scene 7A (1770..1965): Cerita 2 Andy & Dehan (> 1 km) — close-up 8-LED rleds (Seg 2 blink green, Seg 6 red)
  { frame: 1796, pos: { x: 0.65, y: 2.95, z: 86.5 }, lookAt: { x: -2.8, y: 1.85, z: 95.5 }, fov: 40 },
  { frame: 1875, pos: { x: -1.65, y: 2.42, z: 83.85 }, lookAt: { x: -2.8, y: 1.58, z: 85.45 }, fov: 37 },
  { frame: 1952, pos: { x: -1.55, y: 2.55, z: 83.2 }, lookAt: { x: -2.8, y: 1.75, z: 85.4 }, fov: 39 },

  // Scene 7B (1965..2130): Dehan checks Portal Publik on phone -> early 90-deg turn away
  { frame: 2020, pos: { x: 3.4, y: 3.6, z: 71.2 }, lookAt: { x: -8.5, y: 1.85, z: 77.5 }, fov: 42 },
  { frame: 2085, pos: { x: -21.5, y: 3.4, z: 68.5 }, lookAt: { x: -30.5, y: 1.85, z: 74.5 }, fov: 42 },
  { frame: 2122, pos: { x: -25.0, y: 3.1, z: 53.5 }, lookAt: { x: -32.0, y: 1.9, z: 64.0 }, fov: 41 },

  // Scene 8 (2130..2310): Portal SSE + Adam SW5 Green CLEAR
  { frame: 2152, pos: { x: 2.4, y: 4.4, z: -3.2 }, lookAt: { x: 0.4, y: 1.75, z: -15.0 }, fov: 42 },
  { frame: 2235, pos: { x: 2.6, y: 4.1, z: -4.2 }, lookAt: { x: -0.4, y: 1.7, z: -12.0 }, fov: 42 },
  { frame: 2300, pos: { x: 2.8, y: 3.6, z: -6.8 }, lookAt: { x: -1.6, y: 1.65, z: -6.5 }, fov: 41 },

  // Scene 9 (2310..2400): Seamless glide back to EXACT Frame 0 Hero pose!
  { frame: 2358, pos: { x: 2.6, y: 3.1, z: -10.2 }, lookAt: { x: -2.8, y: 1.65, z: -1.4 }, fov: 40 },
  { frame: 2400, pos: { x: 2.6, y: 3.1, z: -10.2 }, lookAt: { x: -2.8, y: 1.65, z: -1.4 }, fov: 40 },
];

export function getCameraState(frame: number): CameraState {
  const f = clamp(frame, 0, DURATION_FRAMES);
  for (let i = 0; i < CAM_KEYS.length - 1; i++) {
    const a = CAM_KEYS[i];
    const b = CAM_KEYS[i + 1];
    if (f >= a.frame && f <= b.frame) {
      const t = smootherstep((f - a.frame) / Math.max(1, b.frame - a.frame));
      return {
        pos: lerpVec3(a.pos, b.pos, t),
        lookAt: lerpVec3(a.lookAt, b.lookAt, t),
        fov: lerp(a.fov, b.fov, t),
      };
    }
  }
  const last = CAM_KEYS[CAM_KEYS.length - 1];
  return { pos: last.pos, lookAt: last.lookAt, fov: last.fov };
}

export interface RiderState {
  visible: boolean;
  x: number;
  z: number;
  yaw: number;
  lean: number;
  pitch: number;
  wheelSpin: number;
  braking: boolean;
  ledMode: LedVisualMode;
  pressedBtn: number;
  handAction:
    | 'GRIP'
    | 'PRESS_RED'
    | 'PRESS_YELLOW'
    | 'PRESS_BLUE'
    | 'PRESS_GREEN'
    | 'PRESS_BLACK'
    | 'THUMBS_UP';
  handProgress: number;
  buzzerRings: boolean;
  expression: FaceExpression;
  badge: 'NONE' | 'EXCLAIM' | 'CHECK';
  rainSensorActive?: boolean;
  passengerHoldingPhone?: boolean;
}

export interface HazardState {
  propsScale: number;
  propsZ: number;
  treeFallProgress: number;
  pinState: 'NONE' | 'PENDING' | 'CONFIRMED';
  pinScale: number;
  coneOpacity: number;
  mqttPulse1Progress: number;
  mqttPulse2Progress: number;
  clearWaveProgress: number;
  altRoadOpacity: number;
  macetOpacity: number;
  genanganOpacity: number;
  rainOpacity: number;
}

export function getHazardState(frame: number): HazardState {
  const scroll = getRoadScroll(frame);
  const stopScroll = getRoadScroll(235);

  const distBeforeStop = stopScroll - scroll;
  const propsZ = HAZARD_Z - distBeforeStop;

  let propsScale = 0;
  if (frame >= 125 && frame < 2225) {
    const enter = rangeProgress(frame, 128, 152);
    const exit = 1 - rangeProgress(frame, 2190, 2222);
    propsScale = enter * exit;
  }

  const rawFall = clamp((frame - 155) / 36, 0, 1);
  const treeFallProgress = clamp(rawFall * rawFall * (2.2 - 1.2 * rawFall), 0, 1);

  let pinState: 'NONE' | 'PENDING' | 'CONFIRMED' = 'NONE';
  let pinScale = 0;
  if (frame >= 415 && frame < 2215) {
    pinState = frame >= 585 ? 'CONFIRMED' : 'PENDING';
    const popIn = rangeProgress(frame, 415, 442);
    const popOut = 1 - rangeProgress(frame, 2185, 2212);
    pinScale = popIn * popOut;
  }

  const coneBase =
    rangeProgress(frame, 588, 625) * (1 - rangeProgress(frame, 2180, 2215));
  const vignetteHide =
    rangeProgress(frame, 1320, 1345) * (1 - rangeProgress(frame, 2120, 2140));
  const coneOpacity = coneBase * (1 - vignetteHide);

  const mqttPulse1Progress =
    frame >= 388 && frame <= 442 ? clamp((frame - 388) / 54, 0, 1) : -1;
  const mqttPulse2Progress =
    frame >= 568 && frame <= 608 ? clamp((frame - 568) / 40, 0, 1) : -1;
  const clearWaveProgress =
    frame >= 2195 && frame <= 2255 ? clamp((frame - 2195) / 60, 0, 1) : -1;

  // 90-deg alternative intersection visible in Scene 5A+5B (640..1140) and Scene 7A+7B (1765..2135)
  const alt5 =
    rangeProgress(frame, 640, 690) * (1 - rangeProgress(frame, 1118, 1140));
  const alt7 =
    rangeProgress(frame, 1765, 1795) * (1 - rangeProgress(frame, 2118, 2138));
  const altRoadOpacity = Math.max(alt5, alt7);

  const macetOpacity =
    rangeProgress(frame, 1330, 1355) * (1 - rangeProgress(frame, 1455, 1475));
  const genanganOpacity =
    rangeProgress(frame, 1465, 1490) * (1 - rangeProgress(frame, 1590, 1610));
  const rainOpacity =
    rangeProgress(frame, 1600, 1625) * (1 - rangeProgress(frame, 1755, 1775));

  return {
    propsScale,
    propsZ,
    treeFallProgress,
    pinState,
    pinScale,
    coneOpacity,
    mqttPulse1Progress,
    mqttPulse2Progress,
    clearWaveProgress,
    altRoadOpacity,
    macetOpacity,
    genanganOpacity,
    rainOpacity,
  };
}

// Adam (Pengendara #1 — Blue Jacket, White Helmet, Red Scooter)
export function getRakaState(frame: number): RiderState {
  const scroll = getRoadScroll(frame);

  let z = -2.5;
  if (frame >= 160 && frame < 235) {
    z = lerp(-2.5, -10.8, rangeProgress(frame, 160, 235));
  } else if (frame >= 235 && frame < 2225) {
    z = -10.8;
  } else if (frame >= 2225 && frame < 2345) {
    z = lerp(-10.8, -2.5, rangeProgress(frame, 2225, 2345));
  }

  const braking = frame >= 162 && frame <= 248;
  const pitch = braking ? -0.068 * Math.sin(rangeProgress(frame, 162, 248) * Math.PI) : 0;

  let handAction: RiderState['handAction'] = 'GRIP';
  let handProgress = 0;
  let pressedBtn = -1;
  if (frame >= 362 && frame <= 410) {
    handAction = 'PRESS_RED';
    handProgress = Math.sin(clamp((frame - 362) / 48, 0, 1) * Math.PI);
    if (frame >= 380 && frame <= 395) pressedBtn = 0;
  } else if (frame >= 2180 && frame <= 2222) {
    handAction = 'PRESS_GREEN';
    handProgress = Math.sin(clamp((frame - 2180) / 42, 0, 1) * Math.PI);
    if (frame >= 2195 && frame <= 2210) pressedBtn = 4;
  }

  let ledMode: LedVisualMode = 'CLEAR_GREEN';
  if (frame >= 384 && frame <= 400) ledMode = 'FLASH_GREEN';
  else if (frame > 400 && frame < 585) ledMode = 'PENDING_AMBER';
  else if (frame >= 585 && frame < 2200) ledMode = 'CONFIRMED_RED_FAST';
  else if (frame >= 2200 && frame <= 2216) ledMode = 'FLASH_GREEN';

  let expression: FaceExpression = 'HAPPY';
  let badge: RiderState['badge'] = 'NONE';
  if (frame >= 170 && frame < 318) {
    expression = 'SHOCKED';
    if (frame >= 220 && frame <= 312) badge = 'EXCLAIM';
  } else if (frame >= 318 && frame < 2200) {
    expression = 'FOCUSED';
  } else if (frame >= 2200 && frame < 2295) {
    expression = 'RELIEVED';
    if (frame <= 2255) badge = 'CHECK';
  }

  const wheelSpin = (scroll / ROAD_TILE) * Math.PI * 2 * 4;

  return {
    visible: true,
    x: LANE_FORWARD_X,
    z,
    yaw: 0,
    lean: 0,
    pitch,
    wheelSpin,
    braking,
    ledMode,
    pressedBtn,
    handAction,
    handProgress,
    buzzerRings: false,
    expression,
    badge,
  };
}

// Pelapor #2 (Teal Jacket, White Helmet, Silver Scooter): confirms SW1 Red <= 50 m
export function getDinaState(frame: number): RiderState {
  if (frame < 495 || frame > 2300) {
    return {
      visible: false,
      x: DINA_FORWARD_X,
      z: 24,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: 0,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'HAPPY',
      badge: 'NONE',
    };
  }

  let z = -9.2;
  let wheelSpin = 0;
  let braking = false;
  if (frame < 552) {
    const t = rangeProgress(frame, 495, 552);
    z = lerp(4.0, -9.2, t);
    wheelSpin = t * 18;
    braking = frame > 525;
  } else if (frame <= 2220) {
    z = -9.2;
    wheelSpin = 18;
  } else {
    const t = rangeProgress(frame, 2220, 2300);
    z = lerp(-9.2, -34.0, t);
    wheelSpin = 18 + t * 24;
  }

  let handAction: RiderState['handAction'] = 'GRIP';
  let handProgress = 0;
  let pressedBtn = -1;
  if (frame >= 554 && frame <= 586) {
    handAction = 'PRESS_RED';
    handProgress = Math.sin(clamp((frame - 554) / 32, 0, 1) * Math.PI);
    if (frame >= 564 && frame <= 578) pressedBtn = 0;
  }

  let ledMode: LedVisualMode = 'PENDING_AMBER';
  if (frame >= 566 && frame <= 584) ledMode = 'FLASH_GREEN';
  else if (frame >= 585 && frame < 2202) ledMode = 'CONFIRMED_RED_FAST';
  else if (frame >= 2202) ledMode = 'CLEAR_GREEN';

  const expression: FaceExpression =
    frame < 540 ? 'SHOCKED' : frame < 2202 ? 'FOCUSED' : 'HAPPY';

  return {
    visible: true,
    x: DINA_FORWARD_X,
    z,
    yaw: 0,
    lean: 0,
    pitch: 0,
    wheelSpin,
    braking,
    ledMode,
    pressedBtn,
    handAction,
    handProgress,
    buzzerRings: false,
    expression,
    badge: frame >= 575 && frame <= 628 ? 'CHECK' : 'NONE',
  };
}

// Sean (Pengendara Searah Jauh di Belakang — Orange Jacket, Black Helmet, Blue Scooter)
export function getBimaState(frame: number): RiderState {
  const scroll = getRoadScroll(frame);

  if (frame < 160) {
    return {
      visible: true,
      x: LANE_FORWARD_X,
      z: 5.2,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: (scroll / ROAD_TILE) * Math.PI * 2 * 4,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'HAPPY',
      badge: 'NONE',
    };
  }

  if (frame < 860) {
    const t = rangeProgress(frame, 160, 235);
    return {
      visible: frame < 225,
      x: LANE_FORWARD_X,
      z: lerp(5.2, 26.0, t),
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: (scroll / ROAD_TILE) * Math.PI * 2 * 4,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'HAPPY',
      badge: 'NONE',
    };
  }

  // Scene 5B (860..1128): Long close-up at 90-deg junction (SHOCKED -> SW6 Mute -> 90-deg turn -> RELIEVED)
  if (frame < 1130) {
    let x = LANE_FORWARD_X;
    let z = 104.0;
    let yaw = 0;
    let lean = 0;

    if (frame < 932) {
      const p = rangeProgress(frame, 860, 932);
      z = lerp(104.0, ALT_EXIT_Z + 2.5, p);
    } else if (frame < 982) {
      const p = rangeProgress(frame, 932, 982);
      z = lerp(ALT_EXIT_Z + 2.5, ALT_EXIT_Z + 0.5, p);
    } else if (frame < 1058) {
      const pWest = rangeProgress(frame, 982, 1058);
      const pCorner = clamp((frame - 982) / 24, 0, 1);
      x = lerp(LANE_FORWARD_X, ALT_COLLECTOR_X, pWest);
      z = lerp(ALT_EXIT_Z + 0.5, ALT_EXIT_Z, smootherstep(pCorner));
      yaw = lerp(0, Math.PI / 2, smootherstep(pCorner));
      lean = 0.2 * Math.sin(pCorner * Math.PI);
    } else {
      const pNorth = rangeProgress(frame, 1058, 1126);
      const pCorner2 = clamp((frame - 1058) / 22, 0, 1);
      x = ALT_COLLECTOR_X;
      z = lerp(ALT_EXIT_Z, 54.0, pNorth);
      yaw = lerp(Math.PI / 2, 0, smootherstep(pCorner2));
      lean = -0.18 * Math.sin(pCorner2 * Math.PI);
    }

    const inCone = frame >= 890;
    const muted = frame >= 956;

    let handAction: RiderState['handAction'] = 'GRIP';
    let handProgress = 0;
    let pressedBtn = -1;
    if (frame >= 942 && frame <= 976) {
      handAction = 'PRESS_BLACK';
      handProgress = Math.sin(clamp((frame - 942) / 34, 0, 1) * Math.PI);
      if (frame >= 952 && frame <= 966) pressedBtn = 5;
    } else if (frame >= 1040 && frame <= 1122) {
      handAction = 'THUMBS_UP';
      handProgress = Math.sin(clamp((frame - 1040) / 82, 0, 1) * Math.PI);
    }

    let ledMode: LedVisualMode = 'CLEAR_GREEN';
    if (frame >= 954 && frame <= 972) ledMode = 'FLASH_VIOLET';
    else if (inCone && frame < 1030) ledMode = 'CONFIRMED_RED_FAST';
    else if (frame >= 1030) ledMode = 'CLEAR_GREEN';

    let expression: FaceExpression = 'HAPPY';
    let badge: RiderState['badge'] = 'NONE';
    if (inCone && frame < 962) {
      expression = 'SHOCKED';
      badge = 'EXCLAIM';
    } else if (frame >= 962 && frame < 1035) {
      expression = 'FOCUSED';
    } else if (frame >= 1035) {
      expression = 'RELIEVED';
      badge = 'CHECK';
    }

    return {
      visible: true,
      x,
      z,
      yaw,
      lean,
      pitch: 0,
      wheelSpin: (frame - 860) * 0.44,
      braking: frame >= 892 && frame <= 956,
      ledMode,
      pressedBtn,
      handAction,
      handProgress,
      buzzerRings: inCone && !muted,
      expression,
      badge,
    };
  }

  // Scene 8–9: Rejoins behind Adam and lands on EXACT Frame 0 position (-2.8, 5.2)!
  if (frame < 2245) {
    return {
      visible: false,
      x: LANE_FORWARD_X,
      z: 24,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: 0,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'HAPPY',
      badge: 'NONE',
    };
  }

  const tRejoin = rangeProgress(frame, 2245, 2365);
  return {
    visible: true,
    x: LANE_FORWARD_X,
    z: lerp(18.0, 5.2, tRejoin),
    yaw: 0,
    lean: 0,
    pitch: 0,
    wheelSpin: (scroll / ROAD_TILE) * Math.PI * 2 * 4,
    braking: false,
    ledMode: 'CLEAR_GREEN',
    pressedBtn: -1,
    handAction: 'GRIP',
    handProgress: 0,
    buzzerRings: false,
    expression: 'HAPPY',
    badge: 'NONE',
  };
}

// Uril (Jalur Berlawanan Arah, Terpisah Median — Violet Jacket, Yellow Helmet)
// Highlighted in Scene 5C (1125..1335)
export function getSariState(frame: number): RiderState {
  if (frame < 1122 || frame > 1340) {
    return {
      visible: false,
      x: LANE_OPPOSITE_X,
      z: -24,
      yaw: Math.PI,
      lean: 0,
      pitch: 0,
      wheelSpin: 0,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'HAPPY',
      badge: 'NONE',
    };
  }

  const t = clamp((frame - 1125) / 210, 0, 1);
  return {
    visible: true,
    x: LANE_OPPOSITE_X,
    z: lerp(-22.0, 16.0, t),
    yaw: Math.PI,
    lean: 0,
    pitch: 0,
    wheelSpin: (frame - 1122) * 0.5,
    braking: false,
    ledMode: 'CLEAR_GREEN',
    pressedBtn: -1,
    handAction: 'GRIP',
    handProgress: 0,
    buzzerRings: false,
    expression: 'HAPPY',
    badge: frame >= 1165 && frame <= 1320 ? 'CHECK' : 'NONE',
  };
}

// Scene 6 Multi-Category Reporter Rider (Macet SW2 -> Genangan SW3 -> Hujan Otomatis LM393)
export function getCategoryRiderState(frame: number): RiderState {
  if (frame < 1335 || frame > 1775) {
    return {
      visible: false,
      x: LANE_FORWARD_X,
      z: 60,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: 0,
      braking: false,
      ledMode: 'CLEAR_GREEN',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'FOCUSED',
      badge: 'NONE',
    };
  }

  // Scene 6A (1335..1470): MACET (SW2 Kuning)
  if (frame < 1470) {
    const t = rangeProgress(frame, 1335, 1412);
    const z = lerp(61.5, 55.2, t);
    let handAction: RiderState['handAction'] = 'GRIP';
    let handProgress = 0;
    let pressedBtn = -1;
    if (frame >= 1405 && frame <= 1446) {
      handAction = 'PRESS_YELLOW';
      handProgress = Math.sin(clamp((frame - 1405) / 41, 0, 1) * Math.PI);
      if (frame >= 1418 && frame <= 1432) pressedBtn = 1;
    }
    let ledMode: LedVisualMode = 'CLEAR_GREEN';
    if (frame >= 1420 && frame <= 1432) ledMode = 'FLASH_GREEN';
    else if (frame > 1432) ledMode = 'MACET_YELLOW';

    return {
      visible: true,
      x: LANE_FORWARD_X,
      z,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: t * 10,
      braking: true,
      ledMode,
      pressedBtn,
      handAction,
      handProgress,
      buzzerRings: false,
      expression: 'FOCUSED',
      badge: frame >= 1435 ? 'CHECK' : 'NONE',
    };
  }

  // Scene 6B (1470..1605): GENANGAN (SW3 Biru)
  if (frame < 1605) {
    const t = rangeProgress(frame, 1470, 1555);
    const z = lerp(62.5, 55.0, t);
    let handAction: RiderState['handAction'] = 'GRIP';
    let handProgress = 0;
    let pressedBtn = -1;
    if (frame >= 1545 && frame <= 1585) {
      handAction = 'PRESS_BLUE';
      handProgress = Math.sin(clamp((frame - 1545) / 40, 0, 1) * Math.PI);
      if (frame >= 1558 && frame <= 1572) pressedBtn = 2;
    }
    let ledMode: LedVisualMode = 'CLEAR_GREEN';
    if (frame >= 1560 && frame <= 1572) ledMode = 'FLASH_GREEN';
    else if (frame > 1572) ledMode = 'GENANGAN_BLUE';

    return {
      visible: true,
      x: LANE_FORWARD_X,
      z,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: t * 14,
      braking: frame >= 1525,
      ledMode,
      pressedBtn,
      handAction,
      handProgress,
      buzzerRings: false,
      expression: frame < 1530 ? 'SHOCKED' : 'FOCUSED',
      badge: frame >= 1575 ? 'CHECK' : 'NONE',
    };
  }

  // Scene 6C (1605..1770): HUJAN OTOMATIS (LM393 3s anti-splash hold — NO button press!)
  const t = clamp((frame - 1605) / 160, 0, 1);
  const z = lerp(57.5, 52.5, t);
  const rainConfirmed = frame >= 1720; // After 3s anti-splash hold (1630..1720 = 90 frames = 3.0s!)
  return {
    visible: true,
    x: LANE_FORWARD_X,
    z,
    yaw: 0,
    lean: 0,
    pitch: 0,
    wheelSpin: (frame - 1605) * 0.24,
    braking: false,
    ledMode: rainConfirmed ? 'HUJAN_CYAN' : 'CLEAR_GREEN',
    pressedBtn: -1,
    handAction: 'GRIP',
    handProgress: 0,
    buzzerRings: false,
    expression: 'FOCUSED',
    badge: rainConfirmed ? 'CHECK' : 'NONE',
    rainSensorActive: frame >= 1628,
  };
}

// Cerita 2 (1770..2130): Andy & Dehan Berboncengan (> 1 km jauh)
// 1770..1965: Andy checks 8-LED Route Segments (rleds: Seg 2 blink green, Seg 6 red!)
// 1965..2130: Dehan opens Portal Publik on phone -> early 90-deg turn West -> North away from blocked road
export function getAndyDehanState(frame: number): RiderState {
  if (frame < 1768 || frame > 2135) {
    return {
      visible: false,
      x: LANE_FORWARD_X,
      z: 108,
      yaw: 0,
      lean: 0,
      pitch: 0,
      wheelSpin: 0,
      braking: false,
      ledMode: 'ROUTE_SEGMENTS',
      pressedBtn: -1,
      handAction: 'GRIP',
      handProgress: 0,
      buzzerRings: false,
      expression: 'FOCUSED',
      badge: 'NONE',
      passengerHoldingPhone: false,
    };
  }

  let x = LANE_FORWARD_X;
  let z = 104.0;
  let yaw = 0;
  let lean = 0;

  if (frame < 1838) {
    const p = rangeProgress(frame, 1770, 1838);
    z = lerp(104.0, 86.0, p);
  } else if (frame < 1965) {
    // Smooth gentle advance during 8-LED rleds close-up (z = 86.0 -> 85.0)
    const p = clamp((frame - 1838) / 127, 0, 1);
    z = lerp(86.0, 85.0, p);
  } else if (frame < 2005) {
    const p = rangeProgress(frame, 1965, 2005);
    z = lerp(85.0, ALT_EXIT_Z + 1.5, p);
  } else if (frame < 2075) {
    const pWest = rangeProgress(frame, 2005, 2075);
    const pCorner = clamp((frame - 2005) / 22, 0, 1);
    x = lerp(LANE_FORWARD_X, ALT_COLLECTOR_X, pWest);
    z = lerp(ALT_EXIT_Z + 1.5, ALT_EXIT_Z, smootherstep(pCorner));
    yaw = lerp(0, Math.PI / 2, smootherstep(pCorner));
    lean = 0.2 * Math.sin(pCorner * Math.PI);
  } else {
    const pNorth = rangeProgress(frame, 2075, 2132);
    const pCorner2 = clamp((frame - 2075) / 20, 0, 1);
    x = ALT_COLLECTOR_X;
    z = lerp(ALT_EXIT_Z, 58.0, pNorth);
    yaw = lerp(Math.PI / 2, 0, smootherstep(pCorner2));
    lean = -0.18 * Math.sin(pCorner2 * Math.PI);
  }

  const rerouted = frame >= 2030;
  return {
    visible: true,
    x,
    z,
    yaw,
    lean,
    pitch: 0,
    wheelSpin: (frame - 1768) * 0.4,
    braking: frame >= 1965 && frame <= 1995,
    ledMode: rerouted ? 'CLEAR_GREEN' : 'ROUTE_SEGMENTS',
    pressedBtn: -1,
    handAction: rerouted && frame >= 2065 ? 'THUMBS_UP' : 'GRIP',
    handProgress:
      rerouted && frame >= 2065 ? Math.sin(clamp((frame - 2065) / 60, 0, 1) * Math.PI) : 0,
    buzzerRings: false,
    expression: rerouted ? 'RELIEVED' : 'FOCUSED',
    badge: rerouted ? 'CHECK' : 'NONE',
    passengerHoldingPhone: frame >= 1965 && frame <= 2095,
  };
}
