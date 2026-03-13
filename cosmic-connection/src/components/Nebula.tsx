import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Nebula = ({ intensity = 0.1 }) => {
  const count = 30;
  const meshRef = useRef<THREE.Group>(null!);

  const clouds = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        position: [
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 60,
          (Math.random() - 0.5) * 60,
        ],
        rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        scale: 10 + Math.random() * 20,
        color: i % 2 === 0 ? '#1a2a6c' : '#4a148c',
        opacity: 0.01 + Math.random() * 0.02,
      });
    }
    return temp;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.y = time * 0.01;
    
    meshRef.current.children.forEach((child: any) => {
      if (child.material) {
        child.material.opacity = THREE.MathUtils.lerp(child.material.opacity, child.userData.baseOpacity * intensity * 10, 0.05);
      }
    });
  });

  return (
    <group ref={meshRef}>
      {clouds.map((cloud, i) => (
        <mesh 
          key={i} 
          position={cloud.position as any} 
          rotation={cloud.rotation as any} 
          scale={cloud.scale}
          userData={{ baseOpacity: cloud.opacity }}
        >
          <sphereGeometry args={[1, 16, 16]} />
          <meshBasicMaterial
            color={cloud.color}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
};

export default Nebula;
