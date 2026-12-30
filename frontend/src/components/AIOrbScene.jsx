import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";

function OrbRig({ reducedMotion }) {
  const groupRef = useRef(null);
  const ringOneRef = useRef(null);
  const ringTwoRef = useRef(null);
  const coreRef = useRef(null);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const { pointer } = state;

    if (groupRef.current) {
      const targetX = reducedMotion ? 0 : pointer.y * 0.22;
      const targetY = reducedMotion ? 0 : pointer.x * 0.3;
      groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.06;
      groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.06;
    }

    if (!reducedMotion) {
      if (ringOneRef.current) {
        ringOneRef.current.rotation.z += delta * 0.28;
        ringOneRef.current.rotation.x = Math.PI * 0.36;
      }
      if (ringTwoRef.current) {
        ringTwoRef.current.rotation.y -= delta * 0.22;
        ringTwoRef.current.rotation.z = Math.PI * 0.2;
      }
      if (coreRef.current) {
        coreRef.current.rotation.y += delta * 0.16;
      }
    }
  });

  return (
    <group ref={groupRef}>
      <Float
        speed={reducedMotion ? 0 : 1.8}
        rotationIntensity={reducedMotion ? 0 : 0.2}
        floatIntensity={reducedMotion ? 0 : 0.45}
      >
        {/* Outer translucent AI core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.25, 32]} />
          <MeshDistortMaterial
            color="#102a56"
            emissive="#1e3a8a"
            emissiveIntensity={0.65}
            roughness={0.18}
            metalness={0.82}
            distort={reducedMotion ? 0 : 0.26}
            speed={reducedMotion ? 0 : 1.6}
          />
        </mesh>

        {/* Inner glowing nucleus */}
        <mesh>
          <sphereGeometry args={[0.62, 32, 32]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#22d3ee"
            emissiveIntensity={1.6}
            roughness={0.15}
            metalness={0.1}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Subtle orbiting rings */}
        <mesh ref={ringOneRef} rotation={[Math.PI * 0.36, 0.2, 0]}>
          <torusGeometry args={[1.85, 0.028, 16, 96]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} />
        </mesh>

        <mesh ref={ringTwoRef} rotation={[0.5, 0.4, Math.PI * 0.2]}>
          <torusGeometry args={[2.2, 0.02, 16, 96]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.5} />
        </mesh>
      </Float>

      <Sparkles
        count={reducedMotion ? 0 : 32}
        scale={5.2}
        size={2.2}
        speed={0.28}
        opacity={0.6}
        color="#67e8f9"
      />
    </group>
  );
}

function AIOrbScene({ reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.6], fov: 44 }}
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 4, 4]} intensity={1.3} color="#22d3ee" />
      <directionalLight position={[-4, -3, 2]} intensity={1.0} color="#8b5cf6" />
      <pointLight position={[0, 0, 2.5]} intensity={1.1} color="#a5f3fc" />
      <OrbRig reducedMotion={reducedMotion} />
    </Canvas>
  );
}

export default AIOrbScene;
