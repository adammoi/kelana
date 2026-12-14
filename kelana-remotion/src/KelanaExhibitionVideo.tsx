import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { HudOverlays } from './components/HudOverlays';
import { TacticalMap2D } from './components/TacticalMap2D';
import { KelanaScene3D } from './scene/KelanaScene3D';

export interface KelanaExhibitionProps {
  enableAudio?: boolean;
}

export const KelanaExhibitionVideo: React.FC<KelanaExhibitionProps> = ({
  enableAudio = true,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#93c5fd' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        dpr={1}
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
        }}
        camera={{ fov: 40, near: 0.5, far: 260, position: [2.6, 3.1, -10.2] }}
      >
        <KelanaScene3D frame={frame} />
      </ThreeCanvas>

      {/* Full-Screen 2D City Map for Scene 5A (frames 660..870) */}
      <TacticalMap2D frame={frame} />

      {/* Exhibition-grade 2D HUD Overlays */}
      <HudOverlays frame={frame} />

      {/* Seamless 80s Tech Synth BGM (50 ms crossfaded) + Synchronized Timeline SFX */}
      {enableAudio && (
        <>
          <Audio src={staticFile('sfx/bgm-loop.wav')} volume={0.25} />
          <Audio src={staticFile('sfx/ambient-bed.wav')} volume={0.18} />

          {/* Scene 2 (150..315): Fallen tree snaps & crashes + Adam brakes + `!` pop */}
          <Sequence from={155} durationInFrames={42}>
            <Audio src={staticFile('sfx/tree-fall.wav')} volume={0.62} />
          </Sequence>
          <Sequence from={166} durationInFrames={24}>
            <Audio src={staticFile('sfx/brake.wav')} volume={0.48} />
          </Sequence>
          <Sequence from={220} durationInFrames={8}>
            <Audio src={staticFile('sfx/pop.wav')} volume={0.55} />
          </Sequence>

          {/* Scene 3 (315..495): Adam presses SW1 Red + MQTT QoS 1 */}
          <Sequence from={380} durationInFrames={12}>
            <Audio src={staticFile('sfx/click.wav')} volume={0.65} />
          </Sequence>
          <Sequence from={388} durationInFrames={20}>
            <Audio src={staticFile('sfx/mqtt-send.wav')} volume={0.58} />
          </Sequence>

          {/* Scene 4 (495..660): Pelapor #2 confirms -> CONFIRMED 100% */}
          <Sequence from={564} durationInFrames={12}>
            <Audio src={staticFile('sfx/click.wav')} volume={0.55} />
          </Sequence>
          <Sequence from={584} durationInFrames={30}>
            <Audio src={staticFile('sfx/confirmed.wav')} volume={0.62} />
          </Sequence>

          {/* Scene 5A (660..870): 2D City Map */}
          <Sequence from={660} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.48} />
          </Sequence>

          {/* Scene 5B (870..1125): Sean 3D 90-deg junction -> Buzzer 5Hz -> SW6 Mute -> Relieved */}
          <Sequence from={870} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.48} />
          </Sequence>
          <Sequence from={890} durationInFrames={64}>
            <Audio src={staticFile('sfx/buzzer-alert.wav')} volume={0.55} />
          </Sequence>
          <Sequence from={956} durationInFrames={15}>
            <Audio src={staticFile('sfx/mute.wav')} volume={0.65} />
          </Sequence>
          <Sequence from={1035} durationInFrames={8}>
            <Audio src={staticFile('sfx/pop.wav')} volume={0.55} />
          </Sequence>

          {/* Scene 5C (1125..1335): Uril Opposite Lane */}
          <Sequence from={1125} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.45} />
          </Sequence>
          <Sequence from={1165} durationInFrames={8}>
            <Audio src={staticFile('sfx/pop.wav')} volume={0.5} />
          </Sequence>

          {/* Scene 6A (1335..1470): MACET (SW2 Kuning) */}
          <Sequence from={1335} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.44} />
          </Sequence>
          <Sequence from={1418} durationInFrames={12}>
            <Audio src={staticFile('sfx/click.wav')} volume={0.6} />
          </Sequence>
          <Sequence from={1424} durationInFrames={20}>
            <Audio src={staticFile('sfx/mqtt-send.wav')} volume={0.52} />
          </Sequence>

          {/* Scene 6B (1470..1605): GENANGAN (SW3 Biru) + water splash */}
          <Sequence from={1470} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.44} />
          </Sequence>
          <Sequence from={1495} durationInFrames={34}>
            <Audio src={staticFile('sfx/puddle-splash.wav')} volume={0.48} />
          </Sequence>
          <Sequence from={1558} durationInFrames={12}>
            <Audio src={staticFile('sfx/click.wav')} volume={0.6} />
          </Sequence>
          <Sequence from={1564} durationInFrames={20}>
            <Audio src={staticFile('sfx/mqtt-send.wav')} volume={0.52} />
          </Sequence>

          {/* Scene 6C (1605..1770): HUJAN OTOMATIS (Sensor LM393) */}
          <Sequence from={1605} durationInFrames={160}>
            <Audio src={staticFile('sfx/rain.wav')} volume={0.45} />
          </Sequence>
          <Sequence from={1720} durationInFrames={20}>
            <Audio src={staticFile('sfx/mqtt-send.wav')} volume={0.58} />
          </Sequence>

          {/* Scene 7 (1770..2130): Cerita 2 Andy & Dehan -> 8-LED rleds + Portal */}
          <Sequence from={1770} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.46} />
          </Sequence>
          <Sequence from={1965} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.42} />
          </Sequence>
          <Sequence from={2030} durationInFrames={8}>
            <Audio src={staticFile('sfx/pop.wav')} volume={0.52} />
          </Sequence>

          {/* Scene 8 (2130..2310): Live Portal SSE + Adam presses SW5 Green CLEAR */}
          <Sequence from={2130} durationInFrames={16}>
            <Audio src={staticFile('sfx/whoosh.wav')} volume={0.46} />
          </Sequence>
          <Sequence from={2195} durationInFrames={12}>
            <Audio src={staticFile('sfx/click.wav')} volume={0.62} />
          </Sequence>
          <Sequence from={2200} durationInFrames={40}>
            <Audio src={staticFile('sfx/clear-chime.wav')} volume={0.68} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};
