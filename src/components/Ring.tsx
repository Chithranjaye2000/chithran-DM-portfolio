"use client";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
function Torus() {
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.elapsedTime;
    mesh.current.rotation.set(
      0.56 + 0.14 * Math.sin(t * 0.6),
      0.55 + Math.cos(t * 0.4) * 0.12,
      0.55 + t * 0.15,
    );
  });
  return (
    <mesh ref={mesh}>
      <torusGeometry args={[1, 0.325, 48, 112]} />
      <shaderMaterial
        vertexShader={`varying vec3 n; varying vec3 p;
   void main(){n=normalize(normalMatrix*normal);p=(modelViewMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*vec4(p,1.);}`}
        fragmentShader={`varying vec3 n; varying vec3 p;
   float flare(float x,float w){return exp(-x*x/w);}
   void main(){
    vec3 N=normalize(n),eye=normalize(p),r=reflect(eye,N),v=refract(eye,N,.68);
    float f=pow(1.-abs(dot(eye,N)),2.);
    vec3 blue=vec3(.11,.53,1.),purple=vec3(.58,.085,1.);
    float sheet=dot(v,normalize(vec3(1.,.55,.08)));
    float stripe=dot(r,normalize(vec3(-.65,1.,.34)));
    vec3 tint=mix(purple,blue,.17+.79*flare(sheet-.15,.065));
    vec3 transmitted=tint*(.22+.58*flare(sheet+.2,.16)+.32*flare(r.z-.95,.07));
    vec3 edge=mix(purple,blue,smoothstep(-.65,.75,r.x))*(.95*f+.35*flare(r.z+.51,.042));
    vec3 light=vec3(.59,.64,1.)*(.58*flare(stripe-.64,.019)+.16*flare(stripe+.72,.04)+.25*f);
    gl_FragColor=vec4(transmitted+edge+light,.96);
   }`}
      />
    </mesh>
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
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      camera={{ position: [0, 0, 4.4], fov: 38 }}
      onCreated={() => show(true)}
      fallback={<div className="ring-fallback" />}
    >
      <Torus />
    </Canvas>
  );
}
