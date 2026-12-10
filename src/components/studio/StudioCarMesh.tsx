"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import type {
  TintShadeOption,
  VehicleStyleId,
  WrapFinishOption,
} from "@/lib/studio-config";

export interface StudioCarMeshProps {
  vehicleStyle: VehicleStyleId;
  wrapFinish: WrapFinishOption;
  tintShade: TintShadeOption;
  roofWrapBlack: boolean;
  deChrome: boolean;
  highlightGlass: boolean;
  autoRotate: boolean;
  customGlbUrl?: string;
}

function createExtrudedBody(
  points: Array<[number, number]>,
  depth: number,
  bevelSize = 0.08
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  geo.computeVertexNormals();
  return geo;
}

function WheelAssembly({
  position,
  radius,
  width,
  deChrome,
}: {
  position: [number, number, number];
  radius: number;
  width: number;
  deChrome: boolean;
}) {
  const rimAccent = deChrome ? "#1e2430" : "#cbd5e1";

  return (
    <group position={position}>
      {/* Tyre */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 32]} />
        <meshStandardMaterial color="#111317" roughness={0.86} metalness={0.05} />
      </mesh>
      {/* Sidewall chamfer ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.72, radius * 0.72, width + 0.015, 28]} />
        <meshStandardMaterial color="#181c24" roughness={0.32} metalness={0.85} />
      </mesh>
      {/* Machined outer rim lip */}
      <mesh position={[0, 0, width / 2 + 0.004]}>
        <ringGeometry args={[radius * 0.62, radius * 0.72, 32]} />
        <meshStandardMaterial
          color={rimAccent}
          roughness={0.22}
          metalness={0.92}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 0, -width / 2 - 0.004]} rotation={[0, Math.PI, 0]}>
        <ringGeometry args={[radius * 0.62, radius * 0.72, 32]} />
        <meshStandardMaterial
          color={rimAccent}
          roughness={0.22}
          metalness={0.92}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* 5 twin-spokes */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * Math.PI * 2) / 5;
        return (
          <group key={i} rotation={[0, 0, angle]}>
            <mesh position={[0, radius * 0.34, width / 2 + 0.005]}>
              <boxGeometry args={[0.045, radius * 0.62, 0.025]} />
              <meshStandardMaterial color={rimAccent} roughness={0.2} metalness={0.92} />
            </mesh>
            <mesh position={[0, radius * 0.34, -width / 2 - 0.005]}>
              <boxGeometry args={[0.045, radius * 0.62, 0.025]} />
              <meshStandardMaterial color={rimAccent} roughness={0.2} metalness={0.92} />
            </mesh>
          </group>
        );
      })}
      {/* Brake caliper (electric cyan performance accent) */}
      <mesh position={[radius * 0.28, radius * 0.18, width * 0.25]}>
        <boxGeometry args={[0.14, 0.22, 0.1]} />
        <meshStandardMaterial
          color="#38bdf8"
          roughness={0.28}
          metalness={0.75}
          emissive="#0ea5e9"
          emissiveIntensity={0.25}
        />
      </mesh>
      {/* Hub cap */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.18, radius * 0.18, width + 0.028, 18]} />
        <meshStandardMaterial color="#0b0d12" roughness={0.25} metalness={0.8} />
      </mesh>
    </group>
  );
}

function CustomGlbVehicle({
  url,
  bodyMaterial,
  roofMaterial,
  glassMaterial,
  trimMaterial,
}: {
  url: string;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  roofMaterial: THREE.MeshPhysicalMaterial;
  glassMaterial: THREE.MeshPhysicalMaterial;
  trimMaterial: THREE.MeshStandardMaterial;
}) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useEffect(() => {
    cloned.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const name = obj.name.toLowerCase();
      if (name.includes("glass") || name.includes("window") || name.includes("windshield")) {
        obj.material = glassMaterial;
      } else if (name.includes("roof")) {
        obj.material = roofMaterial;
      } else if (name.includes("chrome") || name.includes("trim") || name.includes("grille")) {
        obj.material = trimMaterial;
      } else if (name.includes("body") || name.includes("paint") || name.includes("chassis")) {
        obj.material = bodyMaterial;
      }
    });
  }, [cloned, bodyMaterial, roofMaterial, glassMaterial, trimMaterial]);

  return <primitive object={cloned} position={[0, 0, 0]} />;
}

