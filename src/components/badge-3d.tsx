import { Suspense, useEffect, useMemo, useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * A badge or sticker as a solid, glossy 3D object you can spin. Its outline (traced from the artwork
 * by scripts/optimize-images.mjs) is extruded with a rounded bevel, the artwork is printed on the
 * front and back under a clear coat, and a studio environment gives it real reflections.
 * This module pulls in three.js, so it is only loaded when someone opens a badge.
 */
const SIZE = 2.5; // world units across the 408px artwork
const DEPTH = 0.1;
const BEVEL = 0.045;
const AUTO_SPEED = 0.6; // radians per second, about one turn every 10s
const TILT = 0.12;

type Shape = { rim: string; symmetric: boolean; shapes: number[][][] };
type Spin = { rotX: number; rotY: number; vel: number; dir: number; dragging: boolean; auto: boolean };

function buildGeometry({ shapes }: Shape) {
  const points = (ring: number[]) => Array.from({ length: ring.length / 2 }, (_, i) => new THREE.Vector2(ring[i * 2] * SIZE, ring[i * 2 + 1] * SIZE));
  const list = shapes.map(([outer, ...holes]) => {
    const shape = new THREE.Shape(points(outer));
    shape.holes = holes.map((h) => new THREE.Path(points(h)));
    return shape;
  });
  const extruded = new THREE.ExtrudeGeometry(list, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL * 0.7,
    bevelSegments: 6,
    curveSegments: 1,
  });
  extruded.translate(0, 0, -DEPTH / 2);
  // Smooth shading around the rounded edge, but keep the crease where it meets the flat faces.
  const geometry = toCreasedNormals(extruded, Math.PI / 5);

  // Print the artwork straight on from the front. On the back it is mirrored, so a symmetric
  // medal reads correctly when it turns around, like a two-sided enamel pin.
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) / SIZE + 0.5;
    uv.setXY(i, pos.getZ(i) < 0 ? 1 - u : u, pos.getY(i) / SIZE + 0.5);
  }
  uv.needsUpdate = true;

  // For each piece, ExtrudeGeometry adds the flat faces as material 0 (the back's triangles first)
  // and the edge as material 1. Give the backs material 2, so they can look different.
  const groups = geometry.groups.slice();
  geometry.clearGroups();
  for (const { start, count, materialIndex } of groups) {
    if (materialIndex !== 0) {
      geometry.addGroup(start, count, materialIndex);
      continue;
    }
    let split = start;
    while (split < start + count && pos.getZ(split) < 0) split += 3;
    geometry.addGroup(start, split - start, 2);
    geometry.addGroup(split, start + count - split, 0);
  }
  return geometry;
}

