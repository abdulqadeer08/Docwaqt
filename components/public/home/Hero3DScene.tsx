"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sphere, RoundedBox, Torus } from "@react-three/drei";
import * as THREE from "three";

// ─── Floating Capsule Shape ──────────────────────────────────────────────────
function FloatingCapsule() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.3) * 0.15;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={1.5} floatingRange={[-0.2, 0.2]}>
      <mesh ref={meshRef} position={[-1.8, 0.5, 0]} scale={0.7}>
        <capsuleGeometry args={[0.35, 0.8, 8, 16]} />
        <MeshDistortMaterial
          color="#0F5C34"
          roughness={0.2}
          metalness={0.1}
          distort={0.15}
          speed={2}
          transparent
          opacity={0.85}
        />
      </mesh>
    </Float>
  );
}

// ─── Glowing Heart Shape ─────────────────────────────────────────────────────
function FloatingHeart() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.08;
      meshRef.current.scale.setScalar(scale);
    }
  });

  const heartShape = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0, y = 0;
    shape.moveTo(x, y + 0.35);
    shape.bezierCurveTo(x, y + 0.55, x - 0.15, y + 0.7, x - 0.35, y + 0.7);
    shape.bezierCurveTo(x - 0.7, y + 0.7, x - 0.7, y + 0.35, x - 0.7, y + 0.35);
    shape.bezierCurveTo(x - 0.7, y + 0.1, x - 0.5, y - 0.2, x, y - 0.5);
    shape.bezierCurveTo(x + 0.5, y - 0.2, x + 0.7, y + 0.1, x + 0.7, y + 0.35);
    shape.bezierCurveTo(x + 0.7, y + 0.35, x + 0.7, y + 0.7, x + 0.35, y + 0.7);
    shape.bezierCurveTo(x + 0.15, y + 0.7, x, y + 0.55, x, y + 0.35);
    return shape;
  }, []);

  return (
    <Float speed={1.5} rotationIntensity={0.3} floatIntensity={2}>
      <mesh ref={meshRef} position={[1.5, -0.8, -0.5]} rotation={[0, 0, Math.PI]} scale={0.5}>
        <extrudeGeometry args={[heartShape, { depth: 0.15, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 3 }]} />
        <meshStandardMaterial color="#EF4444" roughness={0.3} metalness={0.2} transparent opacity={0.7} />
      </mesh>
    </Float>
  );
}

// ─── Calendar Card Shape ─────────────────────────────────────────────────────
function FloatingCalendar() {
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.5} floatIntensity={1}>
      <group ref={groupRef} position={[0.3, 1.2, 0.5]} rotation={[0.1, -0.3, 0.05]}>
        {/* Card body */}
        <RoundedBox args={[1.2, 1.5, 0.08]} radius={0.08} smoothness={4}>
          <meshStandardMaterial color="#ffffff" roughness={0.1} metalness={0.05} transparent opacity={0.9} />
        </RoundedBox>
        {/* Header stripe */}
        <mesh position={[0, 0.5, 0.045]}>
          <boxGeometry args={[1.15, 0.35, 0.01]} />
          <meshStandardMaterial color="#0D9488" roughness={0.3} />
        </mesh>
        {/* Dot grid (schedule slots) */}
        {[[-0.3, 0.05], [0, 0.05], [0.3, 0.05], [-0.3, -0.25], [0, -0.25], [0.3, -0.25]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.045]}>
            <circleGeometry args={[0.08, 16]} />
            <meshStandardMaterial color={i < 3 ? "#0F5C34" : "#E2E8F0"} roughness={0.5} />
          </mesh>
        ))}
      </group>
    </Float>
  );
}

// ─── Stethoscope Ring ────────────────────────────────────────────────────────
function FloatingRing() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x = state.clock.elapsedTime * 0.3;
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <Torus ref={meshRef} args={[0.5, 0.08, 16, 32]} position={[-1, -1, 0.5]} scale={0.8}>
        <MeshDistortMaterial
          color="#F59E0B"
          roughness={0.2}
          metalness={0.4}
          distort={0.1}
          speed={3}
          transparent
          opacity={0.8}
        />
      </Torus>
    </Float>
  );
}

// ─── Ambient Particles ───────────────────────────────────────────────────────
function Particles() {
  const points = useRef<THREE.Points>(null!);

  const particlePositions = useMemo(() => {
    const positions = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }
    return positions;
  }, []);

  useFrame((state) => {
    if (points.current) {
      points.current.rotation.y = state.clock.elapsedTime * 0.02;
      points.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.05) * 0.1;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[particlePositions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.03} color="#ffffff" transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

// ─── Mouse Parallax Camera ───────────────────────────────────────────────────
function MouseParallax() {
  const { camera } = useThree();
  const target = useRef({ x: 0, y: 0 });

  useFrame((state) => {
    // Lerp towards mouse position for smooth parallax
    target.current.x += (state.pointer.x * 0.3 - target.current.x) * 0.05;
    target.current.y += (state.pointer.y * 0.2 - target.current.y) * 0.05;
    camera.position.x = target.current.x;
    camera.position.y = target.current.y;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

// ─── Glow Sphere ─────────────────────────────────────────────────────────────
function GlowSphere() {
  return (
    <Sphere args={[0.4, 16, 16]} position={[2, 0.8, -1]}>
      <MeshDistortMaterial
        color="#0D9488"
        roughness={0.1}
        metalness={0.3}
        distort={0.3}
        speed={1.5}
        transparent
        opacity={0.4}
      />
    </Sphere>
  );
}

// ─── Main Scene ──────────────────────────────────────────────────────────────
function Scene() {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={0.8} color="#ffffff" />
      <directionalLight position={[-3, 2, 4]} intensity={0.3} color="#0D9488" />

      <MouseParallax />
      <FloatingCapsule />
      <FloatingHeart />
      <FloatingCalendar />
      <FloatingRing />
      <GlowSphere />
      <Particles />
    </>
  );
}

// ─── Exported Canvas ─────────────────────────────────────────────────────────
export default function Hero3DScene() {
  return (
    <div className="w-full h-full" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ background: "transparent" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
