import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import gsap from 'gsap';

const CameraController = ({ onUpdate, startTrigger }: { onUpdate: (state: any) => void, startTrigger: boolean }) => {
  const { camera, mouse } = useThree();
  const target = new THREE.Vector3(0, 0, 0);
  const narrative = useRef({
    chapter: 1,
    intensity: 0,
    worldVisibility: 0,
    starDensity: 0.1,
    nebulaIntensity: 0.05,
    bridgeActive: false,
    singleParticle: false,
    messengerMode: 'none' as 'blue-to-yellow' | 'yellow-to-blue' | 'none',
    convergence: 0
  });

  const timeline = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const tl = gsap.timeline({
      paused: true,
      onUpdate: () => onUpdate({ ...narrative.current })
    });
    timeline.current = tl;

    const showText = (text: string, duration = 4) => {
      const el = document.getElementById('narrative-text');
      if (el) {
        gsap.to(el, { 
          opacity: 1, 
          y: 0, 
          duration: 1.5, 
          onStart: () => { el.innerText = text; }
        });
        gsap.to(el, { 
          opacity: 0, 
          y: -10, 
          duration: 1.5, 
          delay: duration 
        });
      }
    };

    // Initial state: Worlds are visible but floating
    camera.position.z = 40;
    narrative.current.worldVisibility = 1;
    onUpdate({ ...narrative.current });

    // PHASE 1 — THE FIRST SIGNAL (Blue to Yellow) (0-10s)
    tl.set(narrative.current, { singleParticle: true, messengerMode: 'blue-to-yellow' });
    tl.to(camera.position, { z: 30, duration: 8, ease: "sine.inOut" }, 0);

    // PAUSE (10-12s)
    tl.set(narrative.current, { messengerMode: 'none' }, 10);

    // PHASE 1.5 — THE RESPONSE (Yellow to Blue) (12-22s)
    tl.set(narrative.current, { messengerMode: 'yellow-to-blue' }, 12);
    tl.to(camera.position, { z: 25, duration: 10, ease: "sine.inOut" }, 12);

    // PHASE 2 — THE BRIDGE BEGINS (22s+)
    tl.set(narrative.current, { singleParticle: false, bridgeActive: true }, 22);
    tl.to(narrative.current, { intensity: 0.1, starDensity: 0.2, duration: 10 }, 22);
    
    // CHAPTER 2 — TWO WORLDS (35-45s)
    tl.to(camera.position, { z: 20, duration: 10, ease: "sine.inOut" }, 35);
    tl.to(narrative.current, { intensity: 0.3, duration: 15 }, 35);

    // CHAPTER 4 — THE BRIDGE (50-60s)
    tl.to(narrative.current, { intensity: 0.6, starDensity: 0.5, duration: 10 }, 50);
    tl.to(camera.position, { z: 15, x: 5, duration: 10, ease: "sine.inOut" }, 50);

    // CHAPTER 5 — GRAVITY (60-70s)
    tl.to(narrative.current, { intensity: 1, convergence: 0.2, duration: 8 }, 60);
    tl.to(camera.position, { z: 12, x: 0, duration: 10, ease: "sine.inOut" }, 60);

    // CHAPTER 6 — CONVERGENCE (70-85s)
    tl.to(narrative.current, { convergence: 1, intensity: 1.5, starDensity: 1, duration: 5 }, 70);
    tl.to(camera.position, { z: 8, duration: 5, ease: "power2.inOut" }, 70);
    
    // CHAPTER 7 — THE SHARED UNIVERSE (85-100s)
    tl.to(narrative.current, { convergence: 0.3, intensity: 0.5, starDensity: 0.8, nebulaIntensity: 0.3, duration: 10 }, 85);
    tl.to(camera.position, { z: 30, duration: 15, ease: "sine.inOut" }, 85);

    // FINAL MOMENT (100s+)
    tl.call(() => showText("No matter where the path leads…", 5), [], 102);
    tl.call(() => showText("I'm glad our timelines crossed.", 5), [], 110);
    tl.call(() => showText("Happy Birthday.", 10), [], 118);

  }, []);

  useEffect(() => {
    if (startTrigger && timeline.current) {
      timeline.current.play();
    }
  }, [startTrigger]);

  useFrame((state) => {
    // Subtle mouse parallax
    camera.position.x += (mouse.x * 3 - camera.position.x) * 0.01;
    camera.position.y += (-mouse.y * 3 - camera.position.y) * 0.01;
    camera.lookAt(target);
  });

  return null;
};

export default CameraController;
