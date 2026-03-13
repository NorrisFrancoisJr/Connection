/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette, Noise } from '@react-three/postprocessing';
import SpaceScene from './components/SpaceScene';

export default function App() {
  return (
    <div className="w-full h-screen bg-black overflow-hidden">
      <Canvas
        shadows
        camera={{ position: [0, 0, 40], fov: 45 }}
        dpr={[1, 2]}
        gl={{ 
          antialias: false, 
          stencil: false, 
          depth: true,
          powerPreference: "high-performance"
        }}
      >
        <color attach="background" args={['#000002']} />
        
        <Suspense fallback={null}>
          <SpaceScene />
          
          <EffectComposer>
            <Bloom 
              luminanceThreshold={0.1} 
              mipmapBlur 
              intensity={2.0} 
              radius={0.5}
            />
            <Noise opacity={0.015} />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
          </EffectComposer>
        </Suspense>
      </Canvas>

      {/* Narrative Overlay */}
      <div className="fixed inset-0 pointer-events-none flex flex-col items-center justify-center">
        <div 
          id="narrative-text" 
          className="text-white font-extralight tracking-[1.2em] uppercase text-xs md:text-sm opacity-0 transition-all duration-2000 transform translate-y-4 text-center px-8 leading-loose mix-blend-difference"
          style={{ textShadow: '0 0 20px rgba(255,255,255,0.4)' }}
        >
          Two Worlds
        </div>
        
        <button
          id="send-button"
          className="fixed bottom-12 pointer-events-auto px-6 py-2 border border-white/20 text-white/50 uppercase tracking-[0.3em] text-[9px] hover:bg-white/10 hover:text-white transition-all duration-700 opacity-0"
          style={{ display: 'none' }}
        >
          Send Message
        </button>
      </div>
    </div>
  );
}
