import React from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RobloxRider, RiderPalette } from './RobloxRider';
import { SpatialEffects3D } from './SpatialEffects3D';
import { SurabayaWorld } from './SurabayaWorld';
import {
  getAndyDehanState,
  getBimaState,
  getCameraState,
  getCategoryRiderState,
  getDinaState,
  getHazardState,
  getRakaState,
  getSariState,
} from './timeline';

const RAKA_PALETTE: RiderPalette = {
  name: 'Adam',
  jacket: '#2563eb',
  jacketAccent: '#60a5fa',
  helmet: '#f8fafc',
  scooterBody: '#ef4444',
  pants: '#1e293b',
  skin: '#facc15',
};

const DINA_PALETTE: RiderPalette = {
  name: 'Pelapor #2',
  jacket: '#0d9488',
  jacketAccent: '#5eead4',
  helmet: '#f8fafc',
  scooterBody: '#64748b',
  pants: '#1e293b',
  skin: '#fcd34d',
};

const BIMA_PALETTE: RiderPalette = {
  name: 'Sean',
  jacket: '#f97316',
  jacketAccent: '#fef08a',
  helmet: '#1e293b',
  scooterBody: '#0284c7',
  pants: '#1e293b',
  skin: '#fbbf24',
};

const SARI_PALETTE: RiderPalette = {
  name: 'Uril',
  jacket: '#8b5cf6',
  jacketAccent: '#f0abfc',
  helmet: '#facc15',
  scooterBody: '#f8fafc',
  pants: '#1e293b',
  skin: '#fde047',
};

const CASE_RIDER_PALETTE: RiderPalette = {
  name: 'Pelapor',
  jacket: '#0ea5e9',
  jacketAccent: '#bae6fd',
  helmet: '#f8fafc',
  scooterBody: '#334155',
  pants: '#0f172a',
  skin: '#fde047',
};

const ANDY_PALETTE: RiderPalette = {
  name: 'Andy',
  jacket: '#059669',       // Emerald green
  jacketAccent: '#6ee7b7',
  helmet: '#f8fafc',
  scooterBody: '#16a34a',  // Fresh green scooter
  pants: '#1e293b',
  skin: '#facc15',
};

const DEHAN_PALETTE: RiderPalette = {
  name: 'Dehan',
  jacket: '#4f46e5',       // Indigo jacket
  jacketAccent: '#a5b4fc',
  helmet: '#ef4444',       // Red helmet
  scooterBody: '#16a34a',
  pants: '#0f172a',
  skin: '#fcd34d',
};

const DeterministicCameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const cam = getCameraState(frame);

  camera.position.set(cam.pos.x, cam.pos.y, cam.pos.z);
  if (Math.abs(camera.fov - cam.fov) > 0.01) {
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
  }
  camera.lookAt(cam.lookAt.x, cam.lookAt.y, cam.lookAt.z);
  camera.updateMatrixWorld();

  return null;
};

export const KelanaScene3D: React.FC<{ frame: number }> = ({ frame }) => {
  const hazard = getHazardState(frame);
  const raka = getRakaState(frame);
  const dina = getDinaState(frame);
  const bima = getBimaState(frame);
  const sari = getSariState(frame);
  const catRider = getCategoryRiderState(frame);
  const andyDehan = getAndyDehanState(frame);

  // Smoothly interpolate sky & fog during Scene 6C (no 1-frame snap!)
  const rainMix = Math.max(0, Math.min(1, hazard.rainOpacity));
  const skyColor = new THREE.Color('#93c5fd').lerp(new THREE.Color('#64748b'), rainMix).getStyle();
  const fogColor = new THREE.Color('#bae6fd').lerp(new THREE.Color('#94a3b8'), rainMix).getStyle();
  const sunIntensity = 1.55 - rainMix * 0.55;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[fogColor, 36, 86]} />

      <DeterministicCameraRig frame={frame} />

      <ambientLight intensity={0.92 - hazard.rainOpacity * 0.14} color="#ffffff" />
      <hemisphereLight args={['#e0f2fe', '#65a30d', 0.65]} />
      <directionalLight
        position={[18, 32, -16]}
        intensity={sunIntensity}
        color="#fffbeb"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[-14, 16, 20]} intensity={0.55} color="#dbeafe" />

      {/* Sunny 3D Surabaya Road, 90-deg Exit, Fallen Tree, Traffic Jam, Puddle & Rain */}
      <SurabayaWorld frame={frame} hazard={hazard} />

      {/* Expressive Roblox R6 Characters + Scooters + Live KELANA Handlebar Units */}
      <RobloxRider frame={frame} state={raka} palette={RAKA_PALETTE} />
      <RobloxRider frame={frame} state={dina} palette={DINA_PALETTE} />
      <RobloxRider frame={frame} state={bima} palette={BIMA_PALETTE} />
      <RobloxRider frame={frame} state={sari} palette={SARI_PALETTE} />
      <RobloxRider frame={frame} state={catRider} palette={CASE_RIDER_PALETTE} />
      <RobloxRider
        frame={frame}
        state={andyDehan}
        palette={ANDY_PALETTE}
        passengerPalette={DEHAN_PALETTE}
      />

      {/* 3D MQTT Beams, Relay Tower, Hazard Pin, 400m Corridor, Clear Wave */}
      <SpatialEffects3D frame={frame} hazard={hazard} />
    </>
  );
};
