import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

export type Robot3DEmote =
  | 'idle'
  | 'wave'
  | 'backflip'
  | 'dance'
  | 'spin'
  | 'heart'
  | 'dart'
  | 'tired'
  | 'held'
  | 'charge'
  | 'fire'
  | 'intro';

interface Robot3DModelProps {
  emote: Robot3DEmote;
  isDarkMode: boolean;
  /** Normalized cursor look target in [-1, 1]. */
  lookRef: React.MutableRefObject<{ x: number; y: number }>;
  /** Body flight lean in radians. */
  leanRef: React.MutableRefObject<{ rx: number; rz: number }>;
  /** Extra flight rotation (spin / barrel roll / backflip). */
  trickRef: React.MutableRefObject<{ rx: number; ry: number; rz: number }>;
  /** Thruster boost intensity in [0, 1]. */
  boostRef: React.MutableRefObject<number>;
  /** Energy orb charge intensity [0, 1] and fire progress [0, 1]. */
  orbRef?: React.MutableRefObject<{ charge: number; fire: number }>;
}

const HEART_PIXELS: [number, number][] = [
  [-0.14, 0.06],
  [-0.08, 0.06],
  [-0.17, 0.03],
  [-0.11, 0.03],
  [-0.05, 0.03],
  [-0.14, 0.0],
  [-0.08, 0.0],
  [-0.11, -0.035],
];

const PARTICLE_COUNT = 22;
const ORB_SWIRL_COUNT = 28;