export function StudioCarMesh({
  vehicleStyle,
  wrapFinish,
  tintShade,
  roofWrapBlack,
  deChrome,
  highlightGlass,
  autoRotate,
  customGlbUrl,
}: StudioCarMeshProps) {
  const rootRef = useRef<THREE.Group>(null);
  const highlightPulseRef = useRef<THREE.MeshStandardMaterial>(null);

  const bodyMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(wrapFinish.color),
        metalness: wrapFinish.metalness,
        roughness: wrapFinish.roughness,
        clearcoat: wrapFinish.clearcoat,
        clearcoatRoughness: wrapFinish.clearcoatRoughness,
        sheen: wrapFinish.sheenColor ? 0.85 : 0,
        sheenRoughness: 0.25,
        sheenColor: new THREE.Color(wrapFinish.sheenColor || "#000000"),
        envMapIntensity: 1.45,
      }),
    [wrapFinish]
  );

  const roofMaterial = useMemo(
    () =>
      roofWrapBlack
        ? new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#07080c"),
            metalness: 0.45,
            roughness: 0.08,
            clearcoat: 1.0,
            clearcoatRoughness: 0.04,
            envMapIntensity: 1.7,
          })
        : bodyMaterial,
    [roofWrapBlack, bodyMaterial]
  );

  const glassMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(tintShade.glassColor),
        transparent: true,
        opacity: tintShade.glassOpacity,
        roughness: 0.06,
        metalness: 0.15,
        reflectivity: 1.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.9,
      }),
    [tintShade]
  );

  // UK front windscreen always remains road-legal lighter clarity while rear/sides showcase chosen shade
  const frontWindscreenMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#64748b"),
        transparent: true,
        opacity: Math.min(0.42, Math.max(0.28, tintShade.glassOpacity * 0.48)),
        roughness: 0.05,
        metalness: 0.12,
        clearcoat: 1.0,
        envMapIntensity: 1.8,
      }),
    [tintShade]
  );

  const trimMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(deChrome ? "#0a0c10" : "#dbe3ef"),
        metalness: deChrome ? 0.35 : 0.96,
        roughness: deChrome ? 0.18 : 0.14,
        envMapIntensity: 1.6,
      }),
    [deChrome]
  );

  // Clean up GPU materials on change/unmount
  useEffect(() => {
    return () => {
      bodyMaterial.dispose();
      if (roofMaterial !== bodyMaterial) roofMaterial.dispose();
      glassMaterial.dispose();
      frontWindscreenMaterial.dispose();
      trimMaterial.dispose();
    };
  }, [bodyMaterial, roofMaterial, glassMaterial, frontWindscreenMaterial, trimMaterial]);

  // Procedural geometries for Executive GT Coupe & Luxury SUV
  const coupeBodyGeo = useMemo(
    () =>
      createExtrudedBody(
        [
          [-2.25, 0.32],
          [-2.2, 0.72],
          [-1.55, 0.86],
          [-0.85, 0.94],
          [0.95, 0.94],
          [1.65, 0.88],
          [2.22, 0.72],
          [2.26, 0.34],
          [1.92, 0.28],
          [-1.95, 0.28],
        ],
        1.72,
        0.09
      ),
    []
  );

  const coupeCabinGeo = useMemo(
    () =>
      createExtrudedBody(
        [
          [-1.35, 0.88],
          [-0.58, 1.38],
          [0.62, 1.37],
          [1.35, 0.88],
        ],
        1.42,
        0.07
      ),
    []
  );

  const suvBodyGeo = useMemo(
    () =>
      createExtrudedBody(
        [
          [-2.15, 0.42],
          [-2.14, 1.04],
          [-1.15, 1.08],
          [1.25, 1.08],
          [2.12, 1.02],
          [2.16, 0.44],
          [1.9, 0.38],
          [-1.92, 0.38],
        ],
        1.78,
        0.08
      ),
    []
  );

  const suvCabinGeo = useMemo(
    () =>
      createExtrudedBody(
        [
          [-1.95, 1.02],
          [-1.84, 1.76],
          [0.72, 1.76],
          [1.18, 1.02],
        ],
        1.6,
        0.06
      ),
    []
  );

  useEffect(() => {
    return () => {
      coupeBodyGeo.dispose();
      coupeCabinGeo.dispose();
      suvBodyGeo.dispose();
      suvCabinGeo.dispose();
    };
  }, [coupeBodyGeo, coupeCabinGeo, suvBodyGeo, suvCabinGeo]);

  useFrame((state, delta) => {
    if (rootRef.current && autoRotate) {
      rootRef.current.rotation.y += delta * 0.18;
    }
    if (highlightPulseRef.current) {
      const pulse = 0.7 + Math.sin(state.clock.elapsedTime * 3.2) * 0.35;
      highlightPulseRef.current.emissiveIntensity = highlightGlass ? pulse * 1.8 : 0;
      highlightPulseRef.current.opacity = highlightGlass ? 0.92 : 0;
    }
  });

  if (customGlbUrl) {
    return (
      <group ref={rootRef}>
        <CustomGlbVehicle
          url={customGlbUrl}
          bodyMaterial={bodyMaterial}
          roofMaterial={roofMaterial}
          glassMaterial={glassMaterial}
          trimMaterial={trimMaterial}
        />
      </group>
    );
  }

  const isSuv = vehicleStyle === "suv";

  return (
    <group ref={rootRef} position={[0, 0, 0]}>
      {isSuv ? (
        /* ==================== LUXURY G-STYLE SUV ==================== */
        <group>
          {/* Lower Sculpted Body */}
          <mesh geometry={suvBodyGeo} material={bodyMaterial} castShadow receiveShadow />

          {/* Upper Cabin Pillars */}
          <mesh geometry={suvCabinGeo} material={bodyMaterial} castShadow receiveShadow />

          {/* Independent Roof Panel (Responds to Gloss Black Roof Wrap toggle) */}
          <mesh position={[-0.56, 1.815, 0]} material={roofMaterial} castShadow receiveShadow>
            <boxGeometry args={[2.56, 0.06, 1.62]} />
          </mesh>

          {/* Interior Silhouette (Visible through lighter tint, hidden at 5% Limo!) */}
          <group position={[-0.45, 1.18, 0]}>
            {/* Front Seats */}
            <mesh position={[0.55, 0.14, 0.38]}>
              <boxGeometry args={[0.42, 0.62, 0.44]} />
              <meshStandardMaterial color="#475569" roughness={0.7} />
            </mesh>
            <mesh position={[0.55, 0.14, -0.38]}>
              <boxGeometry args={[0.42, 0.62, 0.44]} />
              <meshStandardMaterial color="#475569" roughness={0.7} />
            </mesh>
            {/* Rear Bench */}
            <mesh position={[-0.55, 0.16, 0]}>
              <boxGeometry args={[0.44, 0.6, 1.25]} />
              <meshStandardMaterial color="#475569" roughness={0.7} />
            </mesh>
          </group>

          {/* Side Tinted Glass Panes (Left & Right) */}
          {[0.87, -0.87].map((zPos, idx) => (
            <group key={idx} position={[0, 0, zPos]}>
              {/* Front side pane */}
              <mesh position={[0.25, 1.4, 0]} material={glassMaterial}>
                <boxGeometry args={[0.88, 0.56, 0.03]} />
              </mesh>
              {/* Rear door pane */}
              <mesh position={[-0.62, 1.4, 0]} material={glassMaterial}>
                <boxGeometry args={[0.72, 0.56, 0.03]} />
              </mesh>
              {/* Cargo quarter pane */}
              <mesh position={[-1.44, 1.4, 0]} material={glassMaterial}>
                <boxGeometry args={[0.72, 0.56, 0.03]} />
              </mesh>

              {/* De-Chrome / Chrome Window Trim Surround */}
              <mesh position={[-0.56, 1.7, zPos > 0 ? 0.015 : -0.015]} material={trimMaterial}>
                <boxGeometry args={[2.54, 0.035, 0.025]} />
              </mesh>
              <mesh position={[-0.56, 1.1, zPos > 0 ? 0.015 : -0.015]} material={trimMaterial}>
                <boxGeometry args={[2.54, 0.035, 0.025]} />
              </mesh>

              {/* Side rub strip & door handles (De-Chrome reactive) */}
              <mesh position={[0.02, 0.88, zPos > 0 ? 0.1 : -0.1]} material={trimMaterial}>
                <boxGeometry args={[3.9, 0.045, 0.03]} />
              </mesh>

              {/* Glowing Cyan Tint Cut Outline (from inspiration video!) */}
              <mesh position={[-0.58, 1.4, zPos > 0 ? 0.026 : -0.026]}>
                <boxGeometry args={[2.5, 0.6, 0.008]} />
                <meshStandardMaterial
                  ref={idx === 0 ? highlightPulseRef : undefined}
                  color="#38bdf8"
                  emissive="#22d3ee"
                  emissiveIntensity={highlightGlass ? 1.4 : 0}
                  transparent
                  opacity={highlightGlass ? 0.85 : 0}
                  wireframe
                />
              </mesh>
            </group>
          ))}

          {/* Front Windscreen (UK legal clarity) */}
          <mesh
            position={[0.98, 1.4, 0]}
            rotation={[0, 0, 0.42]}
            material={frontWindscreenMaterial}
          >
            <boxGeometry args={[0.04, 0.72, 1.48]} />
          </mesh>

          {/* Rear Tinted Windscreen */}
          <mesh position={[-1.93, 1.42, 0]} rotation={[0, 0, -0.08]} material={glassMaterial}>
            <boxGeometry args={[0.04, 0.58, 1.42]} />
          </mesh>

          {/* Rear Mounted Spare Wheel Cover (Signature G-Style Detail!) */}
          <group position={[-2.24, 1.05, 0]}>
            <mesh rotation={[0, 0, Math.PI / 2]} material={roofMaterial} castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.24, 32]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.125, 0, 0]} material={trimMaterial}>
              <ringGeometry args={[0.35, 0.41, 32]} />
            </mesh>
          </group>

          {/* Front Grille & Signature Circular LED Headlights */}
          <mesh position={[2.22, 0.78, 0]} material={trimMaterial}>
            <boxGeometry args={[0.06, 0.36, 1.05]} />
          </mesh>
          {[0.68, -0.68].map((zPos, i) => (
            <group key={i} position={[2.23, 0.8, zPos]}>
              <mesh rotation={[0, Math.PI / 2, 0]}>
                <ringGeometry args={[0.11, 0.15, 24]} />
                <meshStandardMaterial
                  color="#e0f2fe"
                  emissive="#bae6fd"
                  emissiveIntensity={2.4}
                  side={THREE.DoubleSide}
                />
              </mesh>
              <mesh rotation={[0, Math.PI / 2, 0]} position={[-0.01, 0, 0]}>
                <circleGeometry args={[0.11, 20]} />
                <meshStandardMaterial color="#0f172a" roughness={0.1} metalness={0.8} />
              </mesh>
            </group>
          ))}

          {/* Rear LED Taillights */}
          {[0.66, -0.66].map((zPos, i) => (
            <mesh key={i} position={[-2.21, 0.66, zPos]}>
              <boxGeometry args={[0.04, 0.12, 0.34]} />
              <meshStandardMaterial
                color="#ef4444"
                emissive="#dc2626"
                emissiveIntensity={2.1}
              />
            </mesh>
          ))}

          {/* Wide Arch Flares & Side Steps (Body Kit Styling) */}
          {[0.96, -0.96].map((zPos, i) => (
            <mesh key={i} position={[0, 0.38, zPos]} castShadow>
              <boxGeometry args={[2.1, 0.08, 0.22]} />
              <meshStandardMaterial color="#0b0d12" roughness={0.25} metalness={0.7} />
            </mesh>
          ))}

          {/* 4 Luxury SUV Wheels */}
          <WheelAssembly position={[1.38, 0.46, 0.9]} radius={0.46} width={0.32} deChrome={deChrome} />
          <WheelAssembly position={[1.38, 0.46, -0.9]} radius={0.46} width={0.32} deChrome={deChrome} />
          <WheelAssembly position={[-1.34, 0.46, 0.9]} radius={0.46} width={0.32} deChrome={deChrome} />
          <WheelAssembly position={[-1.34, 0.46, -0.9]} radius={0.46} width={0.32} deChrome={deChrome} />
        </group>
      ) : (
        /* ==================== EXECUTIVE GT COUPE / SEDAN ==================== */
        <group>
          {/* Lower Sculpted Body */}
          <mesh geometry={coupeBodyGeo} material={bodyMaterial} castShadow receiveShadow />

          {/* Swept Coupe Cabin */}
          <mesh geometry={coupeCabinGeo} material={bodyMaterial} castShadow receiveShadow />

          {/* Independent Panoramic / Gloss Black Roof Panel */}
          <mesh position={[0.02, 1.435, 0]} material={roofMaterial} castShadow receiveShadow>
            <boxGeometry args={[1.24, 0.05, 1.38]} />
          </mesh>

          {/* Interior Silhouette (visible when tint is Clear/Light, fades at 20%/5%) */}
          <group position={[-0.05, 1.0, 0]}>
            <mesh position={[0.25, 0.12, 0.34]}>
              <boxGeometry args={[0.38, 0.46, 0.4]} />
              <meshStandardMaterial color="#64748b" roughness={0.7} />
            </mesh>
            <mesh position={[0.25, 0.12, -0.34]}>
              <boxGeometry args={[0.38, 0.46, 0.4]} />
              <meshStandardMaterial color="#64748b" roughness={0.7} />
            </mesh>
            <mesh position={[-0.55, 0.12, 0]}>
              <boxGeometry args={[0.4, 0.44, 1.1]} />
              <meshStandardMaterial color="#64748b" roughness={0.7} />
            </mesh>
          </group>

          {/* Tinted Side Windows */}
          {[0.785, -0.785].map((zPos, idx) => (
            <group key={idx} position={[0, 0, zPos]}>
              <mesh position={[0.32, 1.15, 0]} material={glassMaterial}>
                <boxGeometry args={[0.92, 0.38, 0.03]} />
              </mesh>
              <mesh position={[-0.52, 1.15, 0]} material={glassMaterial}>
                <boxGeometry args={[0.7, 0.36, 0.03]} />
              </mesh>
              {/* Window Trim Surround (Chrome vs De-Chrome) */}
              <mesh position={[-0.08, 1.35, zPos > 0 ? 0.015 : -0.015]} material={trimMaterial}>
                <boxGeometry args={[1.64, 0.03, 0.022]} />
              </mesh>
              <mesh position={[-0.08, 0.96, zPos > 0 ? 0.015 : -0.015]} material={trimMaterial}>
                <boxGeometry args={[1.76, 0.03, 0.022]} />
              </mesh>
              {/* Glowing Cyan Glass Cut Outline */}
              <mesh position={[-0.08, 1.15, zPos > 0 ? 0.025 : -0.025]}>
                <boxGeometry args={[1.68, 0.41, 0.008]} />
                <meshStandardMaterial
                  ref={idx === 0 ? highlightPulseRef : undefined}
                  color="#38bdf8"
                  emissive="#22d3ee"
                  emissiveIntensity={highlightGlass ? 1.4 : 0}
                  transparent
                  opacity={highlightGlass ? 0.85 : 0}
                  wireframe
                />
              </mesh>
            </group>
          ))}

          {/* Front Windscreen */}
          <mesh
            position={[0.98, 1.18, 0]}
            rotation={[0, 0, 0.94]}
            material={frontWindscreenMaterial}
          >
            <boxGeometry args={[0.04, 0.9, 1.34]} />
          </mesh>

          {/* Fastback Rear Tinted Windscreen */}
          <mesh
            position={[-0.96, 1.18, 0]}
            rotation={[0, 0, -0.96]}
            material={glassMaterial}
          >
            <boxGeometry args={[0.04, 0.94, 1.34]} />
          </mesh>

          {/* Aero Front Splitter, Side Skirts & Rear Lip Spoiler (Body Kits!) */}
          <mesh position={[2.24, 0.25, 0]} castShadow>
            <boxGeometry args={[0.32, 0.045, 1.88]} />
            <meshStandardMaterial color="#090b10" roughness={0.18} metalness={0.65} />
          </mesh>
          <mesh position={[-2.2, 0.96, 0]} rotation={[0, 0, 0.14]} castShadow>
            <boxGeometry args={[0.2, 0.04, 1.54]} />
            <meshStandardMaterial color="#090b10" roughness={0.16} metalness={0.7} />
          </mesh>
          <mesh position={[-2.25, 0.3, 0]} castShadow>
            <boxGeometry args={[0.22, 0.12, 1.76]} />
            <meshStandardMaterial color="#090b10" roughness={0.22} metalness={0.65} />
          </mesh>

          {/* Front Grille Trim (De-Chrome reactive) */}
          <mesh position={[2.32, 0.52, 0]} material={trimMaterial}>
            <boxGeometry args={[0.05, 0.22, 0.94]} />
          </mesh>

          {/* Sharp LED DRL Headlight Signatures */}
          {[0.66, -0.66].map((zPos, i) => (
            <mesh key={i} position={[2.3, 0.67, zPos]} rotation={[0, 0, -0.15]}>
              <boxGeometry args={[0.05, 0.065, 0.42]} />
              <meshStandardMaterial
                color="#e0f2fe"
                emissive="#bae6fd"
                emissiveIntensity={2.6}
              />
            </mesh>
          ))}

          {/* Full-Width Crimson LED Taillight Bar */}
          <mesh position={[-2.32, 0.72, 0]}>
            <boxGeometry args={[0.05, 0.065, 1.62]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#dc2626"
              emissiveIntensity={2.3}
            />
          </mesh>

          {/* 4 Sport Alloy Wheels */}
          <WheelAssembly position={[1.42, 0.39, 0.88]} radius={0.39} width={0.29} deChrome={deChrome} />
          <WheelAssembly position={[1.42, 0.39, -0.88]} radius={0.39} width={0.29} deChrome={deChrome} />
          <WheelAssembly position={[-1.4, 0.39, 0.88]} radius={0.39} width={0.29} deChrome={deChrome} />
          <WheelAssembly position={[-1.4, 0.39, -0.88]} radius={0.39} width={0.29} deChrome={deChrome} />
        </group>
      )}
    </group>
  );
}
