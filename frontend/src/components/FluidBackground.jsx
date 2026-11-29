import { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Shared 2D Simplex Noise GLSL helper for fluid motion and terrain ridges
const SIMPLEX_NOISE_GLSL = /* glsl */ `
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float snoise(vec2 v) {
    const vec4 C = vec4(
      0.211324865405187,
      0.366025403784439,
     -0.577350269189626,
      0.024390243902439
    );

    vec2 i  = floor(v + dot(v, C.yy));
    vec2 x0 = v - i + dot(i, C.xx);

    vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec4 x12 = x0.xyxy + C.xxzz;
    x12.xy -= i1;

    i = mod289(i);
    vec3 p = permute(
      permute(i.y + vec3(0.0, i1.y, 1.0)) +
      i.x + vec3(0.0, i1.x, 1.0)
    );

    vec3 m = max(
      0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
      0.0
    );
    m = m * m;
    m = m * m;

    vec3 x = 2.0 * fract(p * C.www) - 1.0;
    vec3 h = abs(x) - 0.5;
    vec3 ox = floor(x + 0.5);
    vec3 a0 = x - ox;

    m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

    vec3 g;
    g.x = a0.x * x0.x + h.x * x0.y;
    g.yz = a0.yz * x12.xz + h.yz * x12.yw;
    return 130.0 * dot(m, g);
  }
`

const terrainVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uMobileFactor;

  varying float vNx;
  varying float vNz;
  varying float vHeight;

  ${SIMPLEX_NOISE_GLSL}

  float ridgeNoise(vec2 p) {
    float n = 1.0 - abs(snoise(p));
    return n * n;
  }

  float terrainHeight(vec2 xz, float t, float mobileFactor) {
    vec2 freq = vec2(mix(0.115, 0.145, mobileFactor), 0.145);
    vec2 p = xz * freq + vec2(t * 0.024, t * 0.012);

    float r1 = ridgeNoise(p + vec2(1.4, 0.7)) * 2.10;
    float r2 = ridgeNoise(p * 2.05 + vec2(-2.3, 1.8)) * 0.88;
    float r3 = (0.5 + 0.5 * snoise(p * 3.8 + vec2(4.1, -1.2))) * 0.30;
    float baseMountain = r1 + r2 + r3;

    // Lateral valley silhouette: bring crests cleanly into left & right edges on narrow mobile viewports
    float nx = abs(xz.x) / 20.0;
    float valleyStart = mix(0.06, 0.04, mobileFactor);
    float valleyEnd = mix(0.72, 0.34, mobileFactor);
    float valleyEnvelope = 0.18 + 0.82 * pow(smoothstep(valleyStart, valleyEnd, nx), 1.15);

    // Smooth horizon & foreground slope
    float nz = clamp((xz.y + 11.0) / 22.0, 0.0, 1.0);
    float depthProfile = smoothstep(0.0, 0.14, nz) * (1.0 - 0.48 * smoothstep(0.42, 1.0, nz));
    float amp = mix(1.42, 1.32, mobileFactor);

    float rawPeak = baseMountain * valleyEnvelope * depthProfile * amp;
    float cappedPeak = rawPeak * mix(1.0, 3.9 / (3.9 + max(rawPeak, 0.0) * 0.18), mobileFactor);

    return cappedPeak - 0.32 * smoothstep(0.55, 1.0, nz);
  }

  void main() {
    vec3 pos = position;
    float h = terrainHeight(pos.xz, uTime, uMobileFactor);

    // Compact terrain grid further on mobile so crests stay capped and grid cells look finer
    pos.x *= mix(1.0, 0.40, uMobileFactor);
    pos.z *= mix(1.0, 0.62, uMobileFactor);
    pos.y += h;

    vNx = position.x / 20.0;
    vNz = clamp((position.z + 11.0) / 22.0, 0.0, 1.0);
    vHeight = h;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`

const terrainDepthFragmentShader = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.0);
  }
`

const terrainLineFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uIsDark;
  uniform float uMobileFactor;

  varying float vNx;
  varying float vNz;
  varying float vHeight;

  void main() {
    // Subtle horizon, bottom, and central-text-zone attenuation for clean contrast
    float horizonFade = smoothstep(0.0, 0.12, vNz);
    float foregroundFade = 1.0 - smoothstep(0.84, 1.0, vNz);
    float centerSoften = mix(0.56, 1.0, smoothstep(0.04, mix(0.50, 0.24, uMobileFactor), abs(vNx)));
    float ridgeEmphasis = mix(0.75, 1.0, clamp(vHeight / 2.6, 0.0, 1.0));

    float baseAlpha = mix(0.34, 0.25, uIsDark);
    float alpha = baseAlpha * horizonFade * foregroundFade * centerSoften * ridgeEmphasis;

    if (alpha <= 0.005) discard;

    // Gentle spatial waves distribute mild yellowish, orangish, and bluish hues across ridges
    float t = uTime * 0.12;
    float coolWarmWave = sin(vNx * 4.4 + vNz * 2.6 + t) * 0.65
                       + cos(vNx * 2.9 - vNz * 3.1 - t * 0.7) * 0.35;
    float warmMask = smoothstep(-0.42, 0.42, coolWarmWave);

    float yellowOrangeWave = cos(vNx * 3.6 - vNz * 2.9 + t * 0.85) * 0.65
                           + (clamp(vHeight / 2.8, 0.0, 1.0) - 0.45) * 0.55;
    float orangeMask = smoothstep(-0.45, 0.45, yellowOrangeWave);

    // Light mode: muted ochre-yellow, soft terracotta-orange, and cerulean-blue on #f8fafc
    vec3 lightNeutral = vec3(0.28, 0.30, 0.34);
    vec3 lightBlue    = vec3(0.18, 0.44, 0.82);
    vec3 lightYellow  = vec3(0.84, 0.66, 0.14);
    vec3 lightOrange  = vec3(0.86, 0.45, 0.18);
    vec3 lightWarm    = mix(lightYellow, lightOrange, orangeMask);
    vec3 lightLine    = mix(lightNeutral, mix(lightBlue, lightWarm, warmMask), 0.76);

    // Dark mode: mild amber-yellow, soft peach-orange, and muted sky-blue on #000000
    vec3 darkNeutral  = vec3(0.66, 0.70, 0.76);
    vec3 darkBlue     = vec3(0.46, 0.70, 0.96);
    vec3 darkYellow   = vec3(0.95, 0.85, 0.48);
    vec3 darkOrange   = vec3(0.94, 0.62, 0.38);
    vec3 darkWarm     = mix(darkYellow, darkOrange, orangeMask);
    vec3 darkLine     = mix(darkNeutral, mix(darkBlue, darkWarm, warmMask), 0.66);

    vec3 color = mix(lightLine, darkLine, uIsDark);

    gl_FragColor = vec4(color, alpha);
  }
`

function buildTerrainGeometries(isCompact = false) {
  const width = 40
  const depth = 22
  const segX = isCompact ? 78 : 112
  const segY = isCompact ? 42 : 60

  const solidGeom = new THREE.PlaneGeometry(width, depth, segX, segY)
  solidGeom.rotateX(-Math.PI / 2)

  // Share the exact vertex positions and connect each quad's unique horizontal, vertical, and diagonal edges once
  const lineGeom = new THREE.BufferGeometry()
  lineGeom.setAttribute('position', solidGeom.getAttribute('position'))

  const stride = segX + 1
  const lineIndices = []

  for (let iz = 0; iz <= segY; iz++) {
    for (let ix = 0; ix <= segX; ix++) {
      const a = iz * stride + ix
      const b = (iz + 1) * stride + ix
      const d = iz * stride + (ix + 1)

      if (ix < segX) {
        lineIndices.push(a, d)
      }
      if (iz < segY) {
        lineIndices.push(a, b)
      }
      if (ix < segX && iz < segY) {
        lineIndices.push(b, d)
      }
    }
  }

  lineGeom.setIndex(lineIndices)
  return { solidGeom, lineGeom }
}

function getMobileAspectFactor(width, height) {
  const aspect = width / Math.max(height, 1)
  const t = Math.max(0, Math.min(1, (aspect - 0.55) / (1.15 - 0.55)))
  return 1 - t * t * (3 - 2 * t)
}

function TerrainWireframe({ isDark, isCompact = false }) {
  const groupRef = useRef(null)
  const depthMatRef = useRef(null)
  const lineMatRef = useRef(null)
  const { size, invalidate } = useThree()
  const targetMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const currentMouse = useRef(new THREE.Vector2(0.5, 0.5))

  const { solidGeom, lineGeom } = useMemo(() => buildTerrainGeometries(isCompact), [isCompact])

  const [depthUniforms] = useState(() => ({
    uTime: { value: 0 },
    uMobileFactor: {
      value: typeof window !== 'undefined' ? getMobileAspectFactor(window.innerWidth, window.innerHeight) : 0,
    },
  }))

  const [lineUniforms] = useState(() => ({
    uTime: { value: 0 },
    uIsDark: { value: isDark ? 1.0 : 0.0 },
    uMobileFactor: {
      value: typeof window !== 'undefined' ? getMobileAspectFactor(window.innerWidth, window.innerHeight) : 0,
    },
  }))

  useEffect(() => {
    invalidate()
  }, [isDark, size.width, size.height, invalidate])

  useEffect(() => {
    return () => {
      solidGeom.dispose()
      lineGeom.dispose()
    }
  }, [solidGeom, lineGeom])

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover)').matches) return undefined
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
    const elapsed = state.clock.elapsedTime
    const mobileFactor = getMobileAspectFactor(size.width, size.height)

    if (depthMatRef.current) {
      depthMatRef.current.uniforms.uTime.value = elapsed
      depthMatRef.current.uniforms.uMobileFactor.value = mobileFactor
    }
    if (lineMatRef.current) {
      lineMatRef.current.uniforms.uTime.value = elapsed
      lineMatRef.current.uniforms.uMobileFactor.value = mobileFactor
      const targetDark = isDark ? 1.0 : 0.0
      const diff = targetDark - lineMatRef.current.uniforms.uIsDark.value
      if (Math.abs(diff) > 0.002) {
        lineMatRef.current.uniforms.uIsDark.value += diff * Math.min(1, delta * 14.0)
        invalidate()
      } else if (lineMatRef.current.uniforms.uIsDark.value !== targetDark) {
        lineMatRef.current.uniforms.uIsDark.value = targetDark
      }
    }

    currentMouse.current.lerp(targetMouse.current, Math.min(1, delta * 2.0))
    if (groupRef.current) {
      groupRef.current.rotation.y = (currentMouse.current.x - 0.5) * 0.04
      groupRef.current.rotation.x = 0.14 + (currentMouse.current.y - 0.5) * 0.025
    }
  })

  return (
    <group ref={groupRef} rotation={[0.14, 0, 0]} position={[0, -0.35, 0]}>
      {/* Pass 1: depth-only surface occlusion so front hills hide back wireframe lines */}
      <mesh geometry={solidGeom} frustumCulled={false} renderOrder={1}>
        <shaderMaterial
          ref={depthMatRef}
          vertexShader={terrainVertexShader}
          fragmentShader={terrainDepthFragmentShader}
          uniforms={depthUniforms}
          colorWrite={false}
          depthWrite={true}
          depthTest={true}
          polygonOffset={true}
          polygonOffsetFactor={1.5}
          polygonOffsetUnits={1.5}
        />
      </mesh>

      {/* Pass 2: crisp triangulated wireframe ridges */}
      <lineSegments geometry={lineGeom} frustumCulled={false} renderOrder={2}>
        <shaderMaterial
          ref={lineMatRef}
          vertexShader={terrainVertexShader}
          fragmentShader={terrainLineFragmentShader}
          uniforms={lineUniforms}
          transparent={true}
          depthWrite={false}
          depthTest={true}
        />
      </lineSegments>
    </group>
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

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

function lerpNum(a, b, t) {
  return a + (b - a) * t
}

function drawMobileDotMatrix(canvas, isDark) {
  if (!canvas) return
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  if (!width || !height) return

  const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
  const targetW = Math.round(width * dpr)
  const targetH = Math.round(height * dpr)
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW
    canvas.height = targetH
  }

  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  ctx.fillStyle = isDark ? '#000000' : '#f8fafc'
  ctx.fillRect(0, 0, width, height)

  if (isDark) {
    const topGlow = ctx.createRadialGradient(width * 0.28, height * 0.22, 0, width * 0.28, height * 0.22, width * 0.85)
    topGlow.addColorStop(0, 'rgba(6, 48, 78, 0.52)')
    topGlow.addColorStop(0.55, 'rgba(3, 24, 42, 0.28)')
    topGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = topGlow
    ctx.fillRect(0, 0, width, height)

    const lowerGlow = ctx.createRadialGradient(width * 0.30, height * 0.72, 0, width * 0.30, height * 0.72, width * 0.65)
    lowerGlow.addColorStop(0, 'rgba(5, 38, 66, 0.36)')
    lowerGlow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = lowerGlow
    ctx.fillRect(0, 0, width, height)
  }

  const spacing = 10
  const maxRadius = 2.65
  const minRadius = 0.65
  const startX = ((width % spacing) * 0.5) + spacing * 0.5
  const startY = spacing * 0.5

  for (let y = startY; y < height - spacing * 0.4; y += spacing) {
    const v = y / height
    const bottomFade = smoothstep(0.95, 0.74, v)
    if (bottomFade <= 0.02) continue

    for (let x = startX; x < width - spacing * 0.4; x += spacing) {
      const u = x / width
      const rightFade = smoothstep(0.88, 0.48, u)
      if (rightFade <= 0.02) continue

      const cTopCenter = Math.exp(-(((u - 0.50) / 0.22) ** 2 + ((v - 0.12) / 0.17) ** 2))
      const cUpperLeft = Math.exp(-(((u - 0.09) / 0.23) ** 2 + ((v - 0.28) / 0.18) ** 2))
      const cBridge = 0.66 * Math.exp(-(((u - 0.28) / 0.21) ** 2 + ((v - 0.20) / 0.14) ** 2))
      const cLowerLeft = 0.62 * Math.exp(-(((u - 0.34) / 0.23) ** 2 + ((v - 0.72) / 0.17) ** 2))
      const cLeftMid = 0.34 * Math.exp(-(((u - 0.13) / 0.18) ** 2 + ((v - 0.54) / 0.17) ** 2))

      const notchCut = 1.0 - 0.45 * Math.exp(-(((u - 0.52) / 0.16) ** 2 + ((v - 0.46) / 0.15) ** 2))

      const raw = Math.min(1, Math.max(cTopCenter, cUpperLeft, cBridge, cLowerLeft, cLeftMid))
      const intensity = Math.max(0, Math.min(1, raw * notchCut * rightFade * bottomFade))
      if (intensity <= 0.045) continue

      const radius = lerpNum(minRadius, maxRadius, Math.pow(intensity, 0.78))

      let r, g, b, a
      if (isDark) {
        if (intensity < 0.5) {
          const t = intensity * 2.0
          r = Math.round(lerpNum(5, 12, t))
          g = Math.round(lerpNum(44, 124, t))
          b = Math.round(lerpNum(80, 194, t))
        } else {
          const t = (intensity - 0.5) * 2.0
          r = Math.round(lerpNum(12, 56, t))
          g = Math.round(lerpNum(124, 210, t))
          b = Math.round(lerpNum(194, 252, t))
        }
        a = lerpNum(0.22, 0.94, Math.pow(intensity, 0.85))
      } else {
        if (intensity < 0.5) {
          const t = intensity * 2.0
          r = Math.round(lerpNum(147, 56, t))
          g = Math.round(lerpNum(197, 152, t))
          b = Math.round(lerpNum(253, 226, t))
        } else {
          const t = (intensity - 0.5) * 2.0
          r = Math.round(lerpNum(56, 14, t))
          g = Math.round(lerpNum(152, 116, t))
          b = Math.round(lerpNum(226, 204, t))
        }
        a = lerpNum(0.18, 0.76, Math.pow(intensity, 0.85))
      }

      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`
      ctx.beginPath()
      ctx.arc(x, y, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
}

function StaticMobileDotMatrix({ isDark }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    let lastWidth = canvas.clientWidth
    let lastHeight = canvas.clientHeight
    drawMobileDotMatrix(canvas, isDark)

    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver(() => {
      const nextWidth = canvas.clientWidth
      const nextHeight = canvas.clientHeight
      if (Math.abs(nextWidth - lastWidth) >= 2 || Math.abs(nextHeight - lastHeight) >= 60) {
        lastWidth = nextWidth
        lastHeight = nextHeight
        drawMobileDotMatrix(canvas, isDark)
      }
    })
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [isDark])

  return (
    <canvas
      ref={canvasRef}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
}

const FluidBackground = ({ isDark = true, className = 'fixed inset-0 z-0' }) => {
  const containerRef = useRef(null)
  const [isInView, setIsInView] = useState(true)
  const [isCompact, setIsCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const compactQuery = window.matchMedia('(max-width: 767px)')
    const onMotionChange = (e) => setPrefersReducedMotion(e.matches)
    const onCompactChange = (e) => setIsCompact(e.matches)
    motionQuery.addEventListener('change', onMotionChange)
    compactQuery.addEventListener('change', onCompactChange)
    return () => {
      motionQuery.removeEventListener('change', onMotionChange)
      compactQuery.removeEventListener('change', onCompactChange)
    }
  }, [])

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '120px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`${className} pointer-events-none overflow-hidden transition-colors duration-300`}
      style={{ backgroundColor: isDark ? '#000000' : '#f8fafc' }}
    >
      {isCompact ? (
        /* Static non-animated halftone dot-matrix layout on mobile */
        <StaticMobileDotMatrix isDark={isDark} />
      ) : (
        /* Real-time 3D wireframe terrain grid on desktop */
        <WebGLErrorBoundary fallback={null}>
          <Canvas
            frameloop={isInView && !prefersReducedMotion ? 'always' : 'demand'}
            dpr={[1, 1.5]}
            resize={{ scroll: false, debounce: { resize: 150 } }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
            }}
            camera={{ position: [0, 1.8, 10.8], fov: 44, near: 0.1, far: 100 }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            <TerrainWireframe isDark={isDark} isCompact={false} />
          </Canvas>
        </WebGLErrorBoundary>
      )}

      {/* Soft bottom fade into normal dark/light page background below the hero */}
      <div
        className="absolute inset-x-0 bottom-0 h-32 pointer-events-none transition-colors duration-200"
        style={{
          background: isDark
            ? 'linear-gradient(to bottom, rgba(0, 0, 0, 0) 0%, #000000 100%)'
            : 'linear-gradient(to bottom, rgba(248, 250, 252, 0) 0%, #f8fafc 100%)',
        }}
      />
    </div>
  )
}

export default FluidBackground
