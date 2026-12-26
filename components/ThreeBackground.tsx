'use client';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Effect = 'none' | 'aurora' | 'particles' | 'snow' | 'rain' | 'stars' | 'hearts' | 'waves';

const auroraFrag = `
uniform float t; uniform vec3 color; uniform vec2 res; uniform float wave;
float band(vec2 p, float off, float slope, float w, float sp){
  float y = off + slope*p.x + sin(p.x*2.1 + t*sp)*.09 + sin(p.x*4.3 - t*sp*.7)*.035*(1.+wave*2.);
  return exp(-pow((p.y-y)/w,2.));
}
void main(){
  vec2 p = gl_FragCoord.xy/res; p.x *= res.x/res.y;
  float a = band(p, .48, .30, .11, .22) + band(p, -.12, .34, .14, .17)*.95 + band(p, .50, .30, .032, .3)*.45 + band(p,-.08,.33,.04,.26)*.35;
  float fade = smoothstep(1.75,.45, distance(p, vec2(res.x/res.y*.5,.55)));
  vec3 c = color*a*.62*fade + color*.06*fade;
  c += fract(sin(dot(gl_FragCoord.xy, vec2(12.9898,78.233)))*43758.5453)/255.;
  gl_FragColor = vec4(c, clamp(a*fade+.06,0.,1.));
}`;

function sprite(kind: Effect) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!; g.fillStyle = '#fff';
  if (kind === 'hearts') { g.font = '56px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('♥', 32, 34); }
  else if (kind === 'rain') g.fillRect(31, 2, 2.5, 60);
  else { const r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  return new THREE.CanvasTexture(c);
}

/** GPU background. Falls back to the CSS gradient underneath when WebGL is unavailable. */
export default function ThreeBackground({ effect = 'aurora', color = '#2f6df6', className = '' }: { effect?: Effect; color?: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = ref.current;
    if (!host || effect === 'none') return;
    let renderer: THREE.WebGLRenderer;
    try {
      const probe = document.createElement('canvas');
      if (!probe.getContext('webgl2')) return;
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    } catch { return; }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    host.appendChild(renderer.domElement);
    host.dataset.webgl = 'on';
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10); camera.position.z = 1;
    const shader = effect === 'aurora' || effect === 'waves';
    const uniforms = { t: { value: 8 }, color: { value: new THREE.Color(color) }, res: { value: new THREE.Vector2(1, 1) }, wave: { value: effect === 'waves' ? 1 : 0 } };
    let geo: THREE.BufferGeometry, mat: THREE.Material, tex: THREE.Texture | undefined;
    let speeds: number[] = [];
    const count = { particles: 90, snow: 160, rain: 220, stars: 260, hearts: 46 }[effect as 'snow'] ?? 0;
    if (shader) {
      geo = new THREE.PlaneGeometry(2, 2);
      mat = new THREE.ShaderMaterial({ uniforms, fragmentShader: auroraFrag, vertexShader: 'void main(){gl_Position=vec4(position,1.);}', transparent: true });
      scene.add(new THREE.Mesh(geo, mat));
    } else {
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) { pos.set([Math.random() * 2 - 1, Math.random() * 2 - 1, 0], i * 3); speeds.push(0.4 + Math.random()); }
      geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      tex = sprite(effect);
      const size = { particles: 7, snow: 8, rain: 22, stars: 4, hearts: 15 }[effect as 'snow'] ?? 6;
      mat = new THREE.PointsMaterial({ map: tex, size: size * renderer.getPixelRatio(), transparent: true, depthWrite: false, opacity: effect === 'rain' ? 0.35 : 0.7, color: effect === 'hearts' || effect === 'particles' ? new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.55) : new THREE.Color('#ffffff') });
      scene.add(new THREE.Points(geo, mat));
    }
    const resize = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; renderer.setSize(w, h); uniforms.res.value.set(w * renderer.getPixelRatio(), h * renderer.getPixelRatio()); renderer.render(scene, camera); };
    const ro = new ResizeObserver(resize); ro.observe(host); resize();
    let raf = 0, visible = true, last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible || document.hidden) return;
      uniforms.t.value += dt;
      if (!shader) {
        const a = geo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < count; i++) {
          let x = a.getX(i), y = a.getY(i);
          if (effect === 'rain') y -= dt * speeds[i] * 1.8;
          else if (effect === 'snow') { y -= dt * speeds[i] * 0.12; x += Math.sin(now / 1400 + i) * dt * 0.02; }
          else if (effect === 'stars') x += dt * speeds[i] * 0.006;
          else y += dt * speeds[i] * 0.045;
          if (y < -1.05) y = 1.05; if (y > 1.05) y = -1.05; if (x > 1.05) x = -1.05;
          a.setXY(i, x, y);
        }
        a.needsUpdate = true;
      }
      renderer.render(scene, camera);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(host);
    if (!still) raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); geo.dispose(); mat.dispose(); tex?.dispose(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); delete host.dataset.webgl; };
  }, [effect, color]);
  return <div ref={ref} aria-hidden className={`three-bg ${effect === 'aurora' || effect === 'waves' ? 'three-fallback' : ''} ${className}`} style={{ ['--fx' as string]: color }} />;
}
