import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

export type KineticStageMode = 'monolith' | 'tri-axis' | 'aperture';

interface MonolithHeroCanvasProps {
  mode: KineticStageMode;
  isLight: boolean;
  active: boolean;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pulseSignal: number;
  onReady?: () => void;
  onContextLost?: () => void;
}

function createMachinedMetalMap(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#7c8490';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 104 + Math.floor(Math.sin(y * 0.38) * 16 + ((y * 19) % 24));
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 1.4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

const PARTICLE_COUNT = 120;

function AmbientCobaltDust({
  isLight,
  reducedMotion,
  scrollProgressRef,
}: {
  isLight: boolean;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    let seed = 7331;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const u = rand();
      pos[i * 3] = -1.2 + u * 6.0 + (rand() - 0.5) * 1.4;
      pos[i * 3 + 1] = -2.0 + u * 4.2 + (rand() - 0.5) * 1.3;
      pos[i * 3 + 2] = (rand() - 0.5) * 2.4 - 0.4;
    }
    geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return geom;
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state, delta) => {
    if (!pointsRef.current) return;
    if (!reducedMotion) {
      pointsRef.current.rotation.z += Math.min(delta, 0.04) * 0.028;
      pointsRef.current.position.y =
        Math.sin(state.clock.elapsedTime * 0.35) * 0.08 - scrollProgressRef.current * 0.65;
    }
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={isLight ? 0.032 : 0.038}
        color={isLight ? '#1a5ac4' : '#63c7ff'}
        transparent
        opacity={isLight ? 0.42 : 0.58}
        depthWrite={false}
        blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

function TriAxisSculpture({
  mode,
  isLight,
  reducedMotion,
  scrollProgressRef,
  pulseSignal,
  onReady,
}: {
  mode: KineticStageMode;
  isLight: boolean;
  reducedMotion: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pulseSignal: number;
  onReady?: () => void;
}) {
  const { viewport } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Group | null)[]>([]);
  const ringOuterRef = useRef<THREE.Mesh>(null);
  const ringInnerRef = useRef<THREE.Mesh>(null);
  const coreBeamRef = useRef<THREE.Mesh>(null);
  const readyRef = useRef(false);
  const pulseRef = useRef(0);

  const brushed = useMemo(() => createMachinedMetalMap(), []);
  useEffect(() => () => brushed.dispose(), [brushed]);

  useEffect(() => {
    if (pulseSignal > 0 && !reducedMotion) {
      pulseRef.current = 1.0;
    }
  }, [pulseSignal, reducedMotion]);

  const isCompact = viewport.width < 5.6;

  useFrame((state, delta) => {
    if (!readyRef.current) {
      readyRef.current = true;
      onReady?.();
    }

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollP = scrollProgressRef.current;

    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - dt * 1.15);
    }
    const pulseKick = Math.sin(pulseRef.current * Math.PI);

    // Three precision machined architectural monoliths (Technology, Consulting, Media)
    slabRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      const offset = idx - 1; // -1, 0, +1
      const scrollSpread = scrollP * 0.72;

      let tx = offset * (0.48 + scrollSpread * 0.4);
      let ty = offset * (0.34 + scrollSpread * 0.25);
      let tz = offset * -0.28;
      let rx = 0.24;
      let ry = -0.34;
      let rz = -0.44;

      if (mode === 'tri-axis') {
        tx = offset * (0.98 + scrollSpread * 0.35);
        ty = offset * 0.14;
        tz = Math.abs(offset) * -0.18;
        rx = 0.12;
        ry = -0.18 + offset * 0.16;
        rz = -0.12;
      } else if (mode === 'aperture') {
        const a = (idx / 3) * Math.PI * 2 + (reducedMotion ? 0 : t * 0.22);
        tx = Math.cos(a) * 0.82;
        ty = Math.sin(a) * 0.62;
        tz = Math.sin(a * 2) * 0.24;
        rx = 0.45;
        ry = 0.2;
        rz = a + Math.PI * 0.25;
      }

      const breath = reducedMotion ? 0 : Math.sin(t * 0.55 + idx * 1.2) * 0.045;
      grp.position.x = THREE.MathUtils.lerp(grp.position.x, tx + pulseKick * offset * 0.35, 0.08);
      grp.position.y = THREE.MathUtils.lerp(grp.position.y, ty + breath, 0.08);
      grp.position.z = THREE.MathUtils.lerp(grp.position.z, tz, 0.08);
      grp.rotation.x = THREE.MathUtils.lerp(grp.rotation.x, rx, 0.08);
      grp.rotation.y = THREE.MathUtils.lerp(grp.rotation.y, ry + pulseKick * 0.55, 0.08);
      grp.rotation.z = THREE.MathUtils.lerp(grp.rotation.z, rz, 0.08);
    });

    if (ringOuterRef.current) {
      const targetScale = mode === 'aperture' ? 1.18 : mode === 'tri-axis' ? 0.92 : 1.04;
      ringOuterRef.current.scale.setScalar(
        THREE.MathUtils.lerp(ringOuterRef.current.scale.x, targetScale + pulseKick * 0.1, 0.08)
      );
      if (!reducedMotion) {
        ringOuterRef.current.rotation.z = t * 0.11;
        ringOuterRef.current.rotation.x = 0.48 + Math.sin(t * 0.25) * 0.06;
      }
    }

    if (ringInnerRef.current) {
      const targetScale = mode === 'aperture' ? 1.08 : 0.86;
      ringInnerRef.current.scale.setScalar(
        THREE.MathUtils.lerp(ringInnerRef.current.scale.x, targetScale, 0.08)
      );
      if (!reducedMotion) {
        ringInnerRef.current.rotation.z = -t * 0.16;
        ringInnerRef.current.rotation.y = 0.35 + Math.cos(t * 0.28) * 0.08;
      }
    }

    if (coreBeamRef.current) {
      const mat = coreBeamRef.current.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = THREE.MathUtils.lerp(
        mat.emissiveIntensity,
        (isLight ? 0.9 : 1.45) + pulseKick * 1.4,
        0.1
      );
    }

    if (rootRef.current) {
      const baseX = isCompact ? 0.0 : 1.48;
      const baseY = isCompact ? -0.35 : 0.04;
      const px = reducedMotion || isCompact ? 0 : state.pointer.x * 0.28;
      const py = reducedMotion || isCompact ? 0 : state.pointer.y * 0.18;

      rootRef.current.position.x = THREE.MathUtils.lerp(rootRef.current.position.x, baseX + px * 0.45, 0.06);
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        baseY + py * 0.35 - scrollP * 0.45,
        0.06
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, -0.18 + px * 0.35, 0.06);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, 0.08 - py * 0.24, 0.06);
    }
  });

  const slabColor = isLight ? '#2b3c54' : '#26344a';
  const chromeColor = isLight ? '#d8e3f0' : '#e4edf7';

  return (
    <group ref={rootRef} position={[isCompact ? 0 : 1.48, isCompact ? -0.35 : 0.04, 0]} scale={isCompact ? 0.68 : 0.98}>
      {/* Precision Machined Chrome Gyroscopic Horizon Rings */}
      <mesh ref={ringOuterRef} rotation={[0.48, -0.22, 0]}>
        <torusGeometry args={[1.65, 0.022, 20, 96]} />
        <meshPhysicalMaterial
          color={chromeColor}
          metalness={0.96}
          roughness={0.14}
          roughnessMap={brushed}
          clearcoat={0.5}
        />
      </mesh>
      <mesh ref={ringInnerRef} rotation={[-0.36, 0.35, 0]}>
        <torusGeometry args={[1.28, 0.015, 16, 84]} />
        <meshStandardMaterial
          color="#4bb8f2"
          metalness={0.9}
          roughness={0.18}
          emissive="#1e6ee0"
          emissiveIntensity={isLight ? 0.65 : 1.1}
        />
      </mesh>

      {/* Ascending Sapphire-to-Cyan Precision Seam */}
      <mesh ref={coreBeamRef} rotation={[0, 0, -0.44]} position={[0, 0, 0.08]}>
        <boxGeometry args={[0.024, 3.8, 0.024]} />
        <meshStandardMaterial
          color="#9be0ff"
          emissive="#3daeff"
          emissiveIntensity={1.45}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>

      {/* Three Sculptural Division Monoliths */}
      {[0, 1, 2].map((idx) => (
        <group
          key={idx}
          ref={(el) => {
            slabRefs.current[idx] = el;
          }}
        >
          {/* Obsidian Titanium Core Body */}
          <mesh>
            <boxGeometry args={[0.38, 1.95 - Math.abs(idx - 1) * 0.24, 0.24]} />
            <meshPhysicalMaterial
              color={slabColor}
              metalness={0.9}
              roughness={0.22}
              roughnessMap={brushed}
              clearcoat={0.45}
              clearcoatRoughness={0.16}
            />
          </mesh>

          {/* Smoked Sapphire Optical Edge Flange */}
          <mesh position={[0.21, 0, 0.02]}>
            <boxGeometry args={[0.045, 1.88 - Math.abs(idx - 1) * 0.24, 0.28]} />
            <meshPhysicalMaterial
              color={idx === 1 ? '#4bb8f2' : '#2672e6'}
              metalness={0.55}
              roughness={0.1}
              emissive={idx === 1 ? '#298ee8' : '#184fb8'}
              emissiveIntensity={idx === 1 ? 0.95 : 0.55}
              transparent
              opacity={0.9}
            />
          </mesh>

          {/* Brushed Platinum Cap Highlight */}
          <mesh position={[-0.2, 0, -0.02]}>
            <boxGeometry args={[0.024, 1.75 - Math.abs(idx - 1) * 0.22, 0.2]} />
            <meshStandardMaterial color={chromeColor} metalness={0.98} roughness={0.15} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function MonolithHeroCanvas({
  mode,
  isLight,
  active,
  reducedMotion,
  scrollProgressRef,
  pulseSignal,
  onReady,
  onContextLost,
}: MonolithHeroCanvasProps) {
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 5.8], fov: 40, near: 0.1, far: 30 }}
      gl={{
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      }}
      onCreated={({ gl }) => {
        const el = gl.domElement;
        const onLost = (e: Event) => {
          if (!mountedRef.current) return;
          e.preventDefault();
          onContextLost?.();
        };
        el.addEventListener('webglcontextlost', onLost, false);
      }}
    >
      <ambientLight intensity={isLight ? 0.9 : 0.62} />
      <directionalLight position={[4, 5, 6]} intensity={isLight ? 1.9 : 1.85} color="#dcebff" />
      <directionalLight position={[-4, 2, 4]} intensity={isLight ? 0.9 : 0.95} color="#8ac8ff" />
      <pointLight position={[-3, -2, 3]} intensity={1.3} color="#2672e6" />
      <pointLight position={[3, 2, 2]} intensity={1.4} color="#4bb8f2" />

      <Environment resolution={128}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[4, 4, 4]}
          scale={[6, 2, 1]}
          color="#a8d8ff"
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[-5, -3, 2]}
          scale={[5, 4, 1]}
          color="#2672e6"
        />
        <Lightformer
          form="ring"
          intensity={1.6}
          position={[0, 5, -3]}
          scale={5}
          color="#ffffff"
        />
      </Environment>

      <AmbientCobaltDust
        isLight={isLight}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
      />

      <TriAxisSculpture
        mode={mode}
        isLight={isLight}
        reducedMotion={reducedMotion}
        scrollProgressRef={scrollProgressRef}
        pulseSignal={pulseSignal}
        onReady={onReady}
      />
    </Canvas>
  );
}
