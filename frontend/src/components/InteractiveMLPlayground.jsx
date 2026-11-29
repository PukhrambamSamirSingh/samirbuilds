import { useState, useEffect, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import "./InteractiveMLPlayground.css";

const lessons = [
  { id: "descent-2d", title: "Gradient descent · 2D" },
  { id: "descent-3d", title: "Gradient descent · 3D" },
  { id: "backprop", title: "Backpropagation" },
];

const ANIMATION_PALETTES = {
  dark: {
    title: "#ffffff",
    subTitle: "#e4e4e7",
    mutedText: "#64748b",
    green: "#83c167",
    greenSoft: "rgba(131, 193, 103, 0.22)",
    bpRimEnd: "rgba(255, 255, 255, 0.16)",
    bpBlueStart: "#60a5fa",
    bpBlueMid: "#3b82f6",
    bpBlueLine: "#3b82f6",
    bpBlueArrow: "#60a5fa",
    bpRedStart: "#fc6255",
    bpRedArrow: "#fc6255",
    bpSkeleton: "rgba(255, 255, 255, 0.16)",
    bpNodeFill: "#18181c",
    bpNodeIdleStroke: "rgba(255, 255, 255, 0.20)",
    bpNodeText: "#ffffff",
    bpNodeLeafText: "#f4f4f5",
    bpMulNote: "#cbd5e1",
    bpFormulaEq: "#e4e4e7",
    bpGlowStd: 2.5,
    bpIdleMinOpacity: 0.35,
    gdTheta: "#58c4dd",
    gdThetaSoft: "rgba(88, 196, 221, 0.22)",
    gdEqSymbol: "#e2e8f0",
    gdEta: "#f59e0b",
    gdBadgeFill: "rgba(255, 255, 255, 0.04)",
    gdBadgeStroke: "rgba(255, 255, 255, 0.08)",
    gdBadgeText: "#94a3b8",
    gdAxis: "#475569",
    gdAxisLabel: "#94a3b8",
    gdTick: "#64748b",
    gdTangent: "#ffffff",
    gdAnchorDot: "#94a3b8",
    gdProjDash: "rgba(255, 255, 255, 0.45)",
    gdStepBracket: "#f87171",
    gdBallHalo: "rgba(249, 115, 22, 0.24)",
    gdBallFill: "#f97316",
    gdBallStroke: "#ffffff",
    gdCurveOpacity: 0.16,
    gd3dSurface: {
      low: [34, 10, 58],
      mid: [14, 30, 70],
      high: [12, 88, 112],
      alpha: 0.94,
      grid: "rgba(45, 212, 191, 0.35)",
      gridWidth: 0.5,
    },
    gd3dAxisX: "#94a3b8",
    gd3dAxisY: "#64748b",
    gd3dAxisZ: "rgba(148, 163, 184, 0.45)",
    gd3dAxisLabel: "#e2e8f0",
    gd3dTrail: "rgba(249, 215, 28, 0.4)",
    gd3dMagenta: "#ff2ea6",
    gd3dMagentaHalo: "rgba(255, 46, 166, 0.25)",
    gd3dTheta1: "#facc15",
    gd3dTheta2: "#00e5ff",
    gd3dArrowGlow: true,
    gd3dCardFill: "rgba(16, 17, 22, 0.88)",
    gd3dCardStroke: "rgba(255, 255, 255, 0.14)",
    gd3dRuleFill: "rgba(16, 17, 22, 0.88)",
    gd3dRuleStroke: "rgba(249, 215, 28, 0.35)",
    gd3dRuleText: "#f9d71c",
  },
  light: {
    title: "#0f172a",
    subTitle: "#0f172a",
    mutedText: "#475569",
    green: "#15803d",
    greenSoft: "rgba(21, 128, 61, 0.16)",
    bpRimEnd: "rgba(15, 23, 42, 0.20)",
    bpBlueStart: "#2563eb",
    bpBlueMid: "#3b82f6",
    bpBlueLine: "#2563eb",
    bpBlueArrow: "#1d4ed8",
    bpRedStart: "#dc2626",
    bpRedArrow: "#dc2626",
    bpSkeleton: "rgba(15, 23, 42, 0.20)",
    bpNodeFill: "#ffffff",
    bpNodeIdleStroke: "rgba(15, 23, 42, 0.26)",
    bpNodeText: "#0f172a",
    bpNodeLeafText: "#0f172a",
    bpMulNote: "#334155",
    bpFormulaEq: "#0f172a",
    bpGlowStd: 1.0,
    bpIdleMinOpacity: 0.55,
    gdTheta: "#0284c7",
    gdThetaSoft: "rgba(2, 132, 199, 0.16)",
    gdEqSymbol: "#0f172a",
    gdEta: "#d97706",
    gdBadgeFill: "rgba(241, 245, 249, 0.94)",
    gdBadgeStroke: "rgba(15, 23, 42, 0.14)",
    gdBadgeText: "#475569",
    gdAxis: "#64748b",
    gdAxisLabel: "#1e293b",
    gdTick: "#475569",
    gdTangent: "#0f172a",
    gdAnchorDot: "#475569",
    gdProjDash: "rgba(15, 23, 42, 0.38)",
    gdStepBracket: "#dc2626",
    gdBallHalo: "rgba(234, 88, 12, 0.20)",
    gdBallFill: "#ea580c",
    gdBallStroke: "#0f172a",
    gdCurveOpacity: 0.14,
    gd3dSurface: {
      low: [199, 210, 254],
      mid: [186, 230, 253],
      high: [153, 246, 228],
      alpha: 0.86,
      grid: "rgba(13, 148, 136, 0.34)",
      gridWidth: 0.65,
    },
    gd3dAxisX: "#475569",
    gd3dAxisY: "#64748b",
    gd3dAxisZ: "rgba(71, 85, 105, 0.55)",
    gd3dAxisLabel: "#0f172a",
    gd3dTrail: "rgba(217, 119, 6, 0.6)",
    gd3dMagenta: "#db2777",
    gd3dMagentaHalo: "rgba(219, 39, 119, 0.22)",
    gd3dTheta1: "#d97706",
    gd3dTheta2: "#0284c7",
    gd3dArrowGlow: false,
    gd3dCardFill: "rgba(255, 255, 255, 0.92)",
    gd3dCardStroke: "rgba(15, 23, 42, 0.14)",
    gd3dRuleFill: "rgba(255, 251, 235, 0.96)",
    gd3dRuleStroke: "rgba(217, 119, 6, 0.38)",
    gd3dRuleText: "#b45309",
  },
};

const fmt = (n) => Number.isFinite(n) ? (Math.abs(n) < 0.0001 ? "0.0000" : n.toFixed(4)) : "—";

export default function InteractiveMLPlayground({ embedded = false }) {
  const ShellTag = embedded ? "div" : "main";
  const { theme } = useTheme();
  const isLight = theme === "light";

  const lessonCards = [
    { ...lessons[0], content: <GradientDescentVideoAnimation mode="2d" isLight={isLight} /> },
    { ...lessons[1], content: <GradientDescentVideoAnimation mode="3d" isLight={isLight} /> },
    { ...lessons[2], content: <BackpropVideoAnimation isLight={isLight} /> },
  ];

  return (
    <ShellTag className={`mlp-shell ${embedded ? "embedded" : ""}`}>
      <section className="mlp-cards-grid" aria-label="Interactive machine learning visualizations">
        {lessonCards.map((card) => (
          <article key={card.id} className="mlp-grid-card mlp-grid-card-stage">
            <div className="mlp-card-body">
              {card.content}
            </div>
          </article>
        ))}
      </section>
    </ShellTag>
  );
}

// -------------------------------------------------------------
// Lesson 03: Backpropagation Animated Simulation (Vercel Tree Format)
// -------------------------------------------------------------
function BackpropVideoAnimation({ isLight = false }) {
  const p = ANIMATION_PALETTES[isLight ? "light" : "dark"];
  const [time, setTime] = useState(0);
  const animRef = useRef(null);
  const lastTimeRef = useRef(null);

  const duration = 14.8; // 14.8s complete Manim BackpropScene cycle

  useEffect(() => {
    const tick = (now) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setTime((prev) => (prev + dt) % duration);
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  // Smooth cubic ease in-out
  const ease = (p) => (p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p);
  const getProgress = (start, end) => {
    if (time <= start) return 0;
    if (time >= end) return 1;
    return ease((time - start) / (end - start));
  };

  const titleProg = getProgress(0.0, 1.0);
  const inputsProg = getProgress(1.0, 2.0);
  const mulNodeProg = getProgress(2.0, 3.2);
  const forwardArrowsProg = getProgress(2.0, 3.5);
  const forwardZProg = getProgress(3.5, 4.8);
  const lossNodeProg = getProgress(3.8, 5.0);
  const forwardTextProg = getProgress(5.0, 6.0);
  const transformProg = getProgress(7.0, 7.7);
  const backZProg = getProgress(7.7, 9.2);
  const backInputsProg = getProgress(9.2, 10.7);
  const formulasProg = getProgress(10.7, 12.2);

  // Top-down Vercel tree coordinates (SVG viewport: 500 x 400)
  // Root: L (top), Middle: multiply node (z = x·y), Leaves: x=2, y=3 (bottom)
  const coords = {
    loss: { x: 250, y: 86, r: 32 },
    mul: { x: 250, y: 196, r: 35 },
    x: { x: 130, y: 304, r: 32 },
    y: { x: 370, y: 304, r: 32 },
  };

  const lerp = (a, b, t) => a + (b - a) * t;
  const evalLine = (x1, y1, x2, y2, t) => {
    const clamped = Math.max(0, Math.min(1, t));
    const curX = lerp(x1, x2, clamped);
    const curY = lerp(y1, y2, clamped);
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return { curX, curY, angle };
  };

  // Edge endpoints trimmed cleanly to circle borders
  const trimEdge = (from, to) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    return {
      x1: from.x + ux * (from.r + 3),
      y1: from.y + uy * (from.r + 3),
      x2: to.x - ux * (to.r + 3),
      y2: to.y - uy * (to.r + 3),
    };
  };

  const edgeXtoMul = trimEdge(coords.x, coords.mul);
  const edgeYtoMul = trimEdge(coords.y, coords.mul);
  const edgeMultoLoss = trimEdge(coords.mul, coords.loss);

  const f_x_eval = evalLine(edgeXtoMul.x1, edgeXtoMul.y1, edgeXtoMul.x2, edgeXtoMul.y2, forwardArrowsProg);
  const f_y_eval = evalLine(edgeYtoMul.x1, edgeYtoMul.y1, edgeYtoMul.x2, edgeYtoMul.y2, forwardArrowsProg);
  const f_z_eval = evalLine(edgeMultoLoss.x1, edgeMultoLoss.y1, edgeMultoLoss.x2, edgeMultoLoss.y2, forwardZProg);

  const b_z_eval = evalLine(edgeMultoLoss.x2, edgeMultoLoss.y2, edgeMultoLoss.x1, edgeMultoLoss.y1, backZProg);
  const b_x_eval = evalLine(edgeXtoMul.x2, edgeXtoMul.y2, edgeXtoMul.x1, edgeXtoMul.y1, backInputsProg);
  const b_y_eval = evalLine(edgeYtoMul.x2, edgeYtoMul.y2, edgeYtoMul.x1, edgeYtoMul.y1, backInputsProg);

  const isBackward = time >= 7.0;

  return (
    <div className="mlp-video-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
      {/* Vercel Tree Canvas Viewport */}
      <div className="mlp-video-canvas-wrap" style={{ background: "transparent" }}>
        <svg viewBox="0 0 500 400" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%", overflow: "visible" }}>
          <defs>
            {/* Electric blue directional rim highlight (Vercel node style) */}
            <linearGradient id="vercelBlueRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={p.bpBlueStart} />
              <stop offset="45%" stopColor={p.bpBlueMid} stopOpacity="0.45" />
              <stop offset="100%" stopColor={p.bpRimEnd} />
            </linearGradient>
            {/* Coral red gradient rim during backward pass */}
            <linearGradient id="vercelRedRim" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={p.bpRedStart} />
              <stop offset="50%" stopColor={p.bpRedStart} stopOpacity="0.45" />
              <stop offset="100%" stopColor={p.bpRimEnd} />
            </linearGradient>
            <filter id="vercelGlow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation={p.bpGlowStd} result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Top Title */}
          <text
            x="250"
            y="28"
            textAnchor="middle"
            fill={p.subTitle}
            fontSize="14.5"
            fontFamily="'Inter', -apple-system, sans-serif"
            fontWeight="600"
            letterSpacing="0.04em"
            opacity={titleProg * 0.9}
          >
            {isBackward ? "BACKWARD GRADIENT FLOW" : "FORWARD COMPUTATION TREE"}
          </text>

          {/* Base muted dashed tree skeleton (Vercel dashed lines) */}
          <g stroke={p.bpSkeleton} strokeWidth="1.5" strokeDasharray="4 4">
            <line x1={edgeXtoMul.x1} y1={edgeXtoMul.y1} x2={edgeXtoMul.x2} y2={edgeXtoMul.y2} />
            <line x1={edgeYtoMul.x1} y1={edgeYtoMul.y1} x2={edgeYtoMul.x2} y2={edgeYtoMul.y2} />
            <line x1={edgeMultoLoss.x1} y1={edgeMultoLoss.y1} x2={edgeMultoLoss.x2} y2={edgeMultoLoss.y2} />
          </g>

          {/* Forward glowing blue dashed paths */}
          {forwardArrowsProg > 0.02 && (
            <g opacity={isBackward ? 0.25 : Math.min(1, forwardArrowsProg * 1.4)}>
              <line
                x1={edgeXtoMul.x1}
                y1={edgeXtoMul.y1}
                x2={f_x_eval.curX}
                y2={f_x_eval.curY}
                stroke={p.bpBlueLine}
                strokeWidth="2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              {!isBackward && (
                <polygon
                  points="-6,-3.5 0,0 -6,3.5"
                  fill={p.bpBlueArrow}
                  transform={`translate(${f_x_eval.curX}, ${f_x_eval.curY}) rotate(${f_x_eval.angle})`}
                />
              )}

              <line
                x1={edgeYtoMul.x1}
                y1={edgeYtoMul.y1}
                x2={f_y_eval.curX}
                y2={f_y_eval.curY}
                stroke={p.bpBlueLine}
                strokeWidth="2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              {!isBackward && (
                <polygon
                  points="-6,-3.5 0,0 -6,3.5"
                  fill={p.bpBlueArrow}
                  transform={`translate(${f_y_eval.curX}, ${f_y_eval.curY}) rotate(${f_y_eval.angle})`}
                />
              )}
            </g>
          )}

          {forwardZProg > 0.02 && (
            <g opacity={isBackward ? 0.25 : Math.min(1, forwardZProg * 1.4)}>
              <line
                x1={edgeMultoLoss.x1}
                y1={edgeMultoLoss.y1}
                x2={f_z_eval.curX}
                y2={f_z_eval.curY}
                stroke={p.bpBlueLine}
                strokeWidth="2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              {!isBackward && (
                <polygon
                  points="-6,-3.5 0,0 -6,3.5"
                  fill={p.bpBlueArrow}
                  transform={`translate(${f_z_eval.curX}, ${f_z_eval.curY}) rotate(${f_z_eval.angle})`}
                />
              )}
            </g>
          )}

          {/* Backward glowing coral dashed gradient paths */}
          {backZProg > 0.02 && (
            <g opacity={Math.min(1, backZProg * 1.4)}>
              <line
                x1={edgeMultoLoss.x2}
                y1={edgeMultoLoss.y2}
                x2={b_z_eval.curX}
                y2={b_z_eval.curY}
                stroke={p.bpRedStart}
                strokeWidth="2.2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              <polygon
                points="-6,-3.5 0,0 -6,3.5"
                fill={p.bpRedArrow}
                transform={`translate(${b_z_eval.curX}, ${b_z_eval.curY}) rotate(${b_z_eval.angle})`}
              />
              <text x="272" y="145" fill={p.bpRedStart} fontSize="13" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic" fontWeight="600" opacity={backZProg}>
                ∂L/∂z = 1
              </text>
            </g>
          )}

          {backInputsProg > 0.02 && (
            <g opacity={Math.min(1, backInputsProg * 1.4)}>
              <line
                x1={edgeXtoMul.x2}
                y1={edgeXtoMul.y2}
                x2={b_x_eval.curX}
                y2={b_x_eval.curY}
                stroke={p.bpRedStart}
                strokeWidth="2.2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              <polygon
                points="-6,-3.5 0,0 -6,3.5"
                fill={p.bpRedArrow}
                transform={`translate(${b_x_eval.curX}, ${b_x_eval.curY}) rotate(${b_x_eval.angle})`}
              />

              <line
                x1={edgeYtoMul.x2}
                y1={edgeYtoMul.y2}
                x2={b_y_eval.curX}
                y2={b_y_eval.curY}
                stroke={p.bpRedStart}
                strokeWidth="2.2"
                strokeDasharray="5 4"
                filter="url(#vercelGlow)"
              />
              <polygon
                points="-6,-3.5 0,0 -6,3.5"
                fill={p.bpRedArrow}
                transform={`translate(${b_y_eval.curX}, ${b_y_eval.curY}) rotate(${b_y_eval.angle})`}
              />
            </g>
          )}

          {/* Root Node: L (Top) */}
          <g transform={`translate(${coords.loss.x}, ${coords.loss.y})`} opacity={p.bpIdleMinOpacity + (1 - p.bpIdleMinOpacity) * lossNodeProg}>
            <circle
              r={coords.loss.r}
              fill={p.bpNodeFill}
              stroke={backZProg > 0.1 ? "url(#vercelRedRim)" : lossNodeProg > 0.2 ? "url(#vercelBlueRim)" : p.bpNodeIdleStroke}
              strokeWidth={lossNodeProg > 0.2 ? "2.2" : "1.4"}
            />
            <text textAnchor="middle" y="6" fill={p.bpNodeText} fontSize="16" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic" fontWeight="600">
              L
            </text>
          </g>

          {/* Middle Node: Multiply (×) */}
          <g transform={`translate(${coords.mul.x}, ${coords.mul.y})`} opacity={p.bpIdleMinOpacity + (1 - p.bpIdleMinOpacity) * mulNodeProg}>
            <circle
              r={coords.mul.r}
              fill={p.bpNodeFill}
              stroke={backInputsProg > 0.1 ? "url(#vercelRedRim)" : mulNodeProg > 0.2 ? "url(#vercelBlueRim)" : p.bpNodeIdleStroke}
              strokeWidth={mulNodeProg > 0.2 ? "2.2" : "1.4"}
            />
            <text textAnchor="middle" y="8" fill={p.bpNodeText} fontSize="24" fontFamily="system-ui, sans-serif" fontWeight="400">
              ×
            </text>
            <text x="-54" y="5" textAnchor="end" fill={p.bpMulNote} fontSize="13" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic" opacity={lossNodeProg}>
              z = xy = 6
            </text>
          </g>

          {/* Bottom-Left Node: x = 2 */}
          <g transform={`translate(${coords.x.x}, ${coords.x.y})`} opacity={p.bpIdleMinOpacity + (1 - p.bpIdleMinOpacity) * inputsProg}>
            <circle
              r={coords.x.r}
              fill={p.bpNodeFill}
              stroke={backInputsProg > 0.5 ? "url(#vercelRedRim)" : inputsProg > 0.2 ? "url(#vercelBlueRim)" : p.bpNodeIdleStroke}
              strokeWidth={inputsProg > 0.2 ? "2.2" : "1.4"}
            />
            <text textAnchor="middle" y="5" fill={p.bpNodeLeafText} fontSize="14.5" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic" fontWeight="500">
              x=2
            </text>
          </g>

          {/* Bottom-Right Node: y = 3 */}
          <g transform={`translate(${coords.y.x}, ${coords.y.y})`} opacity={p.bpIdleMinOpacity + (1 - p.bpIdleMinOpacity) * inputsProg}>
            <circle
              r={coords.y.r}
              fill={p.bpNodeFill}
              stroke={backInputsProg > 0.5 ? "url(#vercelRedRim)" : inputsProg > 0.2 ? "url(#vercelBlueRim)" : p.bpNodeIdleStroke}
              strokeWidth={inputsProg > 0.2 ? "2.2" : "1.4"}
            />
            <text textAnchor="middle" y="5" fill={p.bpNodeLeafText} fontSize="14.5" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic" fontWeight="500">
              y=3
            </text>
          </g>

          {/* Status & Chain-Rule Formulas at bottom */}
          {forwardTextProg > 0.01 && time < 7.7 && (
            <text x="250" y="372" textAnchor="middle" fill={p.bpBlueArrow} fontSize="14.5" fontFamily="'Inter', sans-serif" fontWeight="600" opacity={forwardTextProg * (1 - transformProg)}>
              Forward Pass: z = 2 × 3 = 6
            </text>
          )}

          {transformProg > 0.01 && time < 10.7 && (
            <text x="250" y="372" textAnchor="middle" fill={p.bpRedStart} fontSize="14.5" fontFamily="'Inter', sans-serif" fontWeight="600" opacity={transformProg}>
              Backward Pass: propagating gradients
            </text>
          )}

          {formulasProg > 0.01 && (
            <g opacity={formulasProg} transform="translate(250, 372)">
              <text x="-105" y="0" textAnchor="middle" fill={p.bpFormulaEq} fontSize="14" fontFamily="'Cambria Math', Georgia, serif">
                <tspan fill={p.bpRedStart} fontStyle="italic">∂L/∂x</tspan> = (∂L/∂z)·y = <tspan fill={p.bpBlueArrow} fontWeight="700">3</tspan>
              </text>
              <text x="105" y="0" textAnchor="middle" fill={p.bpFormulaEq} fontSize="14" fontFamily="'Cambria Math', Georgia, serif">
                <tspan fill={p.bpRedStart} fontStyle="italic">∂L/∂y</tspan> = (∂L/∂z)·x = <tspan fill={p.bpBlueArrow} fontWeight="700">2</tspan>
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}

const FACTOR_3D = 1 - 0.44 * 0.8; // 0.648

// -------------------------------------------------------------
// Lesson 01 & 02: Gradient Descent Animated Video Simulation (2D or 3D Manim)
// -------------------------------------------------------------
function GradientDescentVideoAnimation({ mode = "2d", isLight = false }) {
  const p = ANIMATION_PALETTES[isLight ? "light" : "dark"];
  const dimMode = mode;
  const [time, setTime] = useState(0);
  const animRef = useRef(null);
  const lastTimeRef = useRef(null);
  const canvasRef = useRef(null);

  // 3D Interactive camera drag state
  const [userCamera, setUserCamera] = useState(null); // { theta, phi } or null
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, theta: 0, phi: 0 });

  const duration = dimMode === "3d" ? 15.0 : 10.0;

  useEffect(() => {
    const tick = (now) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;

      setTime((prev) => (prev + dt) % duration);
      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [duration]);

  // Smooth easing helper
  const easeInOut = (p) => (p < 0.5 ? 2 * p * p : -1 + (4 - 2 * p) * p);

  // -----------------------------------------------------------
  // 3D MANIM GRADIENT DESCENT LOGIC & MATHEMATICS
  // L(θ₁, θ₂) = 0.22 * (θ₁² + θ₂²)
  // Position tracker: starts at t = 2.3
  // θ₁ = 0.8 * t, θ₂ = 0.65 * t
  // Learning rate η = 0.8, factor = 1 - 0.44 * 0.8 = 0.648
  // 9 update steps between 5.5s and 11.35s (0.65s per step)
  // -----------------------------------------------------------
  const factor = FACTOR_3D;

  // Compute position parameter t(time)
  const getPositionT = (t) => {
    if (t < 3.5) return 2.3;
    if (t >= 11.35) return 2.3 * Math.pow(factor, 9);

    const stepFloat = (t - 3.5) / 0.87;
    const currentStep = Math.min(8, Math.floor(stepFloat));
    const stepFrac = stepFloat - currentStep;
    const smoothFrac = easeInOut(Math.max(0, Math.min(1, stepFrac)));

    const startVal = 2.3 * Math.pow(factor, currentStep);
    const endVal = 2.3 * Math.pow(factor, currentStep + 1);
    return startVal + (endVal - startVal) * smoothFrac;
  };

  const posT = getPositionT(time);
  const theta1 = 0.8 * posT;
  const theta2 = 0.65 * posT;
  const loss3D = 0.22 * (theta1 * theta1 + theta2 * theta2);

  const stepCount =
    time < 3.5
      ? 0
      : time >= 11.35
      ? 9
      : Math.min(9, Math.floor((time - 3.5) / 0.87) + 1);

  // Animated camera theta: -45 deg to -30 deg at the end
  let baseCameraTheta = (-45 * Math.PI) / 180;
  if (time >= 12.35 && time <= 13.85) {
    const rotProg = (time - 12.35) / 1.5;
    const smoothRot = easeInOut(Math.max(0, Math.min(1, rotProg)));
    baseCameraTheta = ((-45 + 15 * smoothRot) * Math.PI) / 180;
  } else if (time > 13.85) {
    baseCameraTheta = (-30 * Math.PI) / 180;
  }

  const cameraTheta = userCamera ? userCamera.theta : baseCameraTheta;
  const cameraPhi = userCamera ? userCamera.phi : (58 * Math.PI) / 180;

  // 3D Canvas Render Effect
  useEffect(() => {
    if (dimMode !== "3d") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = 560;
    const height = 450;
    const dpr = window.devicePixelRatio || 1;

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // 3D Projection Engine scaled so the entire bowl & L axis fit with zero upper clipping
    const project = (x, y, z) => {
      const cosT = Math.cos(cameraTheta);
      const sinT = Math.sin(cameraTheta);
      const cosP = Math.cos(cameraPhi);
      const sinP = Math.sin(cameraPhi);

      // Camera coordinates with elevation phi and azimuth theta looking at origin
      const xCam = -x * sinT + y * cosT;
      const yCam = (-x * cosT - y * sinT) * cosP + z * sinP;
      const zCam = (x * cosT + y * sinT) * sinP + z * cosP;

      const zoom = 1.02;
      const scale = (height / 7.2) * zoom;
      const screenX = width / 2 + xCam * scale;
      const screenY = height / 2 - yCam * scale + 78;
      return { x: screenX, y: screenY, depth: zCam };
    };

    // 1. Surface Fade-In (0.5s to 2.0s)
    const surfaceAlpha = Math.min(1, Math.max(0, (time - 0.5) / 1.5));

    if (surfaceAlpha > 0.01) {
      // 3D Paraboloid surface mesh: L(u, v) = 0.22 * (u² + v²)
      const N = 26;
      const minU = -2.35, maxU = 2.35;
      const minV = -2.35, maxV = 2.35;
      const du = (maxU - minU) / N;
      const dv = (maxV - minV) / N;

      const { low, mid, high, alpha, grid, gridWidth } = p.gd3dSurface;
      const quads = [];
      for (let i = 0; i < N; i++) {
        const u0 = minU + i * du;
        const u1 = u0 + du;
        for (let j = 0; j < N; j++) {
          const v0 = minV + j * dv;
          const v1 = v0 + dv;

          const z00 = 0.22 * (u0 * u0 + v0 * v0);
          const z10 = 0.22 * (u1 * u1 + v0 * v0);
          const z11 = 0.22 * (u1 * u1 + v1 * v1);
          const z01 = 0.22 * (u0 * u0 + v1 * v1);

          const p00 = project(u0, v0, z00);
          const p10 = project(u1, v0, z10);
          const p11 = project(u1, v1, z11);
          const p01 = project(u0, v1, z01);

          const avgDepth = (p00.depth + p10.depth + p11.depth + p01.depth) / 4;
          const midU = (u0 + u1) / 2;
          const midV = (v0 + v1) / 2;
          const rNorm = Math.min(1, Math.sqrt(midU * midU + midV * midV) / 3.535);

          // Radial gradient interpolation across bowl depth
          let rR, rG, rB;
          if (rNorm < 0.45) {
            const frac = rNorm / 0.45;
            rR = Math.round(low[0] * (1 - frac) + mid[0] * frac);
            rG = Math.round(low[1] * (1 - frac) + mid[1] * frac);
            rB = Math.round(low[2] * (1 - frac) + mid[2] * frac);
          } else {
            const frac = (rNorm - 0.45) / 0.55;
            rR = Math.round(mid[0] * (1 - frac) + high[0] * frac);
            rG = Math.round(mid[1] * (1 - frac) + high[1] * frac);
            rB = Math.round(mid[2] * (1 - frac) + high[2] * frac);
          }

          quads.push({
            pts: [p00, p10, p11, p01],
            depth: avgDepth,
            fillColor: `rgba(${rR}, ${rG}, ${rB}, ${alpha})`,
          });
        }
      }

      // Painter's algorithm: smallest depth (farthest from camera) drawn first
      quads.sort((a, b) => a.depth - b.depth);

      ctx.save();
      ctx.globalAlpha = surfaceAlpha;
      for (const q of quads) {
        ctx.beginPath();
        ctx.moveTo(q.pts[0].x, q.pts[0].y);
        ctx.lineTo(q.pts[1].x, q.pts[1].y);
        ctx.lineTo(q.pts[2].x, q.pts[2].y);
        ctx.lineTo(q.pts[3].x, q.pts[3].y);
        ctx.closePath();

        ctx.fillStyle = q.fillColor;
        ctx.fill();

        // Fine grid lines across paraboloid surface
        ctx.strokeStyle = grid;
        ctx.lineWidth = gridWidth;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Arrow Drawing Helper with wide triangular arrowhead matching Manim
    const draw3DArrow = (p1, p2, color, lineWidth = 3.6, headSize = 9) => {
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 2) return;

      const angle = Math.atan2(dy, dx);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (p.gd3dArrowGlow) {
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;
      }

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(p2.x, p2.y);
      ctx.lineTo(
        p2.x - headSize * Math.cos(angle - Math.PI / 6.5),
        p2.y - headSize * Math.sin(angle - Math.PI / 6.5)
      );
      ctx.lineTo(
        p2.x - headSize * Math.cos(angle + Math.PI / 6.5),
        p2.y - headSize * Math.sin(angle + Math.PI / 6.5)
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // 2. 3D Coordinate Axes (matching screenshot theta1 axis extending left)
    const axesAlpha = Math.min(1, Math.max(0, (time - 0.5) / 1.2));
    if (axesAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = axesAlpha * (p.gd3dArrowGlow ? 0.75 : 0.85);

      // X axis (θ₁) extending to the left with arrow and label matching screenshot
      const xStart = project(2.2, 0, 0);
      const xEnd = project(-2.8, 0, 0);
      draw3DArrow(xStart, xEnd, p.gd3dAxisX, 1.6, 7);

      // Y axis (θ₂)
      const yStart = project(0, 2.2, 0);
      const yEnd = project(0, -2.8, 0);
      draw3DArrow(yStart, yEnd, p.gd3dAxisY, 1.4, 6);

      // Z axis (L) kept cleanly inside the upper rim
      const z0 = project(0, 0, 0);
      const z1 = project(0, 0, 2.5);
      draw3DArrow(z0, z1, p.gd3dAxisZ, 1.2, 6);

      // Axis Labels
      ctx.font = "italic 15px 'Cambria Math', Georgia, serif";
      ctx.fillStyle = p.gd3dAxisLabel;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("θ₁", xEnd.x - 14, xEnd.y - 2);
      ctx.fillText("θ₂", yEnd.x + 14, yEnd.y + 6);
      ctx.fillText("L", z1.x, z1.y - 12);
      ctx.restore();
    }

    // 3. Global Minimum Marker at (0, 0, 0)
    const minAlpha = Math.min(1, Math.max(0, (time - 1.2) / 1.0));
    if (minAlpha > 0.01) {
      const minPt = project(0, 0, 0);
      ctx.save();
      ctx.globalAlpha = minAlpha;

      ctx.beginPath();
      ctx.arc(minPt.x, minPt.y, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = p.green;
      if (p.gd3dArrowGlow) {
        ctx.shadowColor = p.green;
        ctx.shadowBlur = 10;
      }
      ctx.fill();

      ctx.font = "bold 11px system-ui, sans-serif";
      ctx.fillStyle = p.green;
      ctx.textAlign = "center";
      ctx.shadowBlur = 0;
      ctx.fillText("Minimum (0,0)", minPt.x, minPt.y + 16);
      ctx.restore();
    }

    // 4. Descending Ball & the Two Parameter Component Arrows (matching attached image)
    if (time >= 1.5) {
      // Current point on 3D surface
      const curX = theta1;
      const curY = theta2;
      const curZ = loss3D;
      const curPt = project(curX, curY, curZ);

      // Previous step position for magenta trajectory arrow
      const prevStepIdx = time < 3.5 ? 0 : Math.max(0, stepCount - 1);
      const prevT = time < 3.5 ? 2.3 : 2.3 * Math.pow(factor, prevStepIdx);
      const prevX = 0.8 * prevT;
      const prevY = 0.65 * prevT;
      const prevZ = 0.22 * (prevX * prevX + prevY * prevY);
      const prevPt = project(prevX, prevY, prevZ);

      // Persistent trajectory trail
      ctx.save();
      ctx.strokeStyle = p.gd3dTrail;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      const trailPoints = 60;
      const startT = 2.3;
      const endT = posT;
      let started = false;
      for (let s = 0; s <= trailPoints; s++) {
        const frac = s / trailPoints;
        const cT = startT + (endT - startT) * frac;
        const tx = 0.8 * cT;
        const ty = 0.65 * cT;
        const tz = 0.22 * (tx * tx + ty * ty);
        const pt = project(tx, ty, tz);
        if (!started) {
          ctx.moveTo(pt.x, pt.y);
          started = true;
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
      ctx.restore();

      // Bold Magenta Descent Arrow from Previous Position to Current (matches screenshot)
      const distFromPrev = Math.hypot(curPt.x - prevPt.x, curPt.y - prevPt.y);
      if (distFromPrev > 6) {
        // Magenta starting sphere at tail
        ctx.save();
        ctx.beginPath();
        ctx.arc(prevPt.x, prevPt.y, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = p.gd3dMagenta;
        if (p.gd3dArrowGlow) {
          ctx.shadowColor = p.gd3dMagenta;
          ctx.shadowBlur = 8;
        }
        ctx.fill();
        ctx.restore();

        // Bold Magenta arrow connecting down to current point
        draw3DArrow(prevPt, curPt, p.gd3dMagenta, 4.2, 9.5);
      }

      // CURRENT MAGENTA BALL
      ctx.save();
      // Outer halo
      ctx.beginPath();
      ctx.arc(curPt.x, curPt.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = p.gd3dMagentaHalo;
      ctx.fill();

      // Core sphere
      ctx.beginPath();
      ctx.arc(curPt.x, curPt.y, 7, 0, Math.PI * 2);
      ctx.fillStyle = p.gd3dMagenta;
      if (p.gd3dArrowGlow) {
        ctx.shadowColor = p.gd3dMagenta;
        ctx.shadowBlur = 12;
      }
      ctx.fill();

      // Specular shine
      ctx.beginPath();
      ctx.arc(curPt.x - 2, curPt.y - 2, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();

      // TWO PARAMETER COMPONENT ARROWS (shown whenever descending down into the minimum)
      if (time < 12.0 && posT > 0.04) {
        // Step vector scale for clear visibility matching screenshot
        const arrowScale = 2.6;
        const dTheta1 = -0.44 * curX * 0.8 * arrowScale;
        const dTheta2 = -0.44 * curY * 0.8 * arrowScale;

        // 1. Parameter 1 Component (Yellow Arrow along θ₁)
        const p1_3D = {
          x: curX + dTheta1,
          y: curY,
          z: 0.22 * ((curX + dTheta1) ** 2 + curY ** 2),
        };
        const p1_screen = project(p1_3D.x, p1_3D.y, p1_3D.z);
        draw3DArrow(curPt, p1_screen, p.gd3dTheta1, 3.8, 9);

        // 2. Parameter 2 Component (Cyan Arrow along θ₂)
        const p2_3D = {
          x: curX,
          y: curY + dTheta2,
          z: 0.22 * (curX ** 2 + (curY + dTheta2) ** 2),
        };
        const p2_screen = project(p2_3D.x, p2_3D.y, p2_3D.z);
        draw3DArrow(curPt, p2_screen, p.gd3dTheta2, 3.8, 9);

        // 3. Combined Resultant Vector (Magenta Arrow)
        const pBoth_3D = {
          x: curX + dTheta1,
          y: curY + dTheta2,
          z: 0.22 * ((curX + dTheta1) ** 2 + (curY + dTheta2) ** 2),
        };
        const pBoth_screen = project(pBoth_3D.x, pBoth_3D.y, pBoth_3D.z);
        draw3DArrow(curPt, pBoth_screen, p.gd3dMagenta, 4.2, 10);

        // Text badges next to arrowheads
        ctx.save();
        ctx.font = "bold 11px system-ui, sans-serif";
        ctx.shadowBlur = 0;

        // Parameter θ₁ tag
        ctx.fillStyle = p.gd3dTheta1;
        ctx.fillText("θ₁", p1_screen.x - 14, p1_screen.y - 6);

        // Parameter θ₂ tag
        ctx.fillStyle = p.gd3dTheta2;
        ctx.fillText("θ₂", p2_screen.x + 8, p2_screen.y + 12);
        ctx.restore();
      }
    }

    ctx.restore();
  }, [dimMode, time, cameraTheta, cameraPhi, posT, theta1, theta2, loss3D, stepCount, factor, p]);

  // Pointer drag event handlers for 3D Orbiting
  const handlePointerDown = (e) => {
    if (dimMode !== "3d") return;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      theta: cameraTheta,
      phi: cameraPhi,
    };
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || dimMode !== "3d") return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const newTheta = dragStartRef.current.theta + dx * 0.007;
    const newPhi = Math.max(0.18, Math.min(Math.PI / 2 - 0.05, dragStartRef.current.phi + dy * 0.007));
    setUserCamera({ theta: newTheta, phi: newPhi });
  };

  const handlePointerUp = (e) => {
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  // -----------------------------------------------------------
  // 2D GRADIENT DESCENT LOGIC (Single parameter down parabola)
  // L(θ) = (θ - 2.65)²
  // -----------------------------------------------------------
  const progress2D = (time % 10.0) / 10.0;
  const initialTheta2D = 0.45;
  const targetTheta2D = 2.65;
  const currentTheta2D = targetTheta2D + (initialTheta2D - targetTheta2D) * Math.exp(-progress2D * 3.4);
  const loss2D = (currentTheta2D - targetTheta2D) ** 2;
  const derivative2D = 2 * (currentTheta2D - targetTheta2D);

  const axisLeft2D = 54;
  const axisRight2D = 468;
  const axisY2D = 334;
  const topY2D = 104;
  const maxLoss2D = 6.8;
  const thetaMin2D = -0.2;
  const thetaMax2D = 3.8;

  const mapX2D = (t) => axisLeft2D + ((t - thetaMin2D) / (thetaMax2D - thetaMin2D)) * (axisRight2D - axisLeft2D);
  const mapY2D = (l) => axisY2D - (Math.min(maxLoss2D, l) / maxLoss2D) * (axisY2D - topY2D);
  const ballX2D = mapX2D(currentTheta2D);
  const ballY2D = mapY2D(loss2D);
  const targetX2D = mapX2D(targetTheta2D);

  const scaleX2D = (axisRight2D - axisLeft2D) / (thetaMax2D - thetaMin2D);
  const scaleY2D = (axisY2D - topY2D) / maxLoss2D;
  const scaleFactor2D = scaleY2D / scaleX2D;

  // Tangent line unit vector (mathematically exact derivative on screen)
  // Screen Y increases downwards: dY_screen / dX_screen = - derivative * scaleFactor
  const slopeScreen2D = -derivative2D * scaleFactor2D;
  const tangentLen2D = Math.sqrt(1 + slopeScreen2D * slopeScreen2D);
  const tangentUx = 1 / tangentLen2D;
  const tangentUy = slopeScreen2D / tangentLen2D;

  // Tangent line segment: length 84px (half-length 42px)
  const tangentHalf = 42;
  const tanX1 = ballX2D - tangentHalf * tangentUx;
  const tanY1 = ballY2D - tangentHalf * tangentUy;
  const tanX2 = ballX2D + tangentHalf * tangentUx;
  const tanY2 = ballY2D + tangentHalf * tangentUy;

  // Step vector down slope towards the minimum
  const stepDirX = -Math.sign(derivative2D) * tangentUx;
  const stepDirY = -Math.sign(derivative2D) * tangentUy;
  const arrowDist = Math.min(28, Math.max(12, Math.abs(derivative2D) * 7));
  const arrowStartX = ballX2D - (arrowDist + 6) * stepDirX;
  const arrowStartY = ballY2D - (arrowDist + 6) * stepDirY;
  const arrowEndX = ballX2D - 6 * stepDirX;
  const arrowEndY = ballY2D - 6 * stepDirY;

  const curvePoints2D = [];
  for (let t = -0.15; t <= 3.7; t += 0.05) {
    const l = (t - targetTheta2D) ** 2;
    if (l <= maxLoss2D + 0.3) {
      curvePoints2D.push(`${mapX2D(t).toFixed(1)},${mapY2D(l).toFixed(1)}`);
    }
  }
  const pathD2D = `M ${curvePoints2D.join(" L ")}`;
  const firstPt2D = curvePoints2D[0].split(",");
  const lastPt2D = curvePoints2D[curvePoints2D.length - 1].split(",");
  const fillD2D = `${pathD2D} L ${lastPt2D[0]},${axisY2D} L ${firstPt2D[0]},${axisY2D} Z`;

  return (
    <div className="mlp-video-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
      {/* 3D MANIM VIEWPORT */}
      {dimMode === "3d" ? (
        <div
          className="mlp-video-canvas-wrap"
          style={{ background: "transparent", cursor: "grab" }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={() => setUserCamera(null)}
        >
          <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              <canvas
                ref={canvasRef}
                style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", borderRadius: "6px", touchAction: "none" }}
              />

              {/* SVG Overlay: MathTex Equations & Fixed-in-frame Labels */}
              <svg viewBox="0 0 560 450" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
                {/* 1. Title */}
                <text x="280" y="26" textAnchor="middle" fill={p.title} fontSize="19" fontFamily="'Inter', sans-serif" fontWeight="700">
                  Gradient Descent in 3D
                </text>

                {/* 2. Loss Equation Card (UL) */}
                {time >= 1.0 && (
                  <g transform="translate(20, 52)">
                    <rect x="-6" y="-13" width="162" height="26" rx="6" fill={p.gd3dCardFill} stroke={p.gd3dCardStroke} strokeWidth="1" />
                    <text x="75" y="4" textAnchor="middle" fill={p.title} fontSize="12" fontFamily="'Cambria Math', Georgia, serif" fontStyle="italic">
                      L(θ₁,θ₂) = 0.22(θ₁² + θ₂²)
                    </text>
                  </g>
                )}

                {/* 3. Update Rule Card (UR) */}
                {time >= 2.5 && (
                  <g transform="translate(382, 52)">
                    <rect x="-6" y="-13" width="162" height="26" rx="6" fill={p.gd3dRuleFill} stroke={p.gd3dRuleStroke} strokeWidth="1" />
                    <text x="75" y="4" textAnchor="middle" fill={p.gd3dRuleText} fontSize="12" fontFamily="'Cambria Math', Georgia, serif" fontWeight="600">
                      θ_new = θ − η∇L (η=0.8)
                    </text>
                  </g>
                )}

                {/* 4. Two Parameter Gradient Arrows Legend (clean row below equation cards) */}
                {time >= 1.5 && (
                  <g transform="translate(280, 82)">
                    <rect x="-126" y="-11" width="252" height="22" rx="11" fill={p.gd3dCardFill} stroke={p.gd3dCardStroke} strokeWidth="1" />
                    <circle cx="-106" cy="0" r="4" fill={p.gd3dTheta1} />
                    <text x="-96" y="3.5" fill={p.gd3dTheta1} fontSize="10" fontWeight="700" fontFamily="system-ui">θ₁</text>
                    <circle cx="-42" cy="0" r="4" fill={p.gd3dTheta2} />
                    <text x="-31" y="3.5" fill={p.gd3dTheta2} fontSize="10" fontWeight="700" fontFamily="system-ui">θ₂</text>
                    <circle cx="24" cy="0" r="4" fill={p.gd3dMagenta} />
                    <text x="35" y="3.5" fill={p.gd3dMagenta} fontSize="10" fontWeight="700" fontFamily="system-ui">Step (−η∇L)</text>
                  </g>
                )}

                {/* 5. Highlight Converged Result */}
                {time >= 11.35 && (
                  <text x="280" y="414" textAnchor="middle" fill={p.green} fontSize="13.5" fontFamily="'Inter', sans-serif" fontWeight="700" letterSpacing="0.02em">
                    Loss decreases toward the minimum
                  </text>
                )}

                {/* Drag Hint */}
                <text x="280" y="434" textAnchor="middle" fill={p.mutedText} fontSize="9.5" fontFamily="'Inter', sans-serif">
                  Drag surface to orbit 3D camera
                </text>
              </svg>
            </div>
          </div>
        </div>
      ) : (
        /* 2D OPTIMIZATION VIEWPORT */
        <div className="mlp-video-canvas-wrap" style={{ background: "transparent" }}>
          <svg viewBox="0 0 500 395" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
            <defs>
              <linearGradient id="curveFill2D" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={p.green} stopOpacity={p.gdCurveOpacity} />
                <stop offset="100%" stopColor={p.green} stopOpacity="0.0" />
              </linearGradient>
              <marker id="tangentArrowHead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M 0 0 L 6 3 L 0 6 Z" fill={p.green} />
              </marker>
              <marker id="bottomArrowHead" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                <path d="M 0 0 L 6 3 L 0 6 Z" fill={p.green} />
              </marker>
            </defs>

            {/* Top Math Formulation in the empty space above the parabola */}
            <g transform="translate(270, 42)">
              {/* θ ← θ − η */}
              <text
                x="-34"
                y="2"
                textAnchor="end"
                fontFamily="'Inter', -apple-system, sans-serif"
                fontSize="21"
                fontWeight="600"
              >
                <tspan fill={p.gdTheta} fontStyle="italic">θ</tspan>
                <tspan fill={p.gdEqSymbol} fontWeight="400" dx="7"> ← </tspan>
                <tspan fill={p.gdTheta} fontStyle="italic" dx="7">θ</tspan>
                <tspan fill={p.gdEqSymbol} fontWeight="400" dx="7"> − </tspan>
                <tspan fill={p.gdEta} fontStyle="italic" dx="7">η</tspan>
              </text>

              {/* Fraction: dL / dθ */}
              <g transform="translate(-18, 0)">
                {/* Numerator: dL */}
                <text
                  x="18"
                  y="-7"
                  textAnchor="middle"
                  fontFamily="'Inter', -apple-system, sans-serif"
                  fontSize="16"
                  fontWeight="600"
                  fill={p.gdEta}
                >
                  <tspan fontStyle="normal">d</tspan>
                  <tspan fontStyle="italic">L</tspan>
                </text>

                {/* Fraction Line */}
                <line
                  x1="2"
                  y1="-2"
                  x2="34"
                  y2="-2"
                  stroke={p.gdEta}
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />

                {/* Denominator: dθ */}
                <text
                  x="18"
                  y="16"
                  textAnchor="middle"
                  fontFamily="'Inter', -apple-system, sans-serif"
                  fontSize="16"
                  fontWeight="600"
                  fill={p.gdEta}
                >
                  <tspan fontStyle="normal">d</tspan>
                  <tspan fontStyle="italic">θ</tspan>
                </text>
              </g>
            </g>

            {/* Active Live Parameter Readout Badge */}
            <g transform="translate(270, 76)" textAnchor="middle">
              <rect
                x="-148"
                y="-10"
                width="296"
                height="20"
                rx="10"
                fill={p.gdBadgeFill}
                stroke={p.gdBadgeStroke}
                strokeWidth="1"
              />
              <text
                x="0"
                y="4"
                fill={p.gdBadgeText}
                fontSize="10"
                fontFamily="'Fira Code', 'Roboto Mono', monospace"
                fontWeight="500"
              >
                η = <tspan fill={p.gdEta}>0.15</tspan> · θ = <tspan fill={p.gdTheta}>{fmt(currentTheta2D)}</tspan> · dL/dθ = <tspan fill={p.gdEta}>{fmt(derivative2D)}</tspan>
              </text>
            </g>

            {/* Coordinate Axes */}
            {/* L Axis (Vertical) */}
            <line x1="45" y1={topY2D - 10} x2="45" y2={axisY2D} stroke={p.gdAxis} strokeWidth="1.5" />
            <line x1="41" y1={topY2D - 10} x2="49" y2={topY2D - 10} stroke={p.gdAxis} strokeWidth="1.5" />
            <text x="32" y={topY2D - 5} fill={p.gdAxisLabel} fontSize="16" fontStyle="italic" fontFamily="serif" fontWeight="700">
              L
            </text>

            {/* Horizontal Axis */}
            <line x1="45" y1={axisY2D} x2={axisRight2D + 15} y2={axisY2D} stroke={p.gdAxis} strokeWidth="1.5" />

            {/* Axis Tick Marks */}
            {[0, 1, 2, 3].map((val) => (
              <g key={val}>
                <line
                  x1={mapX2D(val)}
                  y1={axisY2D - 3}
                  x2={mapX2D(val)}
                  y2={axisY2D + 5}
                  stroke={p.gdTick}
                  strokeWidth="1.2"
                />
                <text
                  x={mapX2D(val)}
                  y={axisY2D + 18}
                  fill={p.gdTick}
                  fontSize="9.5"
                  fontFamily="'Inter', sans-serif"
                  textAnchor="middle"
                >
                  {val}
                </text>
              </g>
            ))}

            {/* Parabolic Loss Curve */}
            <path d={fillD2D} fill="url(#curveFill2D)" />
            <path d={pathD2D} fill="none" stroke={p.green} strokeWidth="2.5" />

            {/* Tangent Line Slope (Moving strictly tangent, touching at exactly one point) */}
            <line
              x1={tanX1}
              y1={tanY1}
              x2={tanX2}
              y2={tanY2}
              stroke={p.gdTangent}
              strokeWidth="1.8"
              strokeLinecap="round"
            />

            {/* Descent Arrow along Tangent Line */}
            {arrowDist >= 10 && (
              <g>
                {/* Origin anchor dot on tangent line */}
                <circle cx={arrowStartX} cy={arrowStartY} r="2.8" fill={p.gdAnchorDot} />
                {/* Descent vector arrow pointing along tangent towards minimum */}
                <line
                  x1={arrowStartX}
                  y1={arrowStartY}
                  x2={arrowEndX}
                  y2={arrowEndY}
                  stroke={p.green}
                  strokeWidth="2.4"
                  markerEnd="url(#tangentArrowHead)"
                />
              </g>
            )}

            {/* Dashed Vertical Projection from Ball to Horizontal Axis */}
            <line
              x1={ballX2D}
              y1={ballY2D}
              x2={ballX2D}
              y2={axisY2D}
              stroke={p.gdProjDash}
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />

            {/* Horizontal Step Bracket / Distance between θ and θ* */}
            {ballX2D < targetX2D - 6 && (
              <g stroke={p.gdStepBracket} strokeWidth="1.8">
                <line x1={ballX2D} y1={axisY2D - 14} x2={targetX2D} y2={axisY2D - 14} />
                <line x1={ballX2D} y1={axisY2D - 19} x2={ballX2D} y2={axisY2D - 9} />
                <line x1={targetX2D} y1={axisY2D - 19} x2={targetX2D} y2={axisY2D - 9} />
              </g>
            )}

            {/* Horizontal Axis Parameter θ Indicator */}
            <circle cx={ballX2D} cy={axisY2D} r="10" fill={p.gdThetaSoft} />
            <circle cx={ballX2D} cy={axisY2D} r="5" fill={p.gdTheta} />
            <text
              x={ballX2D}
              y={axisY2D - 22}
              textAnchor="middle"
              fill={p.gdTheta}
              fontSize="14"
              fontFamily="serif"
              fontStyle="italic"
              fontWeight="700"
            >
              θ
            </text>

            {/* Horizontal Axis Minimum θ* Indicator */}
            <circle cx={targetX2D} cy={axisY2D} r="10" fill={p.greenSoft} />
            <circle cx={targetX2D} cy={axisY2D} r="5" fill={p.green} />
            <text
              x={targetX2D + 16}
              y={axisY2D - 18}
              textAnchor="start"
              fill={p.green}
              fontSize="14"
              fontFamily="serif"
              fontStyle="italic"
              fontWeight="700"
            >
              θ*
            </text>

            {/* Direction Arrow Below Axis */}
            {ballX2D < targetX2D - 12 && (
              <line
                x1={ballX2D}
                y1={axisY2D + 16}
                x2={ballX2D + Math.min(26, targetX2D - ballX2D)}
                y2={axisY2D + 16}
                stroke={p.green}
                strokeWidth="2.4"
                markerEnd="url(#bottomArrowHead)"
              />
            )}

            {/* Rolling Optimization Ball on Parabola */}
            <circle cx={ballX2D} cy={ballY2D} r="13" fill={p.gdBallHalo} />
            <circle cx={ballX2D} cy={ballY2D} r="6.5" fill={p.gdBallFill} stroke={p.gdBallStroke} strokeWidth="1.5" />
          </svg>
        </div>
      )}
    </div>
  );
}
