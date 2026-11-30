import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Three lanes of cobalt dots flowing along a gentle wave, like footsteps on the app's
 * Today path. Dots grow as they travel, echoing the logo. Kept deliberately light:
 * one instanced mesh, unlit material, no post-processing, and the render loop stops
 * whenever the canvas is off screen or the tab is hidden.
 */
const LANES = 3;
const PER_LANE = 64;
const COUNT = LANES * PER_LANE;

function readAccent() {
  const value = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim();
  return new THREE.Color(value || "#2b4bff");
}

function Trail({ color }: { color: THREE.Color }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const m = mesh.current;
    if (!m) return;
    for (let lane = 0; lane < LANES; lane++) {
      for (let i = 0; i < PER_LANE; i++) {
        // u runs 0 → 1 along the lane and loops, so the dots keep walking forward.
        const u = (i / PER_LANE + t * 0.025 + lane * 0.13) % 1;
        const x = (u - 0.5) * 13 + 3;
        const y = Math.sin(u * Math.PI * 2.2 + t * 0.35 + lane * 0.9) * 1.25 + (lane - 1) * 1.35;
        const z = Math.cos(u * Math.PI * 1.6 + lane) * 1.4 - lane * 0.8;
        // Grow toward the end of the trail, and fade in/out at both ends.
        const edge = Math.min(u / 0.12, (1 - u) / 0.08, 1);
        const s = (0.035 + 0.11 * u * u) * edge;
        dummy.position.set(x, y, z);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        m.setMatrixAt(lane * PER_LANE + i, dummy.matrix);
      }
    }
    m.instanceMatrix.needsUpdate = true;

    // Ease gently toward the pointer for a little parallax.
    const g = group.current;
    if (g) {
      g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, state.pointer.x * 0.25, 0.04);
      g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, -state.pointer.y * 0.15, 0.04);
    }
  });

  return (
    <group ref={group} rotation={[0.1, 0, -0.18]}>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 14, 14]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} />
      </instancedMesh>
    </group>
  );
}

export default function HeroScene() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [color, setColor] = useState(readAccent);

  // Pause rendering when off screen or when the tab is in the background.
  useEffect(() => {
    let onScreen = true;
    const update = () => setActive(onScreen && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    if (wrapper.current) io.observe(wrapper.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  // Follow light/dark changes so the dots always match the page's accent color.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setColor(readAccent());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return (
    <div ref={wrapper} className="absolute inset-0 animate-in fade-in duration-1000">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 9], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        aria-hidden="true"
      >
        <Trail color={color} />
      </Canvas>
    </div>
  );
}
