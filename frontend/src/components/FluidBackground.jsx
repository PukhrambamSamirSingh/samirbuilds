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

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uIsDark;

  ${SIMPLEX_NOISE_GLSL}

  float softNoise(vec2 p) {
    return 0.65 * snoise(p) + 0.35 * snoise(p * 1.65 + vec2(3.1, -2.4));
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mouseOffset = (uMouse - 0.5) * vec2(aspect, 1.0) * 0.04;
    p -= mouseOffset;

    float t = uTime * 0.08;

    vec2 flow = vec2(
      softNoise(p * 0.65 + vec2(t * 0.45, -t * 0.3)),
      softNoise(p * 0.65 + vec2(-t * 0.35 + 4.7, t * 0.42 + 1.9))
    );

    vec2 q = p + 0.20 * flow;

    // Graceful edge-to-edge diagonal S-curve ribbon (no oval bounding)
    float curve = 0.12 * sin(q.x * 1.25 + t * 0.55) - 0.24 * q.x + 0.04;
    float dist = q.y - curve;

    float width = mix(0.20, 0.32, smoothstep(-0.85, 0.55, q.x));
    float ribbon = exp(-pow(dist / width, 2.0) * 1.45);
    float fadeX = smoothstep(-1.75, -0.35, q.x) * (1.0 - smoothstep(0.35, 1.75, q.x));
    float intensity = clamp(ribbon * fadeX * 0.90, 0.0, 1.0);

    // Dark theme: deep black-navy with subtle, restrained blue/cyan ribbon glow
    float darkRibbon = exp(-pow(dist / (width * 0.72), 2.0) * 1.80)
                     * smoothstep(-1.45, -0.30, q.x)
                     * (1.0 - smoothstep(0.30, 1.45, q.x));
    vec3 bgDark = vec3(0.002, 0.004, 0.012);
    vec3 deepBlue = vec3(0.05, 0.24, 0.72);
    vec3 brightCyan = vec3(0.06, 0.78, 0.84);
    vec3 softViolet = vec3(0.45, 0.20, 0.90);

    float cyanBlend = smoothstep(-0.16, 0.18, -dist + 0.08 * flow.y);
    float violetBlend = smoothstep(0.04, 0.28, -dist) * smoothstep(-0.1, 0.55, q.x) * (1.0 - smoothstep(0.45, 0.9, darkRibbon));

    vec3 darkFluid = mix(deepBlue, brightCyan, cyanBlend * 0.72);
    darkFluid = mix(darkFluid, softViolet, clamp(violetBlend * 0.65, 0.0, 0.55));
    vec3 darkResult = bgDark + darkFluid * pow(clamp(darkRibbon, 0.0, 1.0), 1.85) * 0.28;

    // Light theme: same clean diagonal flow in mild yellowish, orangish, and bluish tones
    vec3 bgLight = vec3(248.0 / 255.0, 250.0 / 255.0, 252.0 / 255.0);
    vec3 mildBlue = vec3(0.30, 0.58, 0.96);
    vec3 mildOrange = vec3(0.97, 0.58, 0.26);
    vec3 mildYellow = vec3(0.98, 0.81, 0.28);

    float warmWave = smoothstep(-0.45, 0.45, q.x + 0.35 * flow.x);
    float peachShift = smoothstep(-0.22, 0.24, -dist + 0.12 * flow.y);

    vec3 lightFluid = mix(mildBlue, mildOrange, warmWave * 0.65);
    lightFluid = mix(lightFluid, mildYellow, clamp(peachShift * 0.55, 0.0, 0.60));
    vec3 lightResult = mix(bgLight, lightFluid, pow(intensity, 1.1) * 0.28);

    vec3 color = mix(lightResult, darkResult, uIsDark);

    float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * mix(0.003, 0.010, uIsDark);
    color = clamp(color + grain, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`

const terrainVertexShader = /* glsl */ `
  uniform float uTime;

  varying float vNx;
  varying float vNz;
  varying float vHeight;

  ${SIMPLEX_NOISE_GLSL}

  float ridgeNoise(vec2 p) {
    float n = 1.0 - abs(snoise(p));
    return n * n;
  }

  float terrainHeight(vec2 xz, float t) {
    vec2 p = xz * vec2(0.115, 0.145) + vec2(t * 0.024, t * 0.012);

    float r1 = ridgeNoise(p + vec2(1.4, 0.7)) * 2.10;
    float r2 = ridgeNoise(p * 2.05 + vec2(-2.3, 1.8)) * 0.88;
    float r3 = (0.5 + 0.5 * snoise(p * 3.8 + vec2(4.1, -1.2))) * 0.30;
    float baseMountain = r1 + r2 + r3;

    // Lateral valley silhouette: peaks rise on left and right, dipping smoothly across center
    float nx = abs(xz.x) / 20.0;
    float valleyEnvelope = 0.18 + 0.82 * pow(smoothstep(0.06, 0.72, nx), 1.15);

    // Smooth horizon & foreground slope
    float nz = clamp((xz.y + 11.0) / 22.0, 0.0, 1.0);
    float depthProfile = smoothstep(0.0, 0.14, nz) * (1.0 - 0.48 * smoothstep(0.42, 1.0, nz));

    return baseMountain * valleyEnvelope * depthProfile * 1.42 - 0.32 * smoothstep(0.55, 1.0, nz);
  }

  void main() {
    vec3 pos = position;
    float h = terrainHeight(pos.xz, uTime);
    pos.y += h;

    vNx = pos.x / 20.0;
    vNz = clamp((pos.z + 11.0) / 22.0, 0.0, 1.0);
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

  uniform float uIsDark;

  varying float vNx;
  varying float vNz;
  varying float vHeight;

  void main() {
    // Subtle horizon, bottom, and central-text-zone attenuation for clean contrast
    float horizonFade = smoothstep(0.0, 0.12, vNz);
    float foregroundFade = 1.0 - smoothstep(0.84, 1.0, vNz);
    float centerSoften = mix(0.68, 1.0, smoothstep(0.05, 0.50, abs(vNx)));
    float ridgeEmphasis = mix(0.75, 1.0, clamp(vHeight / 2.6, 0.0, 1.0));

    float baseAlpha = mix(0.24, 0.20, uIsDark);
    float alpha = baseAlpha * horizonFade * foregroundFade * centerSoften * ridgeEmphasis;

    if (alpha <= 0.005) discard;

    vec3 lightLine = vec3(0.09, 0.13, 0.21);
    vec3 darkLine = vec3(0.66, 0.76, 0.88);
    vec3 color = mix(lightLine, darkLine, uIsDark);

    gl_FragColor = vec4(color, alpha);
  }
`

function buildTerrainGeometries() {
  const width = 40
  const depth = 22
  const segX = 112
  const segY = 60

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

function FluidPlane({ isDark }) {
  const materialRef = useRef(null)
  const { size, invalidate } = useThree()
  const targetMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const currentMouse = useRef(new THREE.Vector2(0.5, 0.5))

  const [uniforms] = useState(() => ({
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uIsDark: { value: isDark ? 1.0 : 0.0 },
  }))

  useEffect(() => {
    invalidate()
  }, [isDark, invalidate])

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
    const diff = targetDark - mat.uniforms.uIsDark.value
    if (Math.abs(diff) > 0.002) {
      mat.uniforms.uIsDark.value += diff * Math.min(1, delta * 14.0)
      invalidate()
    } else if (mat.uniforms.uIsDark.value !== targetDark) {
      mat.uniforms.uIsDark.value = targetDark
    }
  })

  return (
    <mesh frustumCulled={false} renderOrder={0}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}

function TerrainWireframe({ isDark }) {
  const groupRef = useRef(null)
  const depthMatRef = useRef(null)
  const lineMatRef = useRef(null)
  const { invalidate } = useThree()
  const targetMouse = useRef(new THREE.Vector2(0.5, 0.5))
  const currentMouse = useRef(new THREE.Vector2(0.5, 0.5))

  const { solidGeom, lineGeom } = useMemo(() => buildTerrainGeometries(), [])

  const [depthUniforms] = useState(() => ({
    uTime: { value: 0 },
  }))

  const [lineUniforms] = useState(() => ({
    uTime: { value: 0 },
    uIsDark: { value: isDark ? 1.0 : 0.0 },
  }))

  useEffect(() => {
    invalidate()
  }, [isDark, invalidate])

  useEffect(() => {
    return () => {
      solidGeom.dispose()
      lineGeom.dispose()
    }
  }, [solidGeom, lineGeom])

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
    const elapsed = state.clock.elapsedTime
    if (depthMatRef.current) {
      depthMatRef.current.uniforms.uTime.value = elapsed
    }
    if (lineMatRef.current) {
      lineMatRef.current.uniforms.uTime.value = elapsed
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

const CssGradientFallback = ({ isDark }) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 overflow-hidden pointer-events-none"
    style={{
      background: isDark
        ? 'linear-gradient(135deg, #010208 0%, rgba(12, 34, 96, 0.22) 48%, #010208 100%), #010208'
        : 'linear-gradient(135deg, #f8fafc 0%, rgba(254, 240, 198, 0.35) 36%, rgba(255, 224, 198, 0.28) 54%, rgba(219, 234, 254, 0.36) 74%, #f8fafc 100%), #f8fafc',
    }}
  />
)

const FluidBackground = ({ isDark = true, className = 'fixed inset-0 z-0' }) => {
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
    >
      {/* Non-oval diagonal fallback layer */}
      <CssGradientFallback isDark={isDark} />

      {/* Real-time WebGL fluid ribbon + 3D wireframe terrain grid */}
      <WebGLErrorBoundary fallback={null}>
        <Canvas
          frameloop={prefersReducedMotion ? 'demand' : 'always'}
          dpr={[1, 1.5]}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          camera={{ position: [0, 1.8, 10.8], fov: 44, near: 0.1, far: 100 }}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        >
          <FluidPlane isDark={isDark} />
          <TerrainWireframe isDark={isDark} />
        </Canvas>
      </WebGLErrorBoundary>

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
