import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Float, Sphere } from '@react-three/drei';

const Atmosphere = ({ color, visibility }: { color: string, visibility: number }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  
  const shaderArgs = useMemo(() => ({
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uVisibility: { value: visibility },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec3 vWorldPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uVisibility;
      uniform float uTime;
      varying vec3 vNormal;
      varying vec3 vViewPosition;
      varying vec3 vWorldPosition;

      // Simple noise function for soft edges
      float noise(vec3 p) {
        return fract(sin(dot(p, vec3(12.9898, 78.233, 45.164))) * 43758.5453);
      }

      void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        
        // Much softer falloff (power 6.0)
        float fresnel = pow(1.0 - dot(normal, viewDir), 6.0);
        
        // Add subtle procedural noise to break up the edge
        float n = noise(vWorldPosition * 0.1 + uTime * 0.05);
        float glow = fresnel * (0.8 + n * 0.2);
        
        // Fade out at the very edge to avoid hard clipping
        glow *= smoothstep(0.0, 0.2, dot(normal, viewDir));
        
        gl_FragColor = vec4(uColor, glow * uVisibility);
      }
    `
  }), [color]);

  useFrame((state) => {
    if (meshRef.current.material instanceof THREE.ShaderMaterial) {
      meshRef.current.material.uniforms.uVisibility.value = visibility;
      meshRef.current.material.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  return (
    <mesh ref={meshRef} scale={1.5}>
      <sphereGeometry args={[1, 64, 64]} />
      <shaderMaterial 
        args={[shaderArgs]} 
        transparent 
        blending={THREE.AdditiveBlending} 
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
};

const World = ({ position, color, glowColor, visibility }: { position: [number, number, number], color: string, glowColor: string, visibility: number }) => {
  const meshRef = useRef<THREE.Mesh>(null!);
  const groupRef = useRef<THREE.Group>(null!);

  useFrame((state) => {
    meshRef.current.rotation.y += 0.005;
    groupRef.current.scale.setScalar(THREE.MathUtils.lerp(groupRef.current.scale.x, visibility, 0.05));
  });

  return (
    <group ref={groupRef} position={position}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        {/* Core */}
        <Sphere ref={meshRef} args={[1, 64, 64]}>
          <meshStandardMaterial 
            color={color} 
            emissive={color} 
            emissiveIntensity={4 * visibility} 
            roughness={0.1} 
            metalness={0.9} 
          />
        </Sphere>

        {/* Ethereal Atmosphere */}
        <Atmosphere color={glowColor} visibility={visibility} />
        
        {/* Outer Halo (Very soft) */}
        <mesh scale={5}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial 
            color={glowColor} 
            transparent 
            opacity={0.03 * visibility} 
            blending={THREE.AdditiveBlending} 
            side={THREE.BackSide}
            depthWrite={false}
          />
        </mesh>

        <pointLight intensity={20 * visibility} distance={25} color={glowColor} />
      </Float>
    </group>
  );
};

const Worlds = ({ visibility = 0 }) => {
  return (
    <group>
      <World 
        position={[-12, 1.5, 0]} 
        color="#ffcc33" 
        glowColor="#ffaa00" 
        visibility={visibility}
      />
      <World 
        position={[12, -1.5, 0]} 
        color="#33ccff" 
        glowColor="#00aaff" 
        visibility={visibility}
      />
    </group>
  );
};

export default Worlds;
