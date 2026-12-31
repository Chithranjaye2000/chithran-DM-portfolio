"use client";
import { Canvas, extend, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { DoubleSide, type Mesh } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const BeveledBox = extend(RoundedBoxGeometry);
const vertexShader = `
  varying vec3 n;
  varying vec3 local;
  void main() {
    n = normalMatrix * normal;
    local = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

// Procedural studio reflections keep the glass in one canvas without an
// environment download or a full-scene transmission render on every frame.
const studio = `
  varying vec3 n;
  varying vec3 local;
  float flare(float x, float w) { return exp(-x*x/w); }
  const vec3 eye = vec3(0., 0., -1.);
  const vec3 blue = vec3(.10, .58, 1.);
  const vec3 purple = vec3(.57, .10, 1.);
`;

const gloss =
  studio +
  `
  void main() {
    vec3 N = normalize(n);
    vec3 r = reflect(eye, N);
    vec3 v = refract(eye, N, .68);
    float f = pow(1. - abs(N.z), 2.);
    float sheet = dot(v, normalize(vec3(1., .55, .08)));
    float stripe = dot(r, normalize(vec3(-.65, 1., .34)));
    vec3 tint = mix(purple, blue, .10 + .76 * flare(sheet - .15, .065));
    vec3 body = tint * (.21 + .62 * flare(sheet + .2, .16) + .32 * flare(r.z - .95, .07));
    vec3 edge = mix(purple, blue, smoothstep(-.65, .75, r.x)) * (.95*f + .35*flare(r.z + .51, .042));
    vec3 light = vec3(.78, .73, 1.) * (.75*flare(stripe - .64, .012) + .16*flare(stripe + .72, .04) + .32*f);
    gl_FragColor = vec4(body + edge + light, 1.);
  }
`;

const glass =
  studio +
  `
  void main() {
    vec3 N = normalize(n);
    vec3 r = reflect(eye, N);
    float rim = pow(1. - abs(N.z), 2.);
    float glint = pow(max(0., dot(r, normalize(vec3(-.6, .76, .24)))), 18.);
    float band = flare(r.y + .25*r.x - .73, .014);
    #ifdef CUBE
      vec3 q = abs(local);
      float edge = max(min(q.x, q.y), min(q.z, max(q.x, q.y)));
      float bevel = smoothstep(.40, .49, edge);
      vec3 tint = mix(purple, blue, .5 + .5*N.x);
      vec3 color = tint * (.76 + .35*N.y + .42*local.y) + .45*bevel;
      float alpha = .32 + .5*bevel + .2*rim;
    #else
      float caustic = flare(N.y + .70 - .24*N.x, .025) * smoothstep(.0, .65, N.z);
      vec3 tint = mix(vec3(.23, .16, .85), blue, .5 + .5*N.x);
      vec3 color = tint*(.74 + .34*N.y) + vec3(.1, .64, 1.)*caustic;
      float alpha = .34 + .58*rim + .45*caustic;
    #endif
    vec3 light = vec3(.77, .94, 1.) * (glint + .36*band + rim);
    gl_FragColor = vec4(color + light, min(1., alpha + glint + .28*band));
  }
`;

function Shapes() {
  const ring = useRef<Mesh>(null);
  const sphere = useRef<Mesh>(null);
  const cube = useRef<Mesh>(null);
  const elapsed = useRef(0);

  useFrame(({ size: { width, height } }, delta) => {
    if (!ring.current || !sphere.current || !cube.current) return;
    // Retain phase when the frame loop is suspended and its clock resets.
    elapsed.current += Math.min(delta, 0.05);
    const t = elapsed.current;
    const a = t * 0.88,
      b = t * 0.72 + 2.1,
      c = t * 1.04 + 4.2;
    const lift = width * 0.014;
    ring.current.position.set(
      -width * 0.34,
      height * 0.32 + lift * Math.sin(a),
      6,
    );
    ring.current.scale.setScalar(width * 0.057);
    ring.current.rotation.set(
      0.61 + 0.16 * Math.sin(a),
      0.63 + 0.16 * Math.cos(a),
      0.55 + t * 0.14,
    );
    sphere.current.position.set(
      width * 0.35,
      height * 0.25 + lift * Math.sin(b),
      -12,
    );
    sphere.current.scale.setScalar(width * 0.045);
    sphere.current.rotation.set(
      0.22 * Math.sin(b),
      t * 0.13,
      0.2 * Math.cos(b),
    );
    cube.current.position.set(
      -width * 0.36,
      -height * 0.34 + lift * Math.sin(c),
      14,
    );
    cube.current.scale.setScalar(width * 0.069);
    cube.current.rotation.set(
      0.45 + 0.14 * Math.sin(c),
      0.68 + 0.25 * Math.sin(t * 0.7),
      -0.22 + 0.14 * Math.cos(c),
      "YXZ",
    );
  });

  return (
    <>
      <mesh ref={ring}>
        <torusGeometry args={[1, 0.325, 40, 88]} />
        <shaderMaterial vertexShader={vertexShader} fragmentShader={gloss} />
      </mesh>
      <mesh ref={sphere}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={glass}
          transparent
        />
      </mesh>
      <mesh ref={cube}>
        <BeveledBox args={[1, 1, 1, 4, 0.09]} />
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={glass}
          defines={{ CUBE: 1 }}
          transparent
          side={DoubleSide}
        />
      </mesh>
    </>
  );
}

export default function Ring({
  active,
  show,
}: {
  active: boolean;
  show: (v: boolean) => void;
}) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 150], near: 1, far: 300 }}
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl }) => {
        show(true);
        gl.domElement.addEventListener("webglcontextlost", () => show(false));
        gl.domElement.addEventListener("webglcontextrestored", () =>
          show(true),
        );
      }}
    >
      <Shapes />
    </Canvas>
  );
}
