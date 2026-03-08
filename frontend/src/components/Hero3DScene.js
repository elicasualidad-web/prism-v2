import { Canvas, useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import { Environment, SoftShadows } from '@react-three/drei';

// Dark palette matching Landing.js
const D = {
  bg: '#0E0C09',
  surface: '#1A1714',
  border: '#2D2926',
};

// Simple rotating torus knot
function TorusKnot() {
  const meshRef = useRef();

  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += delta * 0.1;
      meshRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <mesh ref={meshRef} castShadow receiveShadow>
      <torusKnotGeometry args={[1, 0.3, 128, 32]} />
      <meshStandardMaterial
        color="#6A00FF"
        roughness={0.3}
        metalness={0.6}
        emissive="#2D0050"
        emissiveIntensity={0.2}
      />
    </mesh>
  );
}

// Scene setup
function Scene() {
  return (
    <>
      <SoftShadows />
      <ambientLight intensity={0.2} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        castShadow
        shadow-mapSize={1024}
      />
      <pointLight position={[-5, -5, -5]} intensity={0.5} color="#8B5CF6" />
      <TorusKnot />
      <Environment preset="city" />
    </>
  );
}

export default function Hero3DScene() {
  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: D.surface,
        border: `1px solid ${D.border}`,
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
        height: '400px',
      }}
      data-testid="hero-3d-scene"
    >
      <Canvas
        shadows
        camera={{ position: [0, 0, 4], fov: 45 }}
        style={{ background: D.bg }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
