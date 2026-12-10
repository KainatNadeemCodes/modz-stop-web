"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";

type OrbitControlsHandle = React.ComponentRef<typeof OrbitControls>;
import {
  CAMERA_PRESETS,
  CUSTOM_CAR_GLB_URL,
  type CameraPresetId,
  type TintShadeOption,
  type VehicleStyleId,
  type WrapFinishOption,
} from "@/lib/studio-config";
import { StudioCarMesh } from "./StudioCarMesh";
import { StudioFallbackPreview } from "./StudioFallbackPreview";

interface CarStudioCanvasProps {
  vehicleStyle: VehicleStyleId;
  wrapFinish: WrapFinishOption;
  tintShade: TintShadeOption;
  roofWrapBlack: boolean;
  deChrome: boolean;
  cameraPreset: CameraPresetId;
  highlightGlass: boolean;
  interactiveOrbit: boolean;
  turntablePlaying: boolean;
  isMobile: boolean;
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StudioCameraRig({
  presetId,
  controlsRef,
}: {
  presetId: CameraPresetId;
  controlsRef: React.RefObject<OrbitControlsHandle | null>;
}) {
  const { camera } = useThree();
  const isAnimating = useRef(true);
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS[presetId].position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS[presetId].target));

  useEffect(() => {
    const preset = CAMERA_PRESETS[presetId];
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isAnimating.current = true;
  }, [presetId]);

  useFrame((_, delta) => {
    if (!isAnimating.current) return;
    const step = 1 - Math.exp(-delta * 4.5);
    camera.position.lerp(desiredPos.current, step);
    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, step);
      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }

    if (camera.position.distanceTo(desiredPos.current) < 0.04) {
      isAnimating.current = false;
    }
  });

  return null;
}

function DarkStudioGarage({ isMobile }: { isMobile: boolean }) {
  return (
    <group>
      {/* Reflective Dark Obsidian Garage Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <circleGeometry args={[18, 64]} />
        <meshStandardMaterial
          color="#06080c"
          roughness={0.22}
          metalness={0.72}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Subtle Neon Studio Floor Accent Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <ringGeometry args={[3.15, 3.21, 72]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.24} />
      </mesh>

      {/* Soft Realistic Grounded Contact Shadow */}
      <ContactShadows
        position={[0, 0.005, 0]}
        opacity={0.78}
        scale={11}
        blur={isMobile ? 2.4 : 1.9}
        far={3.5}
        resolution={isMobile ? 256 : 512}
        color="#000000"
      />
    </group>
  );
}

function hasWebGLSupport(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export function CarStudioCanvas(props: CarStudioCanvasProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const controlsRef = useRef<OrbitControlsHandle | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setWebglReady(hasWebGLSupport());
    return () => {
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  const handleOrbitStart = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    setIsDragging(true);
  };

  const handleOrbitEnd = () => {
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    resumeTimerRef.current = setTimeout(() => {
      setIsDragging(false);
    }, 2200);
  };

  const fallback = (
    <StudioFallbackPreview
      vehicleStyle={props.vehicleStyle}
      wrapFinish={props.wrapFinish}
      tintShade={props.tintShade}
      roofWrapBlack={props.roofWrapBlack}
      deChrome={props.deChrome}
      highlightGlass={props.highlightGlass}
      reason={
        webglReady === false
          ? "Interactive 2D Studio Mode (WebGL unavailable on this browser)"
          : undefined
      }
    />
  );

  if (webglReady !== true) {
    return fallback;
  }

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <div
        className="h-full w-full"
        style={{ touchAction: props.interactiveOrbit ? "none" : "pan-y" }}
      >
        <Canvas
          shadows={!props.isMobile}
          dpr={props.isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [4.6, 1.85, 4.9], fov: props.isMobile ? 44 : 36, near: 0.1, far: 60 }}
          gl={{
            antialias: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.12,
          }}
        >
          <color attach="background" args={["#050609"]} />
          <fog attach="fog" args={["#050609", 9, 22]} />

          {/* Overhead Studio Softbox Lighting */}
          <ambientLight intensity={0.28} />
          <spotLight
            position={[5, 8, 5]}
            angle={0.42}
            penumbra={0.8}
            intensity={2.4}
            castShadow={!props.isMobile}
            shadow-mapSize={props.isMobile ? [512, 512] : [1024, 1024]}
            color="#f8fafc"
          />
          <pointLight position={[-5, 3.2, -3.5]} intensity={1.3} color="#38bdf8" />
          <pointLight position={[4, 1.6, -4]} intensity={0.8} color="#94a3b8" />

          {/* Detailing Bay Linear Ceiling LED Strip Reflections (matches tint_video.mp4) */}
          <Environment resolution={props.isMobile ? 128 : 256}>
            <group rotation={[-Math.PI / 3, 0, 0]}>
              <Lightformer
                form="rect"
                intensity={3.6}
                position={[0, 4.5, 0]}
                scale={[8, 0.7, 1]}
                color="#f8fafc"
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[0, 4.5, 2.2]}
                scale={[7.5, 0.45, 1]}
                color="#e0f2fe"
              />
              <Lightformer
                form="rect"
                intensity={2.6}
                position={[0, 4.5, -2.2]}
                scale={[7.5, 0.45, 1]}
                color="#e0f2fe"
              />
              <Lightformer
                form="ring"
                intensity={1.5}
                position={[-6, 1.2, 0]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[5, 5, 1]}
                color="#38bdf8"
              />
              <Lightformer
                form="rect"
                intensity={1.4}
                position={[6, 1.5, 2]}
                rotation={[0, -Math.PI / 2, 0]}
                scale={[6, 1.2, 1]}
                color="#cbd5e1"
              />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <StudioCarMesh
              vehicleStyle={props.vehicleStyle}
              wrapFinish={props.wrapFinish}
              tintShade={props.tintShade}
              roofWrapBlack={props.roofWrapBlack}
              deChrome={props.deChrome}
              highlightGlass={props.highlightGlass}
              autoRotate={props.turntablePlaying && !isDragging}
              customGlbUrl={CUSTOM_CAR_GLB_URL || undefined}
            />
            <DarkStudioGarage isMobile={props.isMobile} />
          </Suspense>

          <StudioCameraRig presetId={props.cameraPreset} controlsRef={controlsRef} />

          <OrbitControls
            ref={controlsRef}
            enabled={props.interactiveOrbit}
            enablePan={false}
            enableZoom={false}
            onStart={handleOrbitStart}
            onEnd={handleOrbitEnd}
            minDistance={3.4}
            maxDistance={8.5}
            minPolarAngle={0.35}
            maxPolarAngle={Math.PI / 2 - 0.06}
            dampingFactor={0.07}
            enableDamping
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
