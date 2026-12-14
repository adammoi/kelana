import React from 'react';
import {
  ALT_COLLECTOR_X,
  ALT_EXIT_Z,
  HazardState,
  ROAD_TILE,
  getRoadScroll,
} from './timeline';

interface SurabayaWorldProps {
  frame: number;
  hazard: HazardState;
}

/**
 * Sunny Surabaya Dual-Carriageway Corridor (MERR / Ahmad Yani style — v2):
 * - Physical Concrete + Green Garden Center Median at x = 0 (-0.75 .. +0.75) -> prevents contraflow!
 * - Left Carriageway (-0.75 .. -7.0, forward -Z) & Right Carriageway (+0.75 .. +7.0, opposite +Z)
 * - 90-degree Perpendicular Jalur Alternatif Junction at ALT_EXIT_Z = +76.0 (94 units before fallen tree!)
 *   leading West (-X) to a connected North Collector Avenue at x = -34.0!
 * - Left sidewalk & center median open cleanly at z = 70..82 when Alt Road is active.
 * - Animated Falling Blocky Tree at z = -18.0 (snaps & crashes across left carriageway in Scene 2).
 */
export const SurabayaWorld: React.FC<SurabayaWorldProps> = ({ frame, hazard }) => {
  const scroll = getRoadScroll(frame);
  const tileOffset = scroll % ROAD_TILE;

  // Extended tile slots (-7 .. +7 = 300 units, reaches past z = +140 for Sean's distant 90-deg approach!)
  const tileSlots = [-7, -6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];

  const fallAngle = -hazard.treeFallProgress * (Math.PI / 2 - 0.05);
  const altActive = hazard.altRoadOpacity > 0.05;

  return (
    <group>
      {/* Lush Roblox sunny daytime grass ground (covers x = -180..+180, z = -170..+190) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10, -0.06, 10]} receiveShadow>
        <planeGeometry args={[360, 360]} />
        <meshStandardMaterial color="#65a30d" roughness={0.92} />
      </mesh>

      {/* Dual-Carriageway Clean Slate Asphalt Road (width 14.0: x = -7.0 .. +7.0, z = -155 .. +165) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]} receiveShadow>
        <planeGeometry args={[14.0, 320]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* ======== PHYSICAL CENTER CONCRETE + GREEN GARDEN MEDIAN (OPENS AT z = 70..82 FOR 90° JUNCTION) ======== */}
      {altActive ? (
        <>
          {/* Forward Median Segment: z = -155 .. +70 (length 225, center -42.5) */}
          <group position={[0, 0, -42.5]}>
            <mesh position={[0, 0.13, 0]} receiveShadow castShadow>
              <boxGeometry args={[1.5, 0.26, 225]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.27, 0]} receiveShadow>
              <boxGeometry args={[1.06, 0.06, 225]} />
              <meshStandardMaterial color="#65a30d" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.92, 0.016, 0]}>
              <planeGeometry args={[0.14, 225]} />
              <meshStandardMaterial color="#facc15" roughness={0.55} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.92, 0.016, 0]}>
              <planeGeometry args={[0.14, 225]} />
              <meshStandardMaterial color="#facc15" roughness={0.55} />
            </mesh>
          </group>
          {/* Rear Median Segment: z = +82 .. +165 (length 83, center +123.5) */}
          <group position={[0, 0, 123.5]}>
            <mesh position={[0, 0.13, 0]} receiveShadow castShadow>
              <boxGeometry args={[1.5, 0.26, 83]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
            </mesh>
            <mesh position={[0, 0.27, 0]} receiveShadow>
              <boxGeometry args={[1.06, 0.06, 83]} />
              <meshStandardMaterial color="#65a30d" roughness={0.88} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.92, 0.016, 0]}>
              <planeGeometry args={[0.14, 83]} />
              <meshStandardMaterial color="#facc15" roughness={0.55} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.92, 0.016, 0]}>
              <planeGeometry args={[0.14, 83]} />
              <meshStandardMaterial color="#facc15" roughness={0.55} />
            </mesh>
          </group>
        </>
      ) : (
        <group position={[0, 0, 5]}>
          <mesh position={[0, 0.13, 0]} receiveShadow castShadow>
            <boxGeometry args={[1.5, 0.26, 320]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.27, 0]} receiveShadow>
            <boxGeometry args={[1.06, 0.06, 320]} />
            <meshStandardMaterial color="#65a30d" roughness={0.88} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.92, 0.016, 0]}>
            <planeGeometry args={[0.14, 320]} />
            <meshStandardMaterial color="#facc15" roughness={0.55} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.92, 0.016, 0]}>
            <planeGeometry args={[0.14, 320]} />
            <meshStandardMaterial color="#facc15" roughness={0.55} />
          </mesh>
        </group>
      )}

      {/* Outer Concrete Sidewalks — Left sidewalk opens cleanly at z = 70..82 when Alt Road is active! */}
      {altActive ? (
        <>
          {/* Forward segment of left sidewalk (z = -155 .. +70 -> length 225, center -42.5) */}
          <mesh position={[-8.1, 0.09, -42.5]} receiveShadow>
            <boxGeometry args={[2.2, 0.18, 225]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
          {/* Rear segment of left sidewalk (z = +82 .. +165 -> length 83, center +123.5) */}
          <mesh position={[-8.1, 0.09, 123.5]} receiveShadow>
            <boxGeometry args={[2.2, 0.18, 83]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
          </mesh>
        </>
      ) : (
        <mesh position={[-8.1, 0.09, 5]} receiveShadow>
          <boxGeometry args={[2.2, 0.18, 320]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
        </mesh>
      )}
      <mesh position={[8.1, 0.09, 5]} receiveShadow>
        <boxGeometry args={[2.2, 0.18, 320]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Periodic Scrolling Scenery (Strictly periodic on ROAD_TILE = 20) */}
      {tileSlots.map((slot) => {
        const z = slot * ROAD_TILE + tileOffset;
        // Clear left sidewalk, streetlights, trees & buildings cleanly around 90-deg junction (z = 60..92)
        const nearAltExit = altActive && z > 60 && z < 92;

        return (
          <group key={slot} position={[0, 0, z]}>
            {/* Sub-lane dashed white divider lines in middle of each carriageway (x = ±3.88) */}
            {[-7.5, -2.5, 2.5, 7.5].map((dz, i) => (
              <React.Fragment key={i}>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.88, 0.016, dz]}>
                  <planeGeometry args={[0.15, 2.3]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                </mesh>
                <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.88, 0.016, dz]}>
                  <planeGeometry args={[0.15, 2.3]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                </mesh>
              </React.Fragment>
            ))}

            {/* Trimmed Blocky Median Bushes along center garden divider (skip inside z = 69..83) */}
            {[-5, 5].map((bz, bi) => {
              const worldBz = z + bz;
              if (altActive && worldBz > 68.5 && worldBz < 83.5) return null;
              return (
                <mesh key={bi} position={[0, 0.52, bz]} castShadow>
                  <boxGeometry args={[0.82, 0.48, 1.5]} />
                  <meshStandardMaterial color="#16a34a" roughness={0.78} />
                </mesh>
              );
            })}

            {/* Right Streetlight */}
            <group position={[7.7, 0, 0]}>
              <mesh position={[0, 3.1, 0]} castShadow>
                <boxGeometry args={[0.2, 6.2, 0.2]} />
                <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.45} />
              </mesh>
              <mesh position={[-1.0, 6.1, 0]}>
                <boxGeometry args={[2.1, 0.15, 0.15]} />
                <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.45} />
              </mesh>
              <mesh position={[-1.8, 6.0, 0]}>
                <boxGeometry args={[0.58, 0.13, 0.3]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.3} />
              </mesh>
            </group>

            {/* Left Streetlight */}
            {!nearAltExit && (
              <group position={[-7.7, 0, -10]}>
                <mesh position={[0, 3.1, 0]} castShadow>
                  <boxGeometry args={[0.2, 6.2, 0.2]} />
                  <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.45} />
                </mesh>
                <mesh position={[1.0, 6.1, 0]}>
                  <boxGeometry args={[2.1, 0.15, 0.15]} />
                  <meshStandardMaterial color="#64748b" metalness={0.4} roughness={0.45} />
                </mesh>
                <mesh position={[1.8, 6.0, 0]}>
                  <boxGeometry args={[0.58, 0.13, 0.3]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* Blocky Tropical Trees (x = ±11.8) */}
            <group position={[11.8, 0, -5]}>
              <mesh position={[0, 1.3, 0]} castShadow>
                <boxGeometry args={[0.6, 2.6, 0.6]} />
                <meshStandardMaterial color="#854d0e" roughness={0.85} />
              </mesh>
              <mesh position={[0, 3.1, 0]} castShadow>
                <boxGeometry args={[2.5, 1.6, 2.5]} />
                <meshStandardMaterial color="#16a34a" roughness={0.72} />
              </mesh>
              <mesh position={[0, 4.2, 0]} castShadow>
                <boxGeometry args={[1.6, 1.05, 1.6]} />
                <meshStandardMaterial color="#22c55e" roughness={0.72} />
              </mesh>
            </group>

            {!nearAltExit && (
              <group position={[-11.8, 0, 4]}>
                <mesh position={[0, 1.3, 0]} castShadow>
                  <boxGeometry args={[0.6, 2.6, 0.6]} />
                  <meshStandardMaterial color="#854d0e" roughness={0.85} />
                </mesh>
                <mesh position={[0, 3.1, 0]} castShadow>
                  <boxGeometry args={[2.4, 1.6, 2.4]} />
                  <meshStandardMaterial color="#16a34a" roughness={0.72} />
                </mesh>
                <mesh position={[0, 4.15, 0]} castShadow>
                  <boxGeometry args={[1.5, 1.0, 1.5]} />
                  <meshStandardMaterial color="#4ade80" roughness={0.72} />
                </mesh>
              </group>
            )}

            {/* Cheerful Pastel-Modern Surabaya Roblox Buildings */}
            <group position={[19.5, 0, 2]}>
              <mesh position={[0, 5.4, 0]} castShadow>
                <boxGeometry args={[7.6, 10.8, 8.4]} />
                <meshStandardMaterial color="#f5efe6" roughness={0.75} />
              </mesh>
              <mesh position={[0, 11.0, 0]}>
                <boxGeometry args={[8.0, 0.6, 8.8]} />
                <meshStandardMaterial color="#ea580c" roughness={0.65} />
              </mesh>
              {[2.4, 4.8, 7.2, 9.2].map((wy, wi) => (
                <mesh key={wi} position={[-3.84, wy, 0]}>
                  <boxGeometry args={[0.08, 0.95, 5.8]} />
                  <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.25} />
                </mesh>
              ))}
            </group>

            {!nearAltExit && (
              <group position={[-19.8, 0, -4]}>
                <mesh position={[0, 4.6, 0]} castShadow>
                  <boxGeometry args={[7.2, 9.2, 8.0]} />
                  <meshStandardMaterial color="#e0f2fe" roughness={0.75} />
                </mesh>
                <mesh position={[0, 9.4, 0]}>
                  <boxGeometry args={[7.6, 0.55, 8.4]} />
                  <meshStandardMaterial color="#0284c7" roughness={0.6} />
                </mesh>
                {[2.2, 4.6, 7.0].map((wy, wi) => (
                  <mesh key={wi} position={[3.64, wy, 0]}>
                    <boxGeometry args={[0.08, 0.9, 5.4]} />
                    <meshStandardMaterial color="#0ea5e9" roughness={0.25} metalness={0.2} />
                  </mesh>
                ))}
              </group>
            )}

            {/* Fluffy White Blocky Roblox Clouds */}
            <group position={[-16, 28, -6]}>
              <mesh>
                <boxGeometry args={[8.5, 1.8, 4.2]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
              <mesh position={[1.5, 1.1, 0]}>
                <boxGeometry args={[4.8, 1.4, 3.4]} />
                <meshStandardMaterial color="#f8fafc" roughness={0.9} />
              </mesh>
            </group>
            <group position={[18, 30, 5]}>
              <mesh>
                <boxGeometry args={[7.5, 1.6, 4.0]} />
                <meshStandardMaterial color="#ffffff" roughness={0.9} />
              </mesh>
            </group>
          </group>
        );
      })}

      {/* ======== 90-DEGREE PERPENDICULAR JALUR ALTERNATIF (AT z = +76.0) + NORTH COLLECTOR (x = -34.0) ======== */}
      {hazard.altRoadOpacity > 0.01 && (
        <>
          {/* Westbound 90-deg Connector Street: spans cleanly from x = -6.8 to x = -30.2 (meets Collector edge without z-fighting!) */}
          <group position={[-6.8, 0, ALT_EXIT_Z]} rotation={[0, Math.PI / 2, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, -11.7]} receiveShadow>
              <planeGeometry args={[8.0, 23.4]} />
              <meshStandardMaterial
                color="#334155"
                transparent
                opacity={hazard.altRoadOpacity}
                roughness={0.85}
              />
            </mesh>

            {/* Sidewalks along North & South edges of the 90-deg street */}
            {[-4.55, 4.55].map((edgeX, ci) => (
              <mesh key={ci} position={[edgeX, 0.09, -13.2]}>
                <boxGeometry args={[1.1, 0.18, 22.8]} />
                <meshStandardMaterial
                  color="#cbd5e1"
                  transparent
                  opacity={hazard.altRoadOpacity}
                  roughness={0.8}
                />
              </mesh>
            ))}

            {/* Dashed white center line along Westbound 90-deg street */}
            {[-3.5, -9.5, -15.5, -21.5].map((dz, di) => (
              <mesh key={di} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, dz]}>
                <planeGeometry args={[0.16, 2.4]} />
                <meshBasicMaterial
                  color="#f8fafc"
                  transparent
                  opacity={hazard.altRoadOpacity * 0.9}
                />
              </mesh>
            ))}

            {/* Luminous Emerald Guiding Chevrons pointing West */}
            {[-2.5, -8.5, -14.5, -20.5].map((cz, i) => {
              const pulse = 0.6 + 0.4 * Math.sin(frame * 0.18 - i * 1.0);
              return (
                <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, cz]}>
                  <planeGeometry args={[2.6, 0.95]} />
                  <meshBasicMaterial
                    color="#22c55e"
                    transparent
                    opacity={hazard.altRoadOpacity * pulse * 0.92}
                    depthWrite={false}
                  />
                </mesh>
              );
            })}

            {/* Green Indonesian Highway Gantry Sign spanning across the 90-deg Alt Road mouth */}
            <group position={[0, 0, -4.8]} scale={hazard.altRoadOpacity}>
              <mesh position={[-4.2, 2.8, 0]} castShadow>
                <boxGeometry args={[0.28, 5.6, 0.28]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} />
              </mesh>
              <mesh position={[4.2, 2.8, 0]} castShadow>
                <boxGeometry args={[0.28, 5.6, 0.28]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} />
              </mesh>
              <mesh position={[0, 5.3, 0]}>
                <boxGeometry args={[8.7, 0.26, 0.26]} />
                <meshStandardMaterial color="#64748b" metalness={0.5} />
              </mesh>
              <mesh position={[0, 5.05, 0.16]}>
                <boxGeometry args={[5.6, 1.2, 0.14]} />
                <meshStandardMaterial color="#15803d" roughness={0.4} />
              </mesh>
              <mesh position={[-1.6, 5.05, 0.25]}>
                <boxGeometry args={[1.1, 0.28, 0.04]} />
                <meshBasicMaterial color="#ffffff" />
              </mesh>
              <mesh position={[0.9, 5.05, 0.25]}>
                <boxGeometry args={[2.6, 0.28, 0.04]} />
                <meshBasicMaterial color="#dcfce7" />
              </mesh>
            </group>
          </group>

          {/* Connected North Collector Avenue at x = -34.0 (runs parallel North -Z from z = +82 to z = -80!) */}
          <group position={[ALT_COLLECTOR_X, 0, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 1.0]} receiveShadow>
              <planeGeometry args={[7.6, 162.0]} />
              <meshStandardMaterial
                color="#334155"
                transparent
                opacity={hazard.altRoadOpacity}
                roughness={0.85}
              />
            </mesh>
            {/* Outer West Sidewalk of North Collector */}
            <mesh position={[-4.5, 0.09, 1.0]} receiveShadow>
              <boxGeometry args={[1.4, 0.18, 162.0]} />
              <meshStandardMaterial
                color="#cbd5e1"
                transparent
                opacity={hazard.altRoadOpacity}
                roughness={0.8}
              />
            </mesh>
            {/* Inner East Sidewalk of North Collector (split cleanly at z = 72..80 for 90-deg junction!) */}
            <mesh position={[4.5, 0.09, -4.0]} receiveShadow>
              <boxGeometry args={[1.4, 0.18, 152.0]} />
              <meshStandardMaterial
                color="#cbd5e1"
                transparent
                opacity={hazard.altRoadOpacity}
                roughness={0.8}
              />
            </mesh>
            {/* Dashed white center line heading North */}
            {[68, 62, 56, 50, 44, 38, 32, 26, 20].map((cz, idx) => (
              <mesh key={idx} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.028, cz]}>
                <planeGeometry args={[0.16, 2.4]} />
                <meshBasicMaterial
                  color="#f8fafc"
                  transparent
                  opacity={hazard.altRoadOpacity * 0.9}
                />
              </mesh>
            ))}
            {/* Emerald Guiding Chevrons heading North */}
            {[66, 58, 50, 42].map((cz, i) => {
              const pulse = 0.6 + 0.4 * Math.sin(frame * 0.18 - i * 0.9);
              return (
                <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, cz]}>
                  <planeGeometry args={[2.5, 0.95]} />
                  <meshBasicMaterial
                    color="#22c55e"
                    transparent
                    opacity={hazard.altRoadOpacity * pulse * 0.92}
                    depthWrite={false}
                  />
                </mesh>
              );
            })}
            {/* Roadside trees along West side of North Collector for lush depth */}
            {[70, 56, 42, 28].map((tz, ti) => (
              <group key={ti} position={[-8.2, 0, tz]} scale={hazard.altRoadOpacity}>
                <mesh position={[0, 1.3, 0]} castShadow>
                  <boxGeometry args={[0.6, 2.6, 0.6]} />
                  <meshStandardMaterial color="#854d0e" roughness={0.85} />
                </mesh>
                <mesh position={[0, 3.1, 0]} castShadow>
                  <boxGeometry args={[2.4, 1.6, 2.4]} />
                  <meshStandardMaterial color="#16a34a" roughness={0.72} />
                </mesh>
                <mesh position={[0, 4.15, 0]} castShadow>
                  <boxGeometry args={[1.5, 1.0, 1.5]} />
                  <meshStandardMaterial color="#4ade80" roughness={0.72} />
                </mesh>
              </group>
            ))}
          </group>
        </>
      )}

      {/* ===================== SURABAYA DAYTIME HORIZON SKYLINE ===================== */}
      <group position={[0, 0, -118]}>
        <mesh position={[-8, 13, 0]}>
          <cylinderGeometry args={[0.55, 2.3, 26, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.5} />
        </mesh>
        <mesh position={[-8, 26.5, 0]}>
          <sphereGeometry args={[0.75, 10, 10]} />
          <meshStandardMaterial color="#facc15" roughness={0.3} />
        </mesh>
        {[-24, 24].map((px, idx) => (
          <group key={idx} position={[px, 0, -10]}>
            <mesh position={[-2.2, 14, 0]}>
              <boxGeometry args={[1.1, 28, 1.1]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </mesh>
            <mesh position={[2.2, 14, 0]}>
              <boxGeometry args={[1.1, 28, 1.1]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
            </mesh>
            <mesh position={[0, 20, 0]}>
              <boxGeometry args={[5.6, 1.1, 1.1]} />
              <meshStandardMaterial color="#ef4444" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ======== ANIMATED FALLING TREE (ZERO CONES! BLOCKS ENTIRE LEFT CARRIAGEWAY TO MEDIAN) ======== */}
      {hazard.propsScale > 0.01 && (
        <group
          position={[0, 0, hazard.propsZ]}
          scale={[hazard.propsScale, hazard.propsScale, hazard.propsScale]}
        >
          {/* Broken Tree Stump anchored on left sidewalk edge (x = -7.5) */}
          <mesh position={[-7.5, 0.48, 0]} castShadow>
            <boxGeometry args={[0.92, 0.96, 0.92]} />
            <meshStandardMaterial color="#78350f" roughness={0.9} />
          </mesh>
          {/* Bright splintered wood fracture top */}
          <mesh position={[-7.5, 0.98, 0]}>
            <boxGeometry args={[0.76, 0.07, 0.76]} />
            <meshStandardMaterial color="#fde68a" roughness={0.85} />
          </mesh>

          {/* Hinged Upper Trunk + Sprawling Blocky Canopy that SNAPS & FALLS right across x = -7.5 .. -0.9! */}
          <group position={[-7.4, 0.95, 0]} rotation={[0, 0.08, fallAngle]}>
            <mesh position={[0, 2.9, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.88, 5.8, 0.92]} />
              <meshStandardMaterial color="#78350f" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <boxGeometry args={[0.72, 0.08, 0.72]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.85} />
            </mesh>
            <mesh position={[0.45, 3.4, -0.35]} rotation={[0.35, 0, -0.6]} castShadow>
              <boxGeometry args={[0.36, 1.6, 0.36]} />
              <meshStandardMaterial color="#78350f" roughness={0.9} />
            </mesh>

            {/* Lush Blocky Roblox Foliage Canopy at top of tree */}
            <group position={[0, 5.6, -0.15]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[2.4, 2.2, 2.6]} />
                <meshStandardMaterial color="#15803d" roughness={0.78} />
              </mesh>
              <mesh position={[0.55, -0.5, 0.5]} castShadow>
                <boxGeometry args={[1.7, 1.5, 1.7]} />
                <meshStandardMaterial color="#22c55e" roughness={0.75} />
              </mesh>
              <mesh position={[-0.45, 0.65, -0.6]} castShadow>
                <boxGeometry args={[1.5, 1.3, 1.5]} />
                <meshStandardMaterial color="#16a34a" roughness={0.78} />
              </mesh>
            </group>
          </group>

          {/* Scattered Loose Leaf Blocks & Wood Splinters on Asphalt after impact! */}
          {hazard.treeFallProgress > 0.88 && (
            <group>
              {[
                [-5.6, 0.16, 0.95, '#22c55e', 0.38],
                [-4.1, 0.14, 1.25, '#16a34a', 0.32],
                [-2.4, 0.18, 1.1, '#4ade80', 0.42],
                [-6.2, 0.12, -0.9, '#92400e', 0.28],
                [-3.2, 0.14, -1.15, '#15803d', 0.35],
              ].map(([lx, ly, lz, col, sz], idx) => (
                <mesh
                  key={idx}
                  position={[lx as number, ly as number, lz as number]}
                  rotation={[0.2 * idx, 0.5 * idx, 0.15 * idx]}
                >
                  <boxGeometry args={[sz as number, (sz as number) * 0.7, sz as number]} />
                  <meshStandardMaterial color={col as string} roughness={0.8} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      )}

      {/* ======== SCENE 6A: MACET (SW2 KUNING) — BLOCKY CAR & SCOOTER QUEUE AHEAD ======== */}
      {hazard.macetOpacity > 0.02 && (
        <group scale={hazard.macetOpacity}>
          {[
            { x: -2.8, z: 49.5, body: '#eab308', isCar: true },
            { x: -5.1, z: 48.2, body: '#64748b', isCar: true },
            { x: -2.9, z: 43.0, body: '#dc2626', isCar: true },
            { x: -5.0, z: 41.8, body: '#0284c7', isCar: true },
            { x: -3.2, z: 36.2, body: '#f8fafc', isCar: true },
          ].map((veh, vi) => (
            <group key={vi} position={[veh.x, 0, veh.z]}>
              {/* Car chassis */}
              <mesh position={[0, 0.58, 0]} castShadow>
                <boxGeometry args={[1.65, 0.72, 3.3]} />
                <meshStandardMaterial color={veh.body} roughness={0.35} />
              </mesh>
              {/* Car cabin */}
              <mesh position={[0, 1.16, 0.12]} castShadow>
                <boxGeometry args={[1.42, 0.56, 1.85]} />
                <meshStandardMaterial color="#e2e8f0" roughness={0.3} />
              </mesh>
              {/* Wheels */}
              {[
                [-0.84, 0.28, -1.0],
                [0.84, 0.28, -1.0],
                [-0.84, 0.28, 1.0],
                [0.84, 0.28, 1.0],
              ].map(([wx, wy, wz], wi) => (
                <mesh key={wi} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.28, 0.28, 0.18, 12]} />
                  <meshStandardMaterial color="#111827" roughness={0.85} />
                </mesh>
              ))}
              {/* Glowing red brake lights facing camera (+Z) */}
              {[-0.56, 0.56].map((bx, bi) => (
                <mesh key={bi} position={[bx, 0.62, 1.66]}>
                  <boxGeometry args={[0.32, 0.16, 0.04]} />
                  <meshStandardMaterial
                    color="#ef4444"
                    emissive="#ff1e2d"
                    emissiveIntensity={3.6}
                    toneMapped={false}
                  />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* ======== SCENE 6B: GENANGAN (SW3 BIRU) — WATER PUDDLE + TIRE SPLASH RIPPLES ======== */}
      {hazard.genanganOpacity > 0.02 && (
        <group position={[-3.7, 0.028, 52.8]}>
          {/* Main flooded water slab spanning left carriageway */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[5.8, 11.5]} />
            <meshStandardMaterial
              color="#0284c7"
              transparent
              opacity={hazard.genanganOpacity * 0.72}
              roughness={0.12}
              metalness={0.35}
            />
          </mesh>
          {/* Bright inner reflective puddle patch */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.008, 0.8]}>
            <planeGeometry args={[4.4, 8.2]} />
            <meshBasicMaterial
              color="#38bdf8"
              transparent
              opacity={hazard.genanganOpacity * 0.42}
              depthWrite={false}
            />
          </mesh>
          {/* Animated water splash rings around rider tires */}
          {[0, 1, 2].map((ri) => {
            const p = ((frame * 0.07 + ri * 0.33) % 1);
            const r = 0.45 + p * 1.9;
            return (
              <mesh key={ri} rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.016, 2.2]}>
                <ringGeometry args={[r, r + 0.12, 24]} />
                <meshBasicMaterial
                  color="#bae6fd"
                  transparent
                  opacity={hazard.genanganOpacity * (1 - p) * 0.8}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}

      {/* ======== SCENE 6C: HUJAN OTOMATIS (LM393) — FALLING 3D RAINDROP STREAKS ======== */}
      {hazard.rainOpacity > 0.02 && (
        <group>
          {/* Wet reflective sheen on asphalt */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.2, 0.02, 54.0]}>
            <planeGeometry args={[7.2, 22.0]} />
            <meshStandardMaterial
              color="#1e3a5f"
              transparent
              opacity={hazard.rainOpacity * 0.35}
              roughness={0.18}
              metalness={0.4}
            />
          </mesh>
          {/* Sleek angled rain streaks (no stiff thick vertical sticks) */}
          {Array.from({ length: 72 }).map((_, idx) => {
            const rx = -6.2 + ((idx * 37) % 85) * 0.1;
            const rz = 49.0 + ((idx * 53) % 105) * 0.1;
            const speed = 0.44 + (idx % 4) * 0.06;
            const ry = 6.5 - ((frame * speed + idx * 0.41) % 6.5);
            return (
              <mesh key={idx} position={[rx, ry, rz]} rotation={[0.08, 0, 0.06]}>
                <boxGeometry args={[0.018, 0.65, 0.018]} />
                <meshBasicMaterial
                  color="#e0f2fe"
                  transparent
                  opacity={hazard.rainOpacity * 0.65}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
