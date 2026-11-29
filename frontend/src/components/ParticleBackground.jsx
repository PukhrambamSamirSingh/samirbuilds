import { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useCrispDpr } from '../utils/display'

const particleVertexShader = /* glsl */ `
  attribute vec2 aPosXY;
  attribute vec3 aSeed;
  attribute float aSize;
  attribute vec3 aColor;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;

  varying vec2 vQuad;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    // Gentle continuous motion from back (depth = 42) toward the viewer (depth = 1.6)
    float speed = 0.06 + aSeed.y * 0.09;
    float progress = fract(aSeed.x + uTime * speed);
    float depth = mix(42.0, 1.6, progress);

    // Subtle organic swirl & pointer parallax in 3D space
    float swirl = uTime * 0.12 * (aSeed.z - 0.5);
    float cs = cos(swirl);
    float sn = sin(swirl);
    vec2 rotatedXY = vec2(
      aPosXY.x * cs - aPosXY.y * sn,
      aPosXY.x * sn + aPosXY.y * cs
    );

    vec2 mouseShift = (uMouse - 0.5) * 1.4;
    vec2 worldXY = rotatedXY - mouseShift * (1.0 - progress * 0.5);

    // Compact short trails: small streakDepth + tight length cap so particles stay short
    float streakDepth = 0.28 + aSeed.z * 0.45;
    float tanHalfFov = 0.55;

    vec2 headScreen = worldXY / (depth * tanHalfFov);
    vec2 tailScreen = worldXY / ((depth + streakDepth) * tanHalfFov);

    vec2 delta = headScreen - tailScreen;
    float len = length(delta);
    vec2 dir = len > 0.0001 ? delta / len : normalize(worldXY + vec2(0.0001));
    vec2 perp = vec2(-dir.y, dir.x);

    // Fine, compact perspective particle sizes capped against tall mobile canvases
    float resScale = min(1.0, 900.0 / max(uResolution.y, 1.0));
    float thickness = ((0.0045 + aSize * 0.0065) / (depth * 0.16 + 0.50)) * resScale;
    float clampedLen = clamp(len, thickness * 1.3, thickness * 3.4);

    vec2 centerScreen = headScreen - dir * (1.0 - position.x) * clampedLen;
    vec2 finalScreen = centerScreen + perp * (position.y * thickness);

    vec2 finalNDC = finalScreen / vec2(aspect, 1.0);

    // Fade in smoothly from the back and fade out before clipping past the camera
    float fadeIn = smoothstep(0.0, 0.22, progress);
    float fadeOut = 1.0 - smoothstep(0.80, 1.0, progress);

    vQuad = position.xy;
    vColor = aColor;
    vAlpha = fadeIn * fadeOut * (0.45 + 0.55 * progress);

    gl_Position = vec4(finalNDC, 0.0, 1.0);
  }
`

const particleFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uIsDark;

  varying vec2 vQuad;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Tapered capsule profile: soft trailing tail, crisp leading tip
    float along = vQuad.x;
    float across = abs(vQuad.y);

    float tailTaper = smoothstep(0.0, 0.85, along);
    float tipRound = 1.0 - smoothstep(0.82, 1.0, along);
    float edgeMask = 1.0 - smoothstep(0.05, 1.0, across / mix(0.35, 1.0, along));

    float shape = edgeMask * tailTaper * (0.65 + 0.35 * tipRound);
    float alpha = shape * vAlpha * mix(0.76, 0.82, uIsDark);

    if (alpha <= 0.002) discard;

    vec3 darkBoost = min(vec3(1.0), vColor * 1.25 + vec3(0.08, 0.10, 0.16));
    vec3 color = mix(vColor, darkBoost, uIsDark);

    gl_FragColor = vec4(color, alpha);
  }
