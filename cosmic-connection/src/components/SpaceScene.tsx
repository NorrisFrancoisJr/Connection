import React, { useState, useEffect, useMemo } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import Starfield from './Starfield';
import Nebula from './Nebula';
import Worlds from './Worlds';
import ParticleBridge from './ParticleBridge';
import CameraController from './CameraController';

export type ProceduralState = 'CHILLING' | 'BUTTON_READY' | 'FIRST_MESSAGE' | 'YELLOW_RESPONSE' | 'FLOOD';

const SpaceScene = () => {
  const [narrativeState, setNarrativeState] = useState({
    chapter: 1,
    intensity: 0,
    worldVisibility: 1,
    starDensity: 0.1,
    nebulaIntensity: 0.05,
    bridgeActive: false,
    singleParticle: false,
    messengerMode: 'none' as 'blue-to-yellow' | 'yellow-to-blue' | 'none',
    convergence: 0
  });

  const [started, setStarted] = useState(false);
  const [buttonVisible, setButtonVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setButtonVisible(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  const handleStart = () => {
    setStarted(true);
    setButtonVisible(false);
  };

  return (
    <>
      <CameraController onUpdate={setNarrativeState} startTrigger={started} />
      <ambientLight intensity={0.1} />
      
      <Starfield count={8000} density={narrativeState.starDensity} />
      <Nebula intensity={narrativeState.nebulaIntensity} />
      
      <Worlds visibility={narrativeState.worldVisibility} />
      
      <ParticleBridge 
        active={narrativeState.bridgeActive} 
        intensity={narrativeState.intensity} 
        convergence={narrativeState.convergence}
        singleParticle={narrativeState.singleParticle}
        narrativeState={narrativeState}
      />
      
      {/* Post-processing Bloom for real glow */}
      <EffectComposer>
        <Bloom 
          luminanceThreshold={1.0} 
          mipmapBlur 
          intensity={1.5} 
          radius={0.4}
        />
      </EffectComposer>
      
      {/* Central glow point */}
      <pointLight position={[0, 0, 0]} intensity={narrativeState.convergence * 5} color="#ffffff" />

      {/* UI Bridge to DOM */}
      <ProceduralUI visible={buttonVisible} onStart={handleStart} />
    </>
  );
};

const ProceduralUI = ({ visible, onStart }: { visible: boolean, onStart: () => void }) => {
  useEffect(() => {
    const btn = document.getElementById('send-button');
    if (btn) {
      if (visible) {
        btn.style.display = 'block';
        setTimeout(() => { btn.style.opacity = '1'; }, 100);
      } else {
        btn.style.opacity = '0';
        setTimeout(() => { btn.style.display = 'none'; }, 500);
      }
      btn.onclick = onStart;
    }
  }, [visible, onStart]);

  return null;
};

export default SpaceScene;