/** A soft studio (light boxes in a white room) for the clear coat and metal edge to reflect. */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.03).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.9;
    return () => {
      scene.environment = null;
      env.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Medallion({ name, spin }: { name: string; spin: RefObject<Spin> }) {
  const texture = useLoader(THREE.TextureLoader, `/images/stickers/${name}-408.webp`);
  const json = useLoader(THREE.FileLoader, `/images/stickers/${name}-shape.json`) as string;
  const gl = useThree((s) => s.gl);
  const group = useRef<THREE.Group>(null);

  const { geometry, face, rim, symmetric } = useMemo(() => {
    const shape: Shape = JSON.parse(json);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());

    const rimColor = new THREE.Color(shape.rim);
    const hsl = rimColor.getHSL({ h: 0, s: 0, l: 0 });
    const white = hsl.s < 0.1 && hsl.l > 0.85;
    // Coloured badges get a polished metal edge in their own colour; white stickers a pearly one.
    if (!white) rimColor.offsetHSL(0, 0.05, -0.12);
    return {
      symmetric: shape.symmetric,
      geometry: buildGeometry(shape),
      face: new THREE.MeshPhysicalMaterial({ map: texture, roughness: 0.48, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.1 }),
      rim: new THREE.MeshPhysicalMaterial({
        color: rimColor,
        roughness: white ? 0.3 : 0.2,
        metalness: white ? 0.1 : 0.75,
        clearcoat: 0.8,
        clearcoatRoughness: 0.12,
      }),
    };
  }, [json, texture, gl]);
  useEffect(() => () => [geometry, face, rim].forEach((x) => x.dispose()), [geometry, face, rim]);

  useFrame((_, delta) => {
    const s = spin.current;
    const g = group.current;
    if (!g) return;
    // A long frame (a background tab, a slow phone) must not make it jump.
    const dt = Math.min(delta, 1 / 30);
    if (!s.dragging) {
      // After a flick, momentum eases into the slow turn, carrying on in the same direction.
      const target = s.auto ? s.dir * AUTO_SPEED : 0;
      s.vel = THREE.MathUtils.damp(s.vel, target, 1.4, dt);
      s.rotY += s.vel * dt;
      s.rotX = THREE.MathUtils.damp(s.rotX, TILT, 2.5, dt);
    }
    // Spin about its own upright axis, then tilt the whole thing toward the viewer, so the turn stays steady.
    g.rotation.set(s.rotX, s.rotY, 0);
  });

  // Front, edge, back. A sticker's back is plain backing; a symmetric medal shows its artwork.
  return (
    <group ref={group}>
      <mesh geometry={geometry} material={[face, rim, symmetric ? face : rim]} />
    </group>
  );
}

export default function Badge3D({
  name,
  label,
  active,
  paused = false,
}: {
  name: string;
  label: string;
  active: boolean;
  /** Stops the slow turn (WCAG 2.2.2); dragging and the arrow keys still work. */
  paused?: boolean;
}) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const spin = useRef<Spin>({ rotX: TILT, rotY: -0.5, vel: 0, dir: 1, dragging: false, auto: !reduced && !paused });
  useEffect(() => {
    spin.current.auto = !reduced && !paused;
  }, [reduced, paused]);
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
    const dt = Math.max(8, e.timeStamp - last.current.t) / 1000;
    s.rotY += dx * 0.012;
    s.rotX = THREE.MathUtils.clamp(s.rotX + dy * 0.008, -0.6, 0.6);
    s.vel = THREE.MathUtils.clamp((dx * 0.012) / dt, -12, 12);
    last.current = { x: e.clientX, y: e.clientY, t: e.timeStamp };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = spin.current;
    s.dragging = false;
    // A drag that stopped before release leaves no momentum.
    if (e.timeStamp - last.current.t > 80) s.vel = 0;
    if (Math.abs(s.vel) > 0.2) s.dir = Math.sign(s.vel);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const s = spin.current;
    if (e.key === "ArrowLeft") s.vel -= 4;
    else if (e.key === "ArrowRight") s.vel += 4;
    else if (e.key === "ArrowUp") s.rotX = Math.max(-0.6, s.rotX - 0.2);
    else if (e.key === "ArrowDown") s.rotX = Math.min(0.6, s.rotX + 0.2);
    else return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") s.dir = Math.sign(s.vel) || s.dir;
    e.preventDefault();
  };

  return (
    <div
      role="img"
      aria-label={`${label}, in 3D. Drag, or use the arrow keys, to turn it.`}
      tabIndex={0}
      onPointerDown={onPointerDown}
      // A tap or click spins it without focusing it, so no focus ring appears; the keyboard can still Tab here.
      onMouseDown={(e) => e.preventDefault()}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      className="size-full cursor-grab touch-none rounded-3xl active:cursor-grabbing"
    >
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 4.1], fov: 40 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, powerPreference: "high-performance" }}
      >
        <Studio />
        {/* A key light for a crisp glint as it turns, and a cool fill from below. */}
        <directionalLight position={[2.5, 3.5, 4]} intensity={1.9} />
        <directionalLight position={[-3, -2, 2]} intensity={0.35} color="#dfe6ff" />
        <Suspense fallback={null}>
          <Medallion name={name} spin={spin} />
        </Suspense>
      </Canvas>
    </div>
  );
}