const Robot3DModel: React.FC<Robot3DModelProps> = ({
  emote,
  isDarkMode,
  lookRef,
  leanRef,
  trickRef,
  boostRef,
  orbRef,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftFlameRef = useRef<THREE.Mesh>(null);
  const rightFlameRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const orbGroupRef = useRef<THREE.Group>(null);
  const orbCoreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const orbHaloMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const swirlRef = useRef<THREE.Points>(null);

  const accent = isDarkMode ? '#8B93FF' : '#4338CA';
  const accentGlow = isDarkMode ? '#B4BAFF' : '#6366F1';
  const bodyColor = isDarkMode ? '#5B6478' : '#64748B';
  const darkMetal = isDarkMode ? '#2A3142' : '#334155';

  const particlePositions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr[i * 3] = (i % 2 === 0 ? -0.18 : 0.18) + (Math.random() - 0.5) * 0.06;
      arr[i * 3 + 1] = -0.62 - Math.random() * 0.65;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
    }
    return arr;
  }, []);

  const swirlData = useMemo(() => {
    const positions = new Float32Array(ORB_SWIRL_COUNT * 3);
    const phases = new Float32Array(ORB_SWIRL_COUNT);
    for (let i = 0; i < ORB_SWIRL_COUNT; i++) {
      phases[i] = (i / ORB_SWIRL_COUNT) * Math.PI * 2;
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;
    }
    return { positions, phases };
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);
    const boost = boostRef.current;
    const charge = orbRef?.current.charge ?? 0;
    const fire = orbRef?.current.fire ?? 0;

    // Gentle hover + lean + tricks + dangling hold sway
    if (rootRef.current) {
      const hoverAmp =
        emote === 'held'
          ? 0.02
          : emote === 'tired'
            ? 0.025
            : emote === 'dance'
              ? 0.12
              : emote === 'charge'
                ? 0.04
                : 0.06;
      const hoverSpeed = emote === 'tired' ? 1.3 : emote === 'dance' ? 9.5 : 2.1;
      rootRef.current.position.y = Math.sin(t * hoverSpeed) * hoverAmp;

      const heldSway = emote === 'held' ? Math.sin(t * 9.5) * 0.12 : 0;
      const targetRx = leanRef.current.rx + trickRef.current.rx;
      const targetRy = trickRef.current.ry;
      const targetRz =
        leanRef.current.rz +
        trickRef.current.rz +
        heldSway +
        (emote === 'dance' ? Math.sin(t * 10) * 0.16 : 0);

      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRx, 0.2);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRy, 0.2);
      rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, targetRz, 0.2);
    }

    if (headRef.current) {
      const targetYaw = lookRef.current.x * 0.36;
      const targetPitch = -lookRef.current.y * 0.24 + (emote === 'tired' ? 0.18 : 0);
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, 0.14);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch, 0.14);
    }

    if (eyesRef.current) {
      eyesRef.current.position.x = THREE.MathUtils.lerp(
        eyesRef.current.position.x,
        lookRef.current.x * 0.045,
        0.18
      );
      eyesRef.current.position.y = THREE.MathUtils.lerp(
        eyesRef.current.position.y,
        lookRef.current.y * 0.03,
        0.18
      );
      const isBlinking = emote === 'idle' && t % 4.3 > 4.15;
      const targetScaleY = isBlinking ? 0.12 : emote === 'tired' ? 0.55 : emote === 'held' ? 1.2 : 1;
      eyesRef.current.scale.y = THREE.MathUtils.lerp(eyesRef.current.scale.y, targetScaleY, 0.35);
    }

    // Jointed arms — original symmetrical raised-forward cradle pose while charging/firing energy orb
    if (leftArmRef.current && rightArmRef.current) {
      let lz = 0.18;
      let lx = 0;
      let rz = -0.18;
      let rx = 0;

      if (emote === 'charge') {
        // Arms curved forward in front of chest framing the charging orb
        lx = -1.25;
        rx = -1.25;
        lz = -0.35;
        rz = 0.35;
      } else if (emote === 'fire') {
        // Arms pushed smoothly forward releasing the orb toward viewer
        lx = -1.55;
        rx = -1.55;
        lz = -0.12;
        rz = 0.12;
      } else if (emote === 'wave') {
        rz = -2.45 + Math.sin(t * 14) * 0.42;
        lz = 0.25;
      } else if (emote === 'dance') {
        lz = 0.9 + Math.sin(t * 11) * 0.65;
        rz = -0.9 + Math.sin(t * 11 + Math.PI) * 0.65;
      } else if (emote === 'held') {
        lz = 0.65 + Math.sin(t * 12) * 0.28;
        rz = -0.65 - Math.sin(t * 12 + 0.8) * 0.28;
        lx = -0.25;
        rx = -0.25;
      } else if (emote === 'backflip' || emote === 'intro') {
        lx = -0.4;
        rx = -0.4;
        lz = 0.45;
        rz = -0.45;
      } else if (emote === 'tired') {
        lz = 0.08;
        rz = -0.08;
        lx = 0.25;
        rx = 0.25;
      } else if (boost > 0.25) {
        lx = 0.45 * boost;
        rx = 0.45 * boost;
      } else {
        lz = 0.18 + Math.sin(t * 2) * 0.06;
        rz = -0.18 - Math.sin(t * 2) * 0.06;
      }

      leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, lz, 0.22);
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, lx, 0.22);
      rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, rz, 0.22);
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, rx, 0.22);
    }

    // Energy orb & swirling inward particles (smooth single brightening, zero strobing)
    if (orbGroupRef.current && orbCoreMatRef.current && orbHaloMatRef.current) {
      const visible = charge > 0.01 || fire > 0.01;
      orbGroupRef.current.visible = visible;
      if (visible) {
        const coreScale = 0.08 + charge * 0.34 + fire * 4.2;
        orbGroupRef.current.position.set(0, -0.08, 0.68 + fire * 4.8);
        orbGroupRef.current.scale.setScalar(coreScale);
        orbCoreMatRef.current.opacity = Math.min(1, charge * 0.9 + fire * 0.95);
        orbHaloMatRef.current.opacity = Math.min(0.65, charge * 0.42 + fire * 0.55);
      }
    }

    if (swirlRef.current) {
      swirlRef.current.visible = charge > 0.05 && fire < 0.4;
      if (swirlRef.current.visible) {
        const posAttr = swirlRef.current.geometry.attributes
          .position as THREE.BufferAttribute;
        for (let i = 0; i < ORB_SWIRL_COUNT; i++) {
          const ang = swirlData.phases[i] + t * (2.6 + charge * 3.0);
          const rad = (1.15 - charge * 0.72) * (0.7 + (i % 3) * 0.16);
          posAttr.setXYZ(
            i,
            Math.cos(ang) * rad,
            Math.sin(ang * 1.3) * rad * 0.55 - 0.08,
            Math.sin(ang) * rad * 0.7 + 0.68
          );
        }
        posAttr.needsUpdate = true;
      }
    }

    // Thruster flames + trail
    const flameScale = 0.65 + boost * 1.15 + Math.sin(t * 28) * 0.1;
    if (leftFlameRef.current && rightFlameRef.current) {
      leftFlameRef.current.scale.set(1, flameScale, 1);
      rightFlameRef.current.scale.set(1, flameScale, 1);
    }

    if (particlesRef.current) {
      const posAttr = particlesRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      const speed = 0.9 + boost * 2.2;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        let py = posAttr.getY(i) - dt * speed;
        if (py < -1.15 - boost * 0.45) {
          py = -0.52;
          posAttr.setX(i, (i % 2 === 0 ? -0.18 : 0.18) + (Math.random() - 0.5) * 0.09);
          posAttr.setZ(i, (Math.random() - 0.5) * 0.1);
        }
        posAttr.setY(i, py);
      }
      posAttr.needsUpdate = true;
    }
  });

  const eyeColor = emote === 'heart' ? '#FF5E8A' : accentGlow;

  return (
    <group ref={rootRef}>
      {/* Head */}
      <group ref={headRef} position={[0, 0.32, 0]}>
        <RoundedBox args={[0.92, 0.66, 0.68]} radius={0.12} smoothness={4}>
          <meshStandardMaterial color={bodyColor} metalness={0.55} roughness={0.32} />
        </RoundedBox>

        <RoundedBox
          args={[0.74, 0.42, 0.06]}
          radius={0.07}
          smoothness={3}
          position={[0, 0.0, 0.335]}
        >
          <meshStandardMaterial
            color="#0B0F19"
            metalness={0.25}
            roughness={0.18}
            emissive={accent}
            emissiveIntensity={emote === 'charge' || emote === 'fire' ? 0.52 : 0.2}
          />
        </RoundedBox>

        <group ref={eyesRef} position={[0, 0.0, 0.375]}>
          {emote === 'heart' ? (
            <>
              {HEART_PIXELS.map(([hx, hy], idx) => (
                <React.Fragment key={idx}>
                  <mesh position={[hx - 0.05, hy, 0]}>
                    <boxGeometry args={[0.04, 0.04, 0.015]} />
                    <meshBasicMaterial color="#FF5E8A" />
                  </mesh>
                  <mesh position={[-hx + 0.05, hy, 0]}>
                    <boxGeometry args={[0.04, 0.04, 0.015]} />
                    <meshBasicMaterial color="#FF5E8A" />
                  </mesh>
                </React.Fragment>
              ))}
            </>
          ) : (
            <>
              <mesh position={[-0.15, 0.01, 0]}>
                <boxGeometry args={[0.11, 0.14, 0.02]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh position={[0.15, 0.01, 0]}>
                <boxGeometry args={[0.11, 0.14, 0.02]} />
                <meshBasicMaterial color={eyeColor} />
              </mesh>
              <mesh position={[-0.125, 0.045, 0.012]}>
                <boxGeometry args={[0.032, 0.032, 0.008]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[0.175, 0.045, 0.012]}>
                <boxGeometry args={[0.032, 0.032, 0.008]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
            </>
          )}
        </group>

        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.025, 0.032, 0.22, 12]} />
          <meshStandardMaterial color={darkMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.56, 0]}>
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial
            color={accentGlow}
            emissive={accent}
            emissiveIntensity={emote === 'charge' || emote === 'fire' ? 2.1 : 1.4}
            roughness={0.2}
          />
        </mesh>

        <mesh position={[-0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 16]} />
          <meshStandardMaterial color={darkMetal} metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0.48, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.06, 16]} />
          <meshStandardMaterial color={darkMetal} metalness={0.65} roughness={0.28} />
        </mesh>
      </group>

      {/* Torso */}
      <RoundedBox
        args={[0.72, 0.48, 0.5]}
        radius={0.1}
        smoothness={4}
        position={[0, -0.22, 0]}
      >
        <meshStandardMaterial
          color={isDarkMode ? '#4B5568' : '#526074'}
          metalness={0.58}
          roughness={0.34}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.32, 0.07, 0.04]}
        radius={0.02}
        smoothness={2}
        position={[0, -0.2, 0.25]}
      >
        <meshStandardMaterial
          color={accentGlow}
          emissive={accent}
          emissiveIntensity={emote === 'charge' || emote === 'fire' ? 2.0 : 1.2}
        />
      </RoundedBox>

      {/* Left jointed arm */}
      <group ref={leftArmRef} position={[-0.44, -0.1, 0]}>
        <mesh>
          <sphereGeometry args={[0.085, 14, 14]} />
          <meshStandardMaterial color={darkMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.14, 0.22, 0.14]} radius={0.04} smoothness={2} position={[-0.04, -0.15, 0]}>
          <meshStandardMaterial color={bodyColor} metalness={0.55} roughness={0.34} />
        </RoundedBox>
        <mesh position={[-0.04, -0.28, 0]}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color={darkMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.12, 0.18, 0.12]} radius={0.04} smoothness={2} position={[-0.04, -0.39, 0.03]}>
          <meshStandardMaterial color={accent} metalness={0.4} roughness={0.35} />
        </RoundedBox>
      </group>

      {/* Right jointed arm */}
      <group ref={rightArmRef} position={[0.44, -0.1, 0]}>
        <mesh>
          <sphereGeometry args={[0.085, 14, 14]} />
          <meshStandardMaterial color={darkMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.14, 0.22, 0.14]} radius={0.04} smoothness={2} position={[0.04, -0.15, 0]}>
          <meshStandardMaterial color={bodyColor} metalness={0.55} roughness={0.34} />
        </RoundedBox>
        <mesh position={[0.04, -0.28, 0]}>
          <sphereGeometry args={[0.065, 12, 12]} />
          <meshStandardMaterial color={darkMetal} metalness={0.6} roughness={0.3} />
        </mesh>
        <RoundedBox args={[0.12, 0.18, 0.12]} radius={0.04} smoothness={2} position={[0.04, -0.39, 0.03]}>
          <meshStandardMaterial color={accent} metalness={0.4} roughness={0.35} />
        </RoundedBox>
      </group>

      {/* Charging energy orb + soft outer halo */}
      <group ref={orbGroupRef} visible={false}>
        <mesh>
          <sphereGeometry args={[0.62, 24, 24]} />
          <meshBasicMaterial ref={orbCoreMatRef} color="#FFFFFF" transparent opacity={0.9} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.05, 24, 24]} />
          <meshBasicMaterial ref={orbHaloMatRef} color={accentGlow} transparent opacity={0.45} depthWrite={false} />
        </mesh>
      </group>

      {/* Swirling particles pulled around the charging orb */}
      <points ref={swirlRef} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[swirlData.positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={accentGlow}
          size={0.075}
          transparent
          opacity={0.9}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Dual thrusters */}
      {[-0.18, 0.18].map((tx, idx) => (
        <group key={tx} position={[tx, -0.49, 0]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.11, 0.12, 14]} />
            <meshStandardMaterial color={darkMetal} metalness={0.7} roughness={0.28} />
          </mesh>
          <mesh
            ref={idx === 0 ? leftFlameRef : rightFlameRef}
            position={[0, -0.16, 0]}
            rotation={[Math.PI, 0, 0]}
          >
            <coneGeometry args={[0.075, 0.24, 12]} />
            <meshBasicMaterial color={accentGlow} transparent opacity={0.72} />
          </mesh>
        </group>
      ))}

      {/* Thruster particle trail */}
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={accentGlow}
          size={0.055}
          transparent
          opacity={0.78}
          sizeAttenuation
          depthWrite={false}
        />
      </points>
    </group>
  );
};

export default Robot3DModel;
