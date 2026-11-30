import { Suspense, useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";

/**
 * A badge or sticker as a solid 3D object you can spin. The artwork is stacked in thin layers:
 * the front and back show it in full colour, and the darker layers between them form the edge,
 * so any shape (medallion, ribbon, speech bubble) gets real thickness without a custom model.
 * This module pulls in three.js, so it is only loaded when someone opens a badge.
 */
const LAYERS = 30;
const DEPTH = 0.16;

type Spin = { rotX: number; rotY: number; vel: number; dragging: boolean; auto: number };

function Medallion({ name, spin }: { name: string; spin: RefObject<Spin> }) {
  const texture = useLoader(THREE.TextureLoader, `/images/stickers/${name}-408.webp`);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const group = useRef<THREE.Group>(null);

  const { geometry, face, edge } = useMemo(
    () => ({
      geometry: new THREE.PlaneGeometry(2.5, 2.5),
      face: new THREE.MeshStandardMaterial({ map: texture, alphaTest: 0.5, roughness: 0.32, metalness: 0.08 }),
      edge: new THREE.MeshStandardMaterial({
        map: texture,
        alphaTest: 0.5,
        color: "#7a7a7a",
        roughness: 0.45,
        metalness: 0.25,
        side: THREE.DoubleSide,
      }),
    }),
    [texture],
  );
  useEffect(() => () => [geometry, face, edge].forEach((x) => x.dispose()), [geometry, face, edge]);

  useFrame((_, dt) => {
    const s = spin.current;
    const g = group.current;
    if (!g) return;
    if (!s.dragging) {
      s.rotY += s.vel * dt;
      // Momentum from a flick eases back to a slow idle turn.
      s.vel = THREE.MathUtils.lerp(s.vel, s.auto, Math.min(1, dt * 1.6));
      s.rotX = THREE.MathUtils.lerp(s.rotX, 0.08, Math.min(1, dt * 2));
    }
    g.rotation.set(s.rotX, s.rotY, 0);
  });

  return (
    <group ref={group}>
      {Array.from({ length: LAYERS }, (_, i) => {
        const front = i === 0;
        const back = i === LAYERS - 1;
        return (
          <mesh
            key={i}
            geometry={geometry}
            material={front || back ? face : edge}
            position={[0, 0, DEPTH / 2 - (i / (LAYERS - 1)) * DEPTH]}
            // The back layer faces the other way, so the artwork reads correctly from behind.
            rotation={[0, back ? Math.PI : 0, 0]}
          />
        );
      })}
    </group>
  );
}

export default function Badge3D({ name, label, active }: { name: string; label: string; active: boolean }) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spin = useRef<Spin>({ rotX: 0.08, rotY: -0.6, vel: reduced ? 0 : 3.2, dragging: false, auto: reduced ? 0 : 0.45 });
  const last = useRef({ x: 0, y: 0, t: 0 });

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    spin.current.dragging = true;
    spin.current.vel = 0;
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (!s.dragging) return;
    const dx = e.clientX - last.current.x;
    const dy = e.clientY - last.current.y;
    const dt = Math.max(1, e.timeStamp - last.current.t) / 1000;
    s.rotY += dx * 0.012;
    s.rotX = THREE.MathUtils.clamp(s.rotX + dy * 0.008, -0.7, 0.7);
    s.vel = THREE.MathUtils.clamp((dx * 0.012) / dt, -14, 14);
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onPointerUp = () => {
    spin.current.dragging = false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (e.key === "ArrowLeft") s.vel -= 4;
    else if (e.key === "ArrowRight") s.vel += 4;
    else if (e.key === "ArrowUp") s.rotX = Math.max(-0.7, s.rotX - 0.2);
    else if (e.key === "ArrowDown") s.rotX = Math.min(0.7, s.rotX + 0.2);
    else return;
    e.preventDefault();
  };

  return (
    <div
      role="img"
      aria-label={`${label}, in 3D. Drag, or use the arrow keys, to turn it.`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="size-full cursor-grab touch-none rounded-3xl active:cursor-grabbing"
    >
      <Canvas
        flat
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.4], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[2.5, 3, 4]} intensity={2.4} />
        <directionalLight position={[-3, -1.5, -3]} intensity={1.2} />
        <Suspense fallback={null}>
          <Medallion name={name} spin={spin} />
        </Suspense>
      </Canvas>
    </div>
  );
}
