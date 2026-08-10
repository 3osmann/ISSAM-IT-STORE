"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Physics, RigidBody, BallCollider, CylinderCollider, type RapierRigidBody } from "@react-three/rapier";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export type TechStack3DItem = {
  id: string;
  name: string;
  image: string;
  isActive: boolean;
  sortOrder: number;
};

type Props = {
  items: TechStack3DItem[];
  title: string;
  subtitle: string;
};

const MAX_SPHERES = 40;
const SCALES = [0.6, 0.75, 0.9, 1, 1.15];
const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

/** Rasterize a logo over a dark radial gradient so it renders as a glowing 3D badge. */
function loadLogoTexture(url: string): Promise<THREE.CanvasTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 512;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("no 2d context");
        const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.08, size / 2, size / 2, size * 0.55);
        grad.addColorStop(0, "#2a2a45");
        grad.addColorStop(0.6, "#16162b");
        grad.addColorStop(1, "#0b0b16");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        const target = size * 0.72;
        const s = Math.min(target / img.width, target / img.height);
        const w = img.width * s;
        const h = img.height * s;
        ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        resolve(tex);
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error(`Failed to load ${url}`));
    img.src = url;
  });
}

function LogoSphere({
  texture,
  scale,
  position,
  isActive,
}: {
  texture: THREE.Texture;
  scale: number;
  position: [number, number, number];
  isActive: boolean;
}) {
  const api = useRef<RapierRigidBody>(null);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: texture,
        color: "#ffffff",
        emissive: "#ffffff",
        emissiveMap: texture,
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.8,
        clearcoat: 0.1,
      }),
    [texture]
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((_state, delta) => {
    if (!isActive) return;
    delta = Math.min(0.1, delta);
    const body = api.current;
    if (!body) return;
    const vec = new THREE.Vector3();
    vec.copy(body.translation()).normalize().multiplyScalar(1);
    body.applyImpulse(
      {
        x: vec.x * -40 * delta * scale,
        y: vec.y * -120 * delta * scale,
        z: vec.z * -40 * delta * scale,
      },
      true
    );
  });

  return (
    <RigidBody
      ref={api}
      position={position}
      colliders={false}
      linearDamping={0.8}
      angularDamping={0.3}
      friction={0.2}
    >
      <BallCollider args={[scale]} />
      <CylinderCollider rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 1.2 * scale]} args={[0.15 * scale, 0.28 * scale]} />
      <mesh castShadow receiveShadow scale={scale} geometry={sphereGeometry} material={material} rotation={[0.3, 1, 1]} />
    </RigidBody>
  );
}

function Pointer({ isActive }: { isActive: boolean }) {
  const ref = useRef<RapierRigidBody>(null);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer, viewport }) => {
    if (!isActive) return;
    vec.lerp(
      new THREE.Vector3((pointer.x * viewport.width) / 2, (pointer.y * viewport.height) / 2, 0),
      0.2
    );
    ref.current?.setNextKinematicTranslation(vec);
  });

  return (
    <RigidBody ref={ref} position={[100, 100, 100]} type="kinematicPosition" colliders={false}>
      <BallCollider args={[2]} />
    </RigidBody>
  );
}

export function TechStackGrid({ items }: { items: TechStack3DItem[] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
      {items.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-2.5 rounded-2xl border bg-card px-4 py-3 shadow-soft transition-transform hover:-translate-y-1 hover:shadow-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={t.image} alt={t.name} loading="lazy" className="h-8 w-8 object-contain" />
          <span className="text-sm font-semibold">{t.name}</span>
        </div>
      ))}
    </div>
  );
}

export default function TechStack3D({ items, title, subtitle }: Props) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [textures, setTextures] = useState<THREE.CanvasTexture[]>([]);
  const [failed, setFailed] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  const list = useMemo(() => items.slice(0, MAX_SPHERES), [items]);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(Boolean(c.getContext("webgl") || c.getContext("experimental-webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  useEffect(() => {
    if (reduced) return;
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setActive(true);
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!list.length) return;
    let cancelled = false;
    Promise.all(list.map((i) => loadLogoTexture(i.image)))
      .then((ts) => {
        if (!cancelled) setTextures(ts);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [list]);

  const spawns = useMemo(
    () =>
      list.map(() => ({
        scale: SCALES[Math.floor(Math.random() * SCALES.length)],
        position: [Math.random() * 24 - 12, Math.random() * 28 - 20, Math.random() * 24 - 16] as [
          number,
          number,
          number
        ],
      })),
    [list]
  );

  const ready = textures.length === list.length && list.length > 0 && webgl !== false;
  const fallback = failed || webgl === false;

  return (
    <div ref={sectionRef} className="tech-stack-3d w-full">
      <div className="mb-10 text-center">
        <h2 className="font-heading text-3xl font-bold tracking-tight">{title}</h2>
        {subtitle ? (
          <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">{subtitle}</p>
        ) : null}
      </div>

      {fallback || !ready ? (
        <TechStackGrid items={list} />
      ) : (
        <div className="relative mx-auto h-[62vh] min-h-[440px] w-full max-w-5xl overflow-hidden rounded-3xl">
          <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary/5 via-background to-accent/5" />
          <Canvas
            shadows
            dpr={[1, 2]}
            gl={{ alpha: true, stencil: false, depth: false, antialias: false, powerPreference: "high-performance" }}
            camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
            onCreated={(state) => (state.gl.toneMappingExposure = 1.5)}
          >
            <ambientLight intensity={1} />
            <spotLight position={[20, 20, 25]} penumbra={1} angle={0.2} color="white" castShadow />
            <directionalLight position={[0, 5, -4]} intensity={2} />
            <Physics gravity={[0, 0, 0]}>
              <Pointer isActive={active} />
              {list.map((item, i) => (
                <LogoSphere
                  key={item.id}
                  texture={textures[i]}
                  scale={spawns[i].scale}
                  position={spawns[i].position}
                  isActive={active}
                />
              ))}
            </Physics>
          </Canvas>
        </div>
      )}
    </div>
  );
}