`

function seededRandom(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return x - Math.floor(x)
}

function ParticleStream({ isDark }) {
  const materialRef = useRef(null)
  const { size } = useThree()
  const targetMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const currentMouse = useRef(new THREE.Vector2(0.5, 0.5))

  const particleGeometry = useMemo(() => {
    const count = 155
    const geom = new THREE.InstancedBufferGeometry()

    const quadVerts = new Float32Array([
      0, -1, 0,
      1, -1, 0,
      1,  1, 0,
      0,  1, 0,
    ])
    const indices = new Uint16Array([0, 1, 2, 0, 2, 3])
    geom.setAttribute('position', new THREE.BufferAttribute(quadVerts, 3))
    geom.setIndex(new THREE.BufferAttribute(indices, 1))

    const posXY = new Float32Array(count * 2)
    const seeds = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const colors = new Float32Array(count * 3)

    // Orange, blue, and golden-yellow palette
    const palette = [
      [0.976, 0.451, 0.086], // Vibrant orange (#f97316)
      [0.918, 0.345, 0.047], // Deep orange (#ea580c)
      [0.145, 0.388, 0.922], // Electric blue (#2563eb)
      [0.008, 0.518, 0.780], // Bright sky blue (#0284c7)
      [0.918, 0.702, 0.031], // Golden yellow (#eab308)
      [0.961, 0.620, 0.043], // Warm amber-yellow (#f59e0b)
    ]

    for (let i = 0; i < count; i++) {
      const r1 = seededRandom(i * 7 + 1)
      const r2 = seededRandom(i * 7 + 2)
      const r3 = seededRandom(i * 7 + 3)
      const r4 = seededRandom(i * 7 + 4)
      const r5 = seededRandom(i * 7 + 5)
      const r6 = seededRandom(i * 7 + 6)
      const r7 = seededRandom(i * 7 + 7)

      const angle = r1 * Math.PI * 2
      const radius = 0.8 + Math.pow(r2, 0.7) * 10.5

      posXY[i * 2] = Math.cos(angle) * radius
      posXY[i * 2 + 1] = Math.sin(angle) * radius

      seeds[i * 3] = r3
      seeds[i * 3 + 1] = r4
      seeds[i * 3 + 2] = r5

      sizes[i] = 0.35 + r6 * 0.65

      const c = palette[Math.floor(r7 * palette.length) % palette.length]
      colors[i * 3] = c[0]
      colors[i * 3 + 1] = c[1]
      colors[i * 3 + 2] = c[2]
    }

    geom.setAttribute('aPosXY', new THREE.InstancedBufferAttribute(posXY, 2))
    geom.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 3))
    geom.setAttribute('aSize', new THREE.InstancedBufferAttribute(sizes, 1))
    geom.setAttribute('aColor', new THREE.InstancedBufferAttribute(colors, 3))
    geom.instanceCount = count

    return geom
  }, [])

  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uIsDark: { value: isDark ? 1.0 : 0.0 },
  }))

  useEffect(() => {
    return () => particleGeometry.dispose()
  }, [particleGeometry])

  useEffect(() => {
    const handlePointerMove = (e) => {
      targetMouse.current.set(
        e.clientX / Math.max(window.innerWidth, 1),
        1.0 - e.clientY / Math.max(window.innerHeight, 1)
      )
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  useFrame((state, delta) => {
    const mat = materialRef.current
    if (!mat) return

    mat.uniforms.uTime.value = state.clock.elapsedTime
    mat.uniforms.uResolution.value.set(size.width, size.height)

    currentMouse.current.lerp(targetMouse.current, Math.min(1, delta * 1.8))
    mat.uniforms.uMouse.value.copy(currentMouse.current)

    const targetDark = isDark ? 1.0 : 0.0
    mat.uniforms.uIsDark.value += (targetDark - mat.uniforms.uIsDark.value) * Math.min(1, delta * 4.0)
  })

  return (
    <mesh geometry={particleGeometry} frustumCulled={false}>
      <shaderMaterial
        ref={materialRef}
        vertexShader={particleVertexShader}
        fragmentShader={particleFragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null
    }
    return this.props.children
  }
}

/**
 * Renders 3D depth particles (yellowish, orangish, and bluish) streaming forward
 * from behind the viewer, with a soft bottom fade into the page background.
 */
const ParticleBackground = ({ isDark = true, className = 'absolute inset-0 z-0', style }) => {
  const crispDpr = useCrispDpr(2, 3.5, true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (e) => setPrefersReducedMotion(e.matches)
    mediaQuery.addEventListener('change', onChange)
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [])

  return (
    <div
      aria-hidden="true"
      className={`${className} pointer-events-none overflow-hidden`}
      style={style}
    >
      {!prefersReducedMotion && (
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            dpr={crispDpr}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            camera={{ position: [0, 0, 1], fov: 45 }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            <ParticleStream isDark={isDark} />
          </Canvas>
        </WebGLErrorBoundary>
      )}

      {/* Soft bottom fade into page background */}
      <div
        className="absolute inset-x-0 bottom-0 h-28 pointer-events-none transition-colors duration-300"
        style={{
          background: isDark
            ? 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, #000000 100%)'
            : 'linear-gradient(to bottom, rgba(248, 250, 252, 0) 0%, #f8fafc 100%)',
        }}
      />
    </div>
  )
}

export default ParticleBackground

