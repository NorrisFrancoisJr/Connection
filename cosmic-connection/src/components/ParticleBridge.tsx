import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

// Function to create a texture from a drawing function
const createIconTexture = (drawFn: (ctx: CanvasRenderingContext2D) => void) => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'white';
    drawFn(ctx);
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
};

const ParticleBridge = ({ count = 2000, active = false, intensity = 0, convergence = 0, singleParticle = false, narrativeState }: { count?: number, active?: boolean, intensity?: number, convergence?: number, singleParticle?: boolean, narrativeState: any }) => {
  const pointsRef = useRef<THREE.Points>(null!);
  
  // Generate textures procedurally to avoid data URI loading issues
  const textures = useMemo(() => [
    // 0: Envelope
    createIconTexture((ctx) => {
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 20, 44, 28);
      ctx.beginPath();
      ctx.moveTo(10, 20);
      ctx.lineTo(32, 36);
      ctx.lineTo(54, 20);
      ctx.stroke();
    }),
    // 1: Audio (Speaker)
    createIconTexture((ctx) => {
      ctx.beginPath();
      ctx.moveTo(15, 25);
      ctx.lineTo(25, 25);
      ctx.lineTo(40, 15);
      ctx.lineTo(40, 49);
      ctx.lineTo(25, 39);
      ctx.lineTo(15, 39);
      ctx.closePath();
      ctx.fill();
      // Sound waves
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(45, 32, 8, -Math.PI/3, Math.PI/3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(45, 32, 15, -Math.PI/3, Math.PI/3);
      ctx.stroke();
    }),
    // 2: Photo (Camera)
    createIconTexture((ctx) => {
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 22, 44, 30);
      ctx.fillRect(22, 15, 20, 7);
      ctx.beginPath();
      ctx.arc(32, 37, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(46, 28, 3, 0, Math.PI * 2);
      ctx.fill();
    }),
    // 3: Video (Play Button)
    createIconTexture((ctx) => {
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 15, 48, 34);
      ctx.beginPath();
      ctx.moveTo(25, 22);
      ctx.lineTo(42, 32);
      ctx.lineTo(25, 42);
      ctx.closePath();
      ctx.fill();
    }),
    // 4: Heart
    createIconTexture((ctx) => {
      ctx.beginPath();
      ctx.moveTo(32, 52);
      ctx.bezierCurveTo(32, 48, 10, 38, 10, 22);
      ctx.bezierCurveTo(10, 10, 22, 10, 32, 18);
      ctx.bezierCurveTo(42, 10, 54, 10, 54, 22);
      ctx.bezierCurveTo(54, 38, 32, 48, 32, 52);
      ctx.fill();
    }),
    // 5: Smiley
    createIconTexture((ctx) => {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(32, 32, 25, 0, Math.PI * 2);
      ctx.stroke();
      // Eyes
      ctx.beginPath();
      ctx.arc(22, 25, 3, 0, Math.PI * 2);
      ctx.arc(42, 25, 3, 0, Math.PI * 2);
      ctx.fill();
      // Smile
      ctx.beginPath();
      ctx.arc(32, 35, 12, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    }),
    // 6: Wink
    createIconTexture((ctx) => {
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(32, 32, 25, 0, Math.PI * 2);
      ctx.stroke();
      // Left eye (open)
      ctx.beginPath();
      ctx.arc(22, 25, 3, 0, Math.PI * 2);
      ctx.fill();
      // Right eye (wink)
      ctx.beginPath();
      ctx.moveTo(37, 25);
      ctx.lineTo(47, 25);
      ctx.stroke();
      // Smile
      ctx.beginPath();
      ctx.arc(32, 35, 12, 0.2 * Math.PI, 0.8 * Math.PI);
      ctx.stroke();
    })
  ], []);

  const particles = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    const lifetimes = new Float32Array(count);
    const iconIndices = new Float32Array(count);
    const opacities = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      resetParticle(i, positions, velocities, lifetimes, colors);
      // Randomly pick an icon index (0-6)
      iconIndices[i] = Math.floor(Math.random() * 7);
      opacities[i] = 0;
    }
    
    return { positions, velocities, lifetimes, iconIndices, opacities, colors };
  }, [count]);

  function resetParticle(i: number, pos: Float32Array, vel: Float32Array, life: Float32Array, cols?: Float32Array) {
    const startLeft = Math.random() > 0.5;
    const startX = startLeft ? -12 : 12;
    const startY = startLeft ? 1.5 : -1.5;
    
    // Target positions
    const targetX = startLeft ? 12 : -12;
    const targetY = startLeft ? -1.5 : 1.5;
    
    // Direction vector
    const dx = targetX - startX;
    const dy = targetY - startY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    const dirX = dx / dist;
    const dirY = dy / dist;

    // Less focused, more natural drift
    pos[i * 3] = startX + (Math.random() - 0.5) * 1.5;
    pos[i * 3 + 1] = startY + (Math.random() - 0.5) * 1.5;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
    
    // Aim directly at the target orb with some variance
    const speed = 0.06 + Math.random() * 0.1;
    vel[i * 3] = dirX * speed + (Math.random() - 0.5) * 0.02;
    vel[i * 3 + 1] = dirY * speed + (Math.random() - 0.5) * 0.02;
    vel[i * 3 + 2] = (Math.random() - 0.5) * 0.02;
    
    life[i] = 40 + Math.random() * 60;

    if (cols) {
      // Left (Blue Soul) -> Blue Particles (#33ccff)
      // Right (Yellow Soul) -> Yellow Particles (#ffcc33)
      if (startLeft) {
        cols[i * 3] = 0.2;     // R
        cols[i * 3 + 1] = 0.8; // G
        cols[i * 3 + 2] = 1.0; // B
      } else {
        cols[i * 3] = 1.0;     // R
        cols[i * 3 + 1] = 0.8; // G
        cols[i * 3 + 2] = 0.2; // B
      }
    }
  }

  // Single particle logic
  const messengerState = useRef({ 
    active: false, 
    x: 12, 
    y: -1.5, 
    z: 0, 
    mode: 'none' as 'blue-to-yellow' | 'yellow-to-blue' | 'none',
    progress: 0
  });

  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const pos = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const opa = pointsRef.current.geometry.attributes.aOpacity.array as Float32Array;
    const colAttr = pointsRef.current.geometry.attributes.aColor.array as Float32Array;
    const vel = particles.velocities;
    const life = particles.lifetimes;

    if (pointsRef.current.material instanceof THREE.ShaderMaterial) {
      pointsRef.current.material.uniforms.uSize.value = 0.4 + intensity * 0.4 + convergence * 0.6;
      
      // Handle messenger color
      let targetColor = new THREE.Color("#ffffff");
      if (singleParticle) {
        const mode = (narrativeState as any)?.messengerMode || 'blue-to-yellow';
        if (mode === 'blue-to-yellow') targetColor.set("#33ccff");
        if (mode === 'yellow-to-blue') targetColor.set("#ffcc33");
      }
      pointsRef.current.material.uniforms.uMessengerColor.value.lerp(targetColor, 0.1);
    }

    if (singleParticle) {
      const mode = (narrativeState as any)?.messengerMode || 'blue-to-yellow';
      
      if (messengerState.current.mode !== mode) {
        messengerState.current.mode = mode;
        messengerState.current.progress = 0;
        
        // Randomize messenger icon for this trip
        const iconIndices = pointsRef.current.geometry.attributes.iconIndex.array as Float32Array;
        iconIndices[0] = Math.floor(Math.random() * 7);
        pointsRef.current.geometry.attributes.iconIndex.needsUpdate = true;

        if (mode === 'blue-to-yellow') {
          messengerState.current.x = -12;
          messengerState.current.y = 1.5;
        } else if (mode === 'yellow-to-blue') {
          messengerState.current.x = 12;
          messengerState.current.y = -1.5;
        }
      }

      if (mode !== 'none') {
        messengerState.current.progress += 0.004; // Slower speed
        const p = Math.min(messengerState.current.progress, 1);
        
        if (mode === 'blue-to-yellow') {
          // Blue is at [-12, 1.5], Yellow is at [12, -1.5]
          messengerState.current.x = -12 + (p * 24);
          messengerState.current.y = 1.5 - (p * 3) + Math.sin(p * Math.PI) * 2.5;
        } else {
          // Yellow is at [12, -1.5], Blue is at [-12, 1.5]
          messengerState.current.x = 12 - (p * 24);
          messengerState.current.y = -1.5 + (p * 3) + Math.sin(p * Math.PI) * 2.5;
        }

        pos[0] = messengerState.current.x;
        pos[1] = messengerState.current.y;
        pos[2] = messengerState.current.z;
        opa[0] = 1.0;
      } else {
        opa[0] = 0;
      }
      
      // Hide all other particles
      for (let i = 1; i < count; i++) {
        opa[i] = 0;
        pos[i * 3] = 1000; 
      }
    } else {
      messengerState.current.mode = 'none';
      const bridgeOpacity = active ? 0.2 + intensity * 0.6 : 0;

      for (let i = 0; i < count; i++) {
        const x = pos[i * 3];
        const y = pos[i * 3 + 1];
        const z = pos[i * 3 + 2];

        const distA = Math.sqrt((x + 12)**2 + (y - 1.5)**2 + z**2);
        const forceA = (0.0005 + intensity * 0.002) / (distA * distA + 0.1);
        vel[i * 3] += (-12 - x) * forceA;
        vel[i * 3 + 1] += (1.5 - y) * forceA;
        vel[i * 3 + 2] += (0 - z) * forceA;

        const distB = Math.sqrt((x - 12)**2 + (y + 1.5)**2 + z**2);
        const forceB = (0.0005 + intensity * 0.002) / (distB * distB + 0.1);
        vel[i * 3] += (12 - x) * forceB;
        vel[i * 3 + 1] += (-1.5 - y) * forceB;
        vel[i * 3 + 2] += (0 - z) * forceB;

        if (convergence > 0) {
          const distCenter = Math.sqrt(x**2 + y**2 + z**2);
          const forceCenter = (convergence * 0.01) / (distCenter + 1);
          vel[i * 3] += (0 - x) * forceCenter;
          vel[i * 3 + 1] += (0 - y) * forceCenter;
          vel[i * 3 + 2] += (0 - z) * forceCenter;
        }

        pos[i * 3] += vel[i * 3];
        pos[i * 3 + 1] += vel[i * 3 + 1];
        pos[i * 3 + 2] += vel[i * 3 + 2];

        // Smoothly lerp opacity for bridge particles
        opa[i] = THREE.MathUtils.lerp(opa[i], bridgeOpacity, 0.05);

        life[i] -= 0.4;
        if (life[i] <= 0 || Math.abs(x) > 20) {
          resetParticle(i, pos, vel, life, colAttr);
        }
      }
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.aOpacity.needsUpdate = true;
    pointsRef.current.geometry.attributes.aColor.needsUpdate = true;
  });

  const shaderArgs = useMemo(() => ({
    uniforms: {
      uTextures: { value: textures },
      uSize: { value: 0.1 },
      uMessengerColor: { value: new THREE.Color("#ffffff") }
    },
    vertexShader: `
      attribute float iconIndex;
      attribute float aOpacity;
      attribute vec3 aColor;
      varying float vIconIndex;
      varying float vOpacity;
      varying vec3 vColor;
      uniform float uSize;
      uniform vec3 uMessengerColor;

      void main() {
        vIconIndex = iconIndex;
        vOpacity = aOpacity;
        vColor = aColor;
        
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        float size = uSize;
        
        if (gl_VertexID == 0 && aOpacity > 0.9) {
          size *= 5.0; // Massive messenger
          vColor = uMessengerColor;
        }
        
        gl_PointSize = size * (350.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D uTextures[7];
      varying float vIconIndex;
      varying float vOpacity;
      varying vec3 vColor;

      void main() {
        vec4 texColor;
        int index = int(vIconIndex + 0.5);
        
        if (index == 0) texColor = texture2D(uTextures[0], gl_PointCoord);
        else if (index == 1) texColor = texture2D(uTextures[1], gl_PointCoord);
        else if (index == 2) texColor = texture2D(uTextures[2], gl_PointCoord);
        else if (index == 3) texColor = texture2D(uTextures[3], gl_PointCoord);
        else if (index == 4) texColor = texture2D(uTextures[4], gl_PointCoord);
        else if (index == 5) texColor = texture2D(uTextures[5], gl_PointCoord);
        else texColor = texture2D(uTextures[6], gl_PointCoord);
        
        if (texColor.a < 0.1) discard;
        
        // Boost color for bloom
        vec3 glowColor = vColor * 1.5;
        gl_FragColor = vec4(texColor.rgb * glowColor, texColor.a * vOpacity);
      }
    `
  }), [textures]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.positions.length / 3}
          array={particles.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-iconIndex"
          count={particles.iconIndices.length}
          array={particles.iconIndices}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aOpacity"
          count={particles.opacities.length}
          array={particles.opacities}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aColor"
          count={particles.colors.length / 3}
          array={particles.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        args={[shaderArgs]}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export default ParticleBridge;
