"use client";

import * as React from "react";
import { Canvas } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial, OrbitControls } from "@react-three/drei";

function Orb() {
  return (
    <Float speed={1.25} rotationIntensity={0.8} floatIntensity={1.2}>
      <mesh>
        <torusKnotGeometry args={[1.15, 0.35, 220, 32]} />
        <MeshTransmissionMaterial
          thickness={0.7}
          roughness={0.1}
          transmission={1}
          ior={1.35}
          chromaticAberration={0.08}
          anisotropicBlur={0.1}
          distortion={0.35}
          distortionScale={0.25}
          temporalDistortion={0.1}
          color="#8b5cf6"
        />
      </mesh>
    </Float>
  );
}

export function HeroOrb() {
  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-[calc(var(--radius)+0.25rem)] border border-border/60 bg-gradient-to-b from-white/5 via-white/[0.02] to-transparent">
      <Canvas camera={{ position: [0, 0, 4.8], fov: 44 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 5, 5]} intensity={1.2} />
        <Orb />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.8} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(139,92,246,0.35),transparent_55%),radial-gradient(circle_at_70%_20%,rgba(34,211,238,0.25),transparent_45%)]" />
    </div>
  );
}

