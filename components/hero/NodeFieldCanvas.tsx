"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { HeroFallback } from "./HeroFallback";

/*
  Procedural node-field — the hero's "hint of 3D" signature.

  Performance contract (this is the whole point):
  • EXACTLY two draw calls: one THREE.Points for the nodes, one THREE.LineSegments
    for the connections. No per-node meshes. Parallax/scroll = a single group
    transform, so it adds no draw calls.
  • All geometry is generated in code (no GLTF, no downloaded textures — the round
    dot is a 64px in-memory CanvasTexture).
  • dpr capped at [1, 1.5]; drei <PerformanceMonitor> drops it to 1 if fps sags.
  • The rAF loop is fully stopped (frameloop="never") whenever the hero is
    scrolled out of view OR the tab is hidden.
  This file is loaded via next/dynamic(ssr:false), so three.js is its own chunk
  and never ships in the initial payload (and never loads at all on mobile, where
  the static fallback is used instead).
*/

const COUNT = 110;
const SPREAD: [number, number, number] = [16, 9, 5];
const LINK_DIST = 4.2;
const MAX_DEGREE = 3;

// Palette (kept in sync with the design tokens).
const C_BONE = new THREE.Color("#e8e6e1");
const C_GRAPHITE = new THREE.Color("#8a909b");
const C_SIGNAL = new THREE.Color("#f2b441");

function makeDotTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.45, "rgba(255,255,255,0.55)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function Field() {
  const groupRef = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);

  // Build everything once. Deterministic enough; varied per index.
  const built = useMemo(() => {
    const base = new Float32Array(COUNT * 3);
    const live = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const phase = new Float32Array(COUNT);
    const speed = new Float32Array(COUNT);
    const amp = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const x = (Math.random() * 2 - 1) * SPREAD[0];
      const y = (Math.random() * 2 - 1) * SPREAD[1];
      const z = (Math.random() * 2 - 1) * SPREAD[2];
      base[ix] = live[ix] = x;
      base[ix + 1] = live[ix + 1] = y;
      base[ix + 2] = live[ix + 2] = z;
      phase[i] = Math.random() * Math.PI * 2;
      speed[i] = 0.2 + Math.random() * 0.3;
      amp[i] = 0.18 + Math.random() * 0.32;

      // ~14% of nodes are signal-amber "data pulses"; rest bone/graphite.
      const roll = Math.random();
      const col = roll < 0.14 ? C_SIGNAL : roll < 0.55 ? C_BONE : C_GRAPHITE;
      colors[ix] = col.r;
      colors[ix + 1] = col.g;
      colors[ix + 2] = col.b;
    }

    // Precompute edges between nearby nodes, capped per node so the network
    // stays sparse and the line buffer stays small.
    const edges: number[] = [];
    const degree = new Int8Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      if (degree[i] >= MAX_DEGREE) continue;
      for (let j = i + 1; j < COUNT; j++) {
        if (degree[i] >= MAX_DEGREE) break;
        if (degree[j] >= MAX_DEGREE) continue;
        const dx = base[i * 3] - base[j * 3];
        const dy = base[i * 3 + 1] - base[j * 3 + 1];
        const dz = base[i * 3 + 2] - base[j * 3 + 2];
        if (dx * dx + dy * dy + dz * dz < LINK_DIST * LINK_DIST) {
          edges.push(i, j);
          degree[i]++;
          degree[j]++;
        }
      }
    }

    const sprite = makeDotTexture();

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(live, 3));
    pointsGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const pointsMat = new THREE.PointsMaterial({
      size: 0.42,
      map: sprite,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    const linePos = new Float32Array((edges.length / 2) * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#aeb3bb"),
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    });

    return {
      base,
      live,
      phase,
      speed,
      amp,
      edges,
      pointsGeo,
      pointsMat,
      lineGeo,
      lineMat,
      linePos,
      sprite,
    };
  }, []);

  // Pointer + scroll listeners (passive, window-level — the canvas itself is
  // pointer-events:none so it never blocks the hero CTAs).
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX / window.innerWidth - 0.5;
      pointer.current.y = e.clientY / window.innerHeight - 0.5;
    };
    const onScroll = () => {
      scroll.current = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Dispose GPU resources on unmount (we created them imperatively).
  useEffect(() => {
    const b = built;
    return () => {
      b.pointsGeo.dispose();
      b.lineGeo.dispose();
      b.pointsMat.dispose();
      b.lineMat.dispose();
      b.sprite.dispose();
    };
  }, [built]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const { base, live, phase, speed, amp, edges, linePos } = built;

    // Cheap per-node drift.
    for (let i = 0; i < COUNT; i++) {
      const ix = i * 3;
      const s = speed[i];
      const p = phase[i];
      const a = amp[i];
      live[ix] = base[ix] + Math.sin(t * s + p) * a;
      live[ix + 1] = base[ix + 1] + Math.cos(t * s * 0.9 + p) * a;
      live[ix + 2] = base[ix + 2] + Math.sin(t * s * 0.7 + p * 1.3) * a * 0.6;
    }
    built.pointsGeo.attributes.position.needsUpdate = true;

    // Rebuild the line buffer from the (already-updated) node positions.
    for (let e = 0; e < edges.length; e += 2) {
      const a = edges[e] * 3;
      const b = edges[e + 1] * 3;
      const o = (e / 2) * 6;
      linePos[o] = live[a];
      linePos[o + 1] = live[a + 1];
      linePos[o + 2] = live[a + 2];
      linePos[o + 3] = live[b];
      linePos[o + 4] = live[b + 1];
      linePos[o + 5] = live[b + 2];
    }
    built.lineGeo.attributes.position.needsUpdate = true;

    // Parallax (lerp toward pointer) + scroll fade/lift.
    const g = groupRef.current;
    if (g) {
      g.rotation.y += (pointer.current.x * 0.4 - g.rotation.y) * 0.04;
      g.rotation.x += (-pointer.current.y * 0.28 - g.rotation.x) * 0.04;
      const prog = scroll.current;
      g.position.y = prog * 3;
      const fade = Math.max(0, 1 - prog * 1.15);
      built.pointsMat.opacity = fade;
      built.lineMat.opacity = 0.12 * fade;
    }
  });

  return (
    <group ref={groupRef}>
      <points geometry={built.pointsGeo} material={built.pointsMat} />
      <lineSegments geometry={built.lineGeo} material={built.lineMat} />
    </group>
  );
}

export default function NodeFieldCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useRef(true);
  const [active, setActive] = useState(true);
  const [dpr, setDpr] = useState(1.5);
  // Runtime WebGL context loss (GPU-process crash, driver reset) fires an event
  // rather than throwing, so the error boundary can't see it — handle it here by
  // swapping to the static fallback instead of leaving a frozen canvas.
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) return <HeroFallback />;

  // Stop the render loop entirely when off-screen or tab-hidden.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const update = () => setActive(inView.current && !document.hidden);
    const io = new IntersectionObserver(
      ([entry]) => {
        inView.current = entry.isIntersecting;
        update();
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={dpr}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 18], fov: 50 }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener(
            "webglcontextlost",
            (e) => {
              e.preventDefault(); // let three release cleanly, then fall back
              setContextLost(true);
            },
            { once: true },
          );
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} />
        <Field />
      </Canvas>
    </div>
  );
}
