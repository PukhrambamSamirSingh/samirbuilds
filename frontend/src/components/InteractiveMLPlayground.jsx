import { useState, useEffect, useMemo, useRef } from "react";
import { useTheme } from "../context/ThemeContext";
import { useCrispDpr } from "../utils/display";
import "./InteractiveMLPlayground.css";

const lessons = [
  {
    id: "descent-2d",
    title: "Gradient Descent",
    subtitle: "See how the model finds the best solution",
  },
  {
    id: "descent-3d",
    title: "3D Surface Plot",
    subtitle: "Explore loss landscape in 3D",
  },
  {
    id: "backprop",
    title: "Backpropagation",
    subtitle: "See how gradients flow through nodes",
  },
];

function LessonHeaderIcon({ id }) {
  if (id === "descent-2d") {
    return (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 4v16h16" />
        <path d="M7 15.5l4-4 3 2.5 5-6.5" />
        <circle cx="11" cy="11.5" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="14" cy="14" r="1.3" fill="currentColor" stroke="none" />
        <circle cx="19" cy="7.5" r="1.3" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (id === "descent-3d") {
    return (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5L20 7v10l-8 4.5L4 17V7z" />
        <path d="M12 12L20 7" />
        <path d="M12 12v9.5" />
        <path d="M12 12L4 7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9.5" y="3.5" width="5" height="4" rx="1" />
      <rect x="4" y="16" width="5" height="4" rx="1" />
      <rect x="15" y="16" width="5" height="4" rx="1" />
      <path d="M12 7.5V12" />
      <path d="M6.5 16v-2.2a1.8 1.8 0 0 1 1.8-1.8h7.4a1.8 1.8 0 0 1 1.8 1.8V16" />
    </svg>
  );
}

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
    gd3dMeshLine: "rgba(10, 14, 22, 0.56)",
    gd3dFloorFill: "rgba(18, 22, 34, 0.52)",
    gd3dFloorBorder: "rgba(148, 163, 184, 0.25)",
    gd3dContourAlpha: 0.85,
    gd3dPathStroke: "#0b0f17",
    gd3dPathHalo: "rgba(255, 255, 255, 0.72)",
    gd3dAxis: "rgba(148, 163, 184, 0.72)",
    gd3dAxisLabel: "#cbd5e1",
  },
  light: {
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
    gd3dMeshLine: "rgba(15, 23, 42, 0.50)",
    gd3dFloorFill: "rgba(255, 255, 255, 0.72)",
    gd3dFloorBorder: "rgba(15, 23, 42, 0.16)",
    gd3dContourAlpha: 0.72,
    gd3dPathStroke: "#111827",
    gd3dPathHalo: "rgba(255, 255, 255, 0.45)",
    gd3dAxis: "rgba(51, 65, 85, 0.65)",
    gd3dAxisLabel: "#1e293b",
  },
};

const fmt = (n) => Number.isFinite(n) ? (Math.abs(n) < 0.0001 ? "0.0000" : n.toFixed(4)) : "—";

/**
 * Runs an auto-looping animation clock only while its container is within the
 * viewport, capping tick rate on compact mobile screens for smoother scrolling.
 */
function useVisibilityAnimationTime(duration, containerRef) {
  const [time, setTime] = useState(0);
  const [isVisible, setIsVisible] = useState(() => typeof IntersectionObserver === "undefined");

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "120px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [containerRef]);

  useEffect(() => {
    if (!isVisible) return undefined;

    const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return undefined;

    const isCompact = typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
    const minFrameMs = isCompact ? 32 : 16;

    let animId = null;
    let lastNow = null;

    const tick = (now) => {
      if (lastNow === null) {
        lastNow = now;
      } else {
        const elapsedMs = now - lastNow;
        if (elapsedMs >= minFrameMs) {
          const dt = Math.min(0.1, elapsedMs / 1000);
          lastNow = now;
          setTime((prev) => (prev + dt) % duration);
        }
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [duration, isVisible]);

  return time;
}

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
            <header className="mlp-card-header">
              <div className="mlp-card-icon" aria-hidden="true">
                <LessonHeaderIcon id={card.id} />
              </div>
              <div className="mlp-card-titles">
                <h3 className="mlp-card-title">{card.title}</h3>
                <p className="mlp-card-sub">{card.subtitle}</p>
              </div>
            </header>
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
  const containerRef = useRef(null);
  const duration = 14.8; // 14.8s complete Manim BackpropScene cycle
  const time = useVisibilityAnimationTime(duration, containerRef);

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
    <div ref={containerRef} className="mlp-video-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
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

          {/* Forward glowing blue dashed paths (no SVG blur filter to keep mobile scroll fast) */}
          {forwardArrowsProg > 0.02 && (
            <g opacity={isBackward ? 0.25 : Math.min(1, forwardArrowsProg * 1.4)}>
              <line x1={edgeXtoMul.x1} y1={edgeXtoMul.y1} x2={f_x_eval.curX} y2={f_x_eval.curY} stroke={p.bpBlueLine} strokeWidth="4.5" strokeOpacity="0.20" />
              <line x1={edgeXtoMul.x1} y1={edgeXtoMul.y1} x2={f_x_eval.curX} y2={f_x_eval.curY} stroke={p.bpBlueLine} strokeWidth="2" strokeDasharray="5 4" />
              {!isBackward && (
                <polygon
                  points="-6,-3.5 0,0 -6,3.5"
                  fill={p.bpBlueArrow}
                  transform={`translate(${f_x_eval.curX}, ${f_x_eval.curY}) rotate(${f_x_eval.angle})`}
                />
              )}

              <line x1={edgeYtoMul.x1} y1={edgeYtoMul.y1} x2={f_y_eval.curX} y2={f_y_eval.curY} stroke={p.bpBlueLine} strokeWidth="4.5" strokeOpacity="0.20" />
              <line x1={edgeYtoMul.x1} y1={edgeYtoMul.y1} x2={f_y_eval.curX} y2={f_y_eval.curY} stroke={p.bpBlueLine} strokeWidth="2" strokeDasharray="5 4" />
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
              <line x1={edgeMultoLoss.x1} y1={edgeMultoLoss.y1} x2={f_z_eval.curX} y2={f_z_eval.curY} stroke={p.bpBlueLine} strokeWidth="4.5" strokeOpacity="0.20" />
              <line x1={edgeMultoLoss.x1} y1={edgeMultoLoss.y1} x2={f_z_eval.curX} y2={f_z_eval.curY} stroke={p.bpBlueLine} strokeWidth="2" strokeDasharray="5 4" />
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
              <line x1={edgeMultoLoss.x2} y1={edgeMultoLoss.y2} x2={b_z_eval.curX} y2={b_z_eval.curY} stroke={p.bpRedStart} strokeWidth="4.5" strokeOpacity="0.22" />
              <line x1={edgeMultoLoss.x2} y1={edgeMultoLoss.y2} x2={b_z_eval.curX} y2={b_z_eval.curY} stroke={p.bpRedStart} strokeWidth="2.2" strokeDasharray="5 4" />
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
              <line x1={edgeXtoMul.x2} y1={edgeXtoMul.y2} x2={b_x_eval.curX} y2={b_x_eval.curY} stroke={p.bpRedStart} strokeWidth="4.5" strokeOpacity="0.22" />
              <line x1={edgeXtoMul.x2} y1={edgeXtoMul.y2} x2={b_x_eval.curX} y2={b_x_eval.curY} stroke={p.bpRedStart} strokeWidth="2.2" strokeDasharray="5 4" />
              <polygon
                points="-6,-3.5 0,0 -6,3.5"
                fill={p.bpRedArrow}
                transform={`translate(${b_x_eval.curX}, ${b_x_eval.curY}) rotate(${b_x_eval.angle})`}
              />

              <line x1={edgeYtoMul.x2} y1={edgeYtoMul.y2} x2={b_y_eval.curX} y2={b_y_eval.curY} stroke={p.bpRedStart} strokeWidth="4.5" strokeOpacity="0.22" />
              <line x1={edgeYtoMul.x2} y1={edgeYtoMul.y2} x2={b_y_eval.curX} y2={b_y_eval.curY} stroke={p.bpRedStart} strokeWidth="2.2" strokeDasharray="5 4" />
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

const JET_STOPS = [
  { t: 0.0, rgb: [38, 62, 184] },
  { t: 0.16, rgb: [45, 128, 224] },
  { t: 0.34, rgb: [70, 200, 186] },
  { t: 0.5, rgb: [168, 222, 92] },
  { t: 0.66, rgb: [252, 212, 56] },
  { t: 0.84, rgb: [242, 102, 34] },
  { t: 1.0, rgb: [162, 18, 24] },
];

function sampleJetColor(t, shade = 1) {
  const clamped = Math.max(0, Math.min(1, t));
  for (let i = 0; i < JET_STOPS.length - 1; i++) {
    const a = JET_STOPS[i];
    const b = JET_STOPS[i + 1];
    if (clamped <= b.t) {
      const f = (clamped - a.t) / (b.t - a.t);
      const r = Math.min(255, Math.round((a.rgb[0] + (b.rgb[0] - a.rgb[0]) * f) * shade));
      const g = Math.min(255, Math.round((a.rgb[1] + (b.rgb[1] - a.rgb[1]) * f) * shade));
      const bl = Math.min(255, Math.round((a.rgb[2] + (b.rgb[2] - a.rgb[2]) * f) * shade));
      return [r, g, bl];
    }
  }
  const last = JET_STOPS[JET_STOPS.length - 1].rgb;
  return [Math.min(255, Math.round(last[0] * shade)), Math.min(255, Math.round(last[1] * shade)), Math.min(255, Math.round(last[2] * shade))];
}

function surfaceZ3D(u, v) {
  const backSlope = 0.42 * (v + 2.15);
  const peakRedBack = 1.18 * Math.exp(-((u + 1.85) ** 2 + (v - 1.8) ** 2) / 3.2);
  const peakRightRim = 0.78 * Math.exp(-((u - 2.1) ** 2 + (v - 1.35) ** 2) / 2.1);
  const saddleMid = 0.34 * Math.exp(-((u - 0.35) ** 2 + (v - 0.25) ** 2) / 0.85);
  const valleyLeftMain = -1.35 * Math.exp(-((u + 0.15) ** 2 + (v + 0.85) ** 2) / 0.72);
  const valleyRightSecond = -1.32 * Math.exp(-((u - 1.35) ** 2 + (v + 0.55) ** 2) / 0.65);
  const edgeRipple = 0.2 * Math.sin(u * 1.65 + 0.5) * Math.cos(v * 1.35 - 0.2);
  return backSlope + peakRedBack + peakRightRim + saddleMid + valleyLeftMain + valleyRightSecond + edgeRipple;
}

const CONTOUR_CASES = [
  [],
  [[3, 0]],
  [[0, 1]],
  [[3, 1]],
  [[1, 2]],
  [[3, 0], [1, 2]],
  [[0, 2]],
  [[3, 2]],
  [[3, 2]],
  [[0, 2]],
  [[0, 1], [2, 3]],
  [[1, 2]],
  [[3, 1]],
  [[0, 1]],
  [[3, 0]],
  [],
];

function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return [
    0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
  ];
}

function buildLandscapeScene3D() {
  const width = 560;
  const height = 450;
  const theta = (-44 * Math.PI) / 180;
  const phi = (58 * Math.PI) / 180;
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const cosP = Math.cos(phi);
  const sinP = Math.sin(phi);

  const project = (x, y, z) => {
    const xCam = -x * sinT + y * cosT;
    const yCam = (-x * cosT - y * sinT) * cosP + z * sinP;
    const zCam = (x * cosT + y * sinT) * sinP + z * cosP;
    const scale = 58;
    return {
      x: width / 2 + xCam * scale * 1.12,
      y: height / 2 - (yCam - 0.5) * scale,
      depth: zCam,
    };
  };

  const minU = -2.3;
  const maxU = 2.3;
  const minV = -2.15;
  const maxV = 2.15;

  // Sample heights to normalize Jet colormap across exact surface range
  const surfN = 32;
  const du = (maxU - minU) / surfN;
  const dv = (maxV - minV) / surfN;
  let zMin = Infinity;
  let zMax = -Infinity;
  const zGrid = [];
  for (let i = 0; i <= surfN; i++) {
    const row = [];
    const u = minU + i * du;
    for (let j = 0; j <= surfN; j++) {
      const z = surfaceZ3D(u, minV + j * dv);
      if (z < zMin) zMin = z;
      if (z > zMax) zMax = z;
      row.push(z);
    }
    zGrid.push(row);
  }
  const zSpan = zMax - zMin || 1;

  // Surface quads sorted back-to-front by camera depth
  const quads = [];
  for (let i = 0; i < surfN; i++) {
    const u0 = minU + i * du;
    const u1 = u0 + du;
    for (let j = 0; j < surfN; j++) {
      const v0 = minV + j * dv;
      const v1 = v0 + dv;
      const z00 = zGrid[i][j];
      const z10 = zGrid[i + 1][j];
      const z11 = zGrid[i + 1][j + 1];
      const z01 = zGrid[i][j + 1];

      const p00 = project(u0, v0, z00);
      const p10 = project(u1, v0, z10);
      const p11 = project(u1, v1, z11);
      const p01 = project(u0, v1, z01);

      const avgZ = (z00 + z10 + z11 + z01) / 4;
      const tNorm = (avgZ - zMin) / zSpan;

      // Directional surface shading based on gradient slope for crisp 3D depth
      const dzdu = (z10 - z00 + z11 - z01) / (2 * du);
      const dzdv = (z01 - z00 + z11 - z10) / (2 * dv);
      const shade = Math.max(0.84, Math.min(1.06, 0.96 - dzdu * 0.045 + dzdv * 0.035));
      const [r, g, b] = sampleJetColor(tNorm, shade);

      quads.push({
        pts: [p00, p10, p11, p01],
        depth: (p00.depth + p10.depth + p11.depth + p01.depth) / 4,
        fill: `rgb(${r}, ${g}, ${b})`,
      });
    }
  }
  quads.sort((a, b) => a.depth - b.depth);

  // Contour projection floor plane below surface
  const contourZ = -1.55;
  const floorQuad = [
    project(minU, minV, contourZ),
    project(maxU, minV, contourZ),
    project(maxU, maxV, contourZ),
    project(minU, maxV, contourZ),
  ];

  // Marching Squares iso-contour segments on the floor plane
  const contN = 42;
  const cdu = (maxU - minU) / contN;
  const cdv = (maxV - minV) / contN;
  const cGrid = [];
  for (let i = 0; i <= contN; i++) {
    const row = [];
    const u = minU + i * cdu;
    for (let j = 0; j <= contN; j++) {
      row.push(surfaceZ3D(u, minV + j * cdv));
    }
    cGrid.push(row);
  }

  const contourLevels = [];
  const levelCount = 16;
  const interp = (a, b, za, zb, lvl) => a + (b - a) * Math.max(0, Math.min(1, (lvl - za) / (zb - za || 1e-6)));

  for (let l = 1; l < levelCount; l++) {
    const tLevel = l / levelCount;
    const lvl = zMin + tLevel * zSpan;
    const [r, g, b] = sampleJetColor(tLevel, 0.96);
    const segments = [];

    for (let i = 0; i < contN; i++) {
      const u0 = minU + i * cdu;
      const u1 = u0 + cdu;
      for (let j = 0; j < contN; j++) {
        const v0 = minV + j * cdv;
        const v1 = v0 + cdv;
        const z0 = cGrid[i][j];
        const z1 = cGrid[i + 1][j];
        const z2 = cGrid[i + 1][j + 1];
        const z3 = cGrid[i][j + 1];

        const mask = (z0 >= lvl ? 1 : 0) | (z1 >= lvl ? 2 : 0) | (z2 >= lvl ? 4 : 0) | (z3 >= lvl ? 8 : 0);
        const edges = CONTOUR_CASES[mask];
        if (!edges.length) continue;

        const edgePt = (edge) => {
          if (edge === 0) return project(interp(u0, u1, z0, z1, lvl), v0, contourZ);
          if (edge === 1) return project(u1, interp(v0, v1, z1, z2, lvl), contourZ);
          if (edge === 2) return project(interp(u1, u0, z2, z3, lvl), v1, contourZ);
          return project(u0, interp(v1, v0, z3, z0, lvl), contourZ);
        };

        for (const [eA, eB] of edges) {
          segments.push([edgePt(eA), edgePt(eB)]);
        }
      }
    }
    contourLevels.push({ color: `${r}, ${g}, ${b}`, segments });
  }

  // Smooth winding descent trajectory hugging the 3D surface from red peak into left blue valley
  const ctrl = [
    [-1.45, 1.48],
    [-1.3, 1.36],
    [-0.55, 1.15],
    [0.52, 1.02],
    [1.12, 0.45],
    [0.88, -0.22],
    [0.24, -0.68],
    [-0.24, -0.72],
    [-0.4, -0.58],
  ];
  const curvePts = [];
  const segCount = ctrl.length - 3;
  const samplesPerSeg = 14;
  for (let s = 0; s < segCount; s++) {
    for (let k = 0; k < samplesPerSeg; k++) {
      const [u, v] = catmullRomPoint(ctrl[s], ctrl[s + 1], ctrl[s + 2], ctrl[s + 3], k / samplesPerSeg);
      curvePts.push(project(u, v, surfaceZ3D(u, v) + 0.055));
    }
  }
  const [uEnd, vEnd] = ctrl[ctrl.length - 2];
  curvePts.push(project(uEnd, vEnd, surfaceZ3D(uEnd, vEnd) + 0.055));

  // Connected 3D coordinate triad (L, θ₂, θ₁) framing the contour base & surface
  const pad = 0.12;
  const axMinU = minU - pad;
  const axMaxU = maxU + pad;
  const axMinV = minV - pad;
  const axMaxV = maxV + pad;
  const unitOut = (p0, p1) => {
    const len = Math.hypot(p1.x - p0.x, p1.y - p0.y) || 1;
    return { x: (p1.x - p0.x) / len, y: (p1.y - p0.y) / len };
  };

  const lEnd = project(axMinU, axMinV, 2.95);
  const axes3D = [
    {
      start: project(axMinU, axMinV, contourZ),
      end: lEnd,
      ticks: [-1.0, 0.0, 1.0, 2.0].map((z) => project(axMinU, axMinV, z)),
      tickDir: { x: -1, y: 0 },
      labelPos: { x: lEnd.x - 16, y: lEnd.y + 8 },
      base: "L",
      sub: "",
    },
    {
      start: project(axMinU, axMinV, contourZ),
      end: project(axMaxU, axMinV, contourZ),
      ticks: [-1.5, -0.75, 0, 0.75, 1.5].map((u) => project(u, axMinV, contourZ)),
      tickDir: unitOut(project(0, axMinV, contourZ), project(0, axMinV - 0.4, contourZ)),
      labelPos: project(-0.1, minV - 0.62, contourZ),
      base: "θ",
      sub: "2",
    },
    {
      start: project(axMaxU, axMinV, contourZ),
      end: project(axMaxU, axMaxV, contourZ),
      ticks: [-1.5, -0.75, 0, 0.75, 1.5].map((v) => project(axMaxU, v, contourZ)),
      tickDir: unitOut(project(axMaxU, 0, contourZ), project(axMaxU + 0.4, 0, contourZ)),
      labelPos: project(maxU + 0.62, 0.1, contourZ),
      base: "θ",
      sub: "1",
    },
  ];

  return { width, height, quads, floorQuad, contourLevels, curvePts, axes3D };
}

// Precomputed 2D plot geometry so animation frames avoid regenerating parabola path strings
const INITIAL_THETA_2D = 0.45;
const TARGET_THETA_2D = 2.65;
const AXIS_LEFT_2D = 54;
const AXIS_RIGHT_2D = 468;
const AXIS_Y_2D = 334;
const TOP_Y_2D = 104;
const MAX_LOSS_2D = 6.8;
const THETA_MIN_2D = -0.2;
const THETA_MAX_2D = 3.8;
const SCALE_X_2D = (AXIS_RIGHT_2D - AXIS_LEFT_2D) / (THETA_MAX_2D - THETA_MIN_2D);
const SCALE_Y_2D = (AXIS_Y_2D - TOP_Y_2D) / MAX_LOSS_2D;
const SCALE_FACTOR_2D = SCALE_Y_2D / SCALE_X_2D;

const mapX2D = (t) => AXIS_LEFT_2D + ((t - THETA_MIN_2D) / (THETA_MAX_2D - THETA_MIN_2D)) * (AXIS_RIGHT_2D - AXIS_LEFT_2D);
const mapY2D = (l) => AXIS_Y_2D - (Math.min(MAX_LOSS_2D, l) / MAX_LOSS_2D) * (AXIS_Y_2D - TOP_Y_2D);
const TARGET_X_2D = mapX2D(TARGET_THETA_2D);

function buildCurve2D() {
  const pts = [];
  for (let t = -0.15; t <= 3.7; t += 0.05) {
    const l = (t - TARGET_THETA_2D) ** 2;
    if (l <= MAX_LOSS_2D + 0.3) {
      pts.push(`${mapX2D(t).toFixed(1)},${mapY2D(l).toFixed(1)}`);
    }
  }
  const pathD2D = `M ${pts.join(" L ")}`;
  const first = pts[0].split(",");
  const last = pts[pts.length - 1].split(",");
  const fillD2D = `${pathD2D} L ${last[0]},${AXIS_Y_2D} L ${first[0]},${AXIS_Y_2D} Z`;
  return { pathD2D, fillD2D };
}

const CURVE_2D_PATH = buildCurve2D();

function drawAxis3D(ctx, axis, axisColor, labelColor) {
  const { start, end, ticks, tickDir, labelPos, base, sub } = axis;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const angle = Math.atan2(dy, dx);
  const arrowLen = 6.5;

  ctx.save();
  ctx.strokeStyle = axisColor;
  ctx.fillStyle = axisColor;
  ctx.lineWidth = 1.25;
  ctx.lineCap = "round";

  // Main axis stem
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);

  // Tick marks
  for (const pt of ticks) {
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + tickDir.x * 4.8, pt.y + tickDir.y * 4.8);
  }
  ctx.stroke();

  // Sharp arrowhead at axis end
  ctx.beginPath();
  ctx.moveTo(end.x, end.y);
  ctx.lineTo(
    end.x - arrowLen * Math.cos(angle - Math.PI / 6.5),
    end.y - arrowLen * Math.sin(angle - Math.PI / 6.5)
  );
  ctx.lineTo(
    end.x - arrowLen * Math.cos(angle + Math.PI / 6.5),
    end.y - arrowLen * Math.sin(angle + Math.PI / 6.5)
  );
  ctx.closePath();
  ctx.fill();

  // Axis symbol (with crisp explicit subscript rendering for θ₁ / θ₂)
  ctx.fillStyle = labelColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "italic 16px Georgia, 'Times New Roman', serif";
  if (sub) {
    ctx.fillText(base, labelPos.x - 3, labelPos.y);
    ctx.font = "600 10.5px 'Inter', -apple-system, sans-serif";
    ctx.fillText(sub, labelPos.x + 5.5, labelPos.y + 5.5);
  } else {
    ctx.fillText(base, labelPos.x, labelPos.y);
  }
  ctx.restore();
}

// -------------------------------------------------------------
// Lesson 01 & 02: Gradient Descent Animated Simulation (2D or 3D Surface)
// -------------------------------------------------------------
function GradientDescentVideoAnimation({ mode = "2d", isLight = false }) {
  const p = ANIMATION_PALETTES[isLight ? "light" : "dark"];
  const dimMode = mode;
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const cachedSurfaceRef = useRef(null);
  const canvasDpr = useCrispDpr(3, 5, false);

  const duration = dimMode === "3d" ? 8.5 : 10.0;
  const time = useVisibilityAnimationTime(duration, containerRef);
  const scene3D = useMemo(() => (dimMode === "3d" ? buildLandscapeScene3D() : null), [dimMode]);

  // Smooth easing helper
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

  // Cache static 3D contour floor and 1,024 surface quads once per theme/mount/DPR
  useEffect(() => {
    if (dimMode !== "3d" || !scene3D || typeof document === "undefined") return;

    const { width, height, quads, floorQuad, contourLevels, axes3D } = scene3D;
    const dpr = canvasDpr;

    const offscreen = cachedSurfaceRef.current || document.createElement("canvas");
    offscreen.width = Math.round(width * dpr);
    offscreen.height = Math.round(height * dpr);
    cachedSurfaceRef.current = offscreen;

    const octx = offscreen.getContext("2d");
    if (!octx) return;

    octx.save();
    octx.scale(dpr, dpr);
    octx.clearRect(0, 0, width, height);

    // 1. Contour Floor Base Plane
    octx.save();
    octx.beginPath();
    octx.moveTo(floorQuad[0].x, floorQuad[0].y);
    octx.lineTo(floorQuad[1].x, floorQuad[1].y);
    octx.lineTo(floorQuad[2].x, floorQuad[2].y);
    octx.lineTo(floorQuad[3].x, floorQuad[3].y);
    octx.closePath();
    octx.fillStyle = p.gd3dFloorFill;
    octx.fill();
    octx.strokeStyle = p.gd3dFloorBorder;
    octx.lineWidth = 1;
    octx.stroke();

    // Marching Squares iso-contour rings on floor
    octx.lineWidth = 0.9;
    for (const lvl of contourLevels) {
      if (!lvl.segments.length) continue;
      octx.strokeStyle = `rgba(${lvl.color}, ${p.gd3dContourAlpha})`;
      octx.beginPath();
      for (const [ptA, ptB] of lvl.segments) {
        octx.moveTo(ptA.x, ptA.y);
        octx.lineTo(ptB.x, ptB.y);
      }
      octx.stroke();
    }
    octx.restore();

    // 1.5. 3D Coordinate Axes (L, θ₂, θ₁)
    for (const axis of axes3D) {
      drawAxis3D(octx, axis, p.gd3dAxis, p.gd3dAxisLabel);
    }

    // 2. Jet Rainbow Surface Quads + Fine Wireframe Mesh
    octx.save();
    octx.lineJoin = "round";
    for (const q of quads) {
      octx.beginPath();
      octx.moveTo(q.pts[0].x, q.pts[0].y);
      octx.lineTo(q.pts[1].x, q.pts[1].y);
      octx.lineTo(q.pts[2].x, q.pts[2].y);
      octx.lineTo(q.pts[3].x, q.pts[3].y);
      octx.closePath();

      octx.fillStyle = q.fill;
      octx.fill();
      octx.strokeStyle = p.gd3dMeshLine;
      octx.lineWidth = 0.65;
      octx.stroke();
    }
    octx.restore();
    octx.restore();
  }, [dimMode, scene3D, p, canvasDpr]);

  // 3D Canvas Per-Frame Render Effect (single bitmap blit + animated descent curve)
  useEffect(() => {
    if (dimMode !== "3d" || !scene3D) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, curvePts } = scene3D;
    const dpr = canvasDpr;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    if (cachedSurfaceRef.current) {
      ctx.drawImage(cachedSurfaceRef.current, 0, 0, width, height);
    }

    // Animated Curved Descent Trajectory (Dot -> Curved Path -> Arrowhead)
    const rawProg = time < 0.4 ? 0 : time > 5.6 ? 1 : easeInOut((time - 0.4) / 5.2);
    const fadeReset = time > 7.7 ? Math.max(0, 1 - (time - 7.7) / 0.8) : 1;

    if (curvePts.length > 1 && fadeReset > 0.01) {
      const startPt = curvePts[0];
      const maxIdx = Math.max(0, Math.min(curvePts.length - 1, rawProg * (curvePts.length - 1)));
      const wholeIdx = Math.floor(maxIdx);
      const frac = maxIdx - wholeIdx;

      const drawn = curvePts.slice(0, wholeIdx + 1);
      if (wholeIdx < curvePts.length - 1 && frac > 0.001) {
        const a = curvePts[wholeIdx];
        const b = curvePts[wholeIdx + 1];
        drawn.push({
          x: a.x + (b.x - a.x) * frac,
          y: a.y + (b.y - a.y) * frac,
        });
      }

      ctx.save();
      ctx.globalAlpha = fadeReset;

      if (drawn.length > 1) {
        const tracePath = () => {
          ctx.beginPath();
          ctx.moveTo(drawn[0].x, drawn[0].y);
          for (let i = 1; i < drawn.length; i++) {
            ctx.lineTo(drawn[i].x, drawn[i].y);
          }
        };

        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        tracePath();
        ctx.strokeStyle = p.gd3dPathHalo;
        ctx.lineWidth = 5;
        ctx.stroke();

        tracePath();
        ctx.strokeStyle = p.gd3dPathStroke;
        ctx.lineWidth = 3;
        ctx.stroke();

        // Sharp directional arrowhead at current curve head
        const tip = drawn[drawn.length - 1];
        const prev = drawn[Math.max(0, drawn.length - 3)];
        const angle = Math.atan2(tip.y - prev.y, tip.x - prev.x);
        const headSize = 11.5;

        ctx.beginPath();
        ctx.moveTo(tip.x + 2 * Math.cos(angle), tip.y + 2 * Math.sin(angle));
        ctx.lineTo(
          tip.x - headSize * Math.cos(angle - Math.PI / 6.5),
          tip.y - headSize * Math.sin(angle - Math.PI / 6.5)
        );
        ctx.lineTo(
          tip.x - headSize * 0.45 * Math.cos(angle),
          tip.y - headSize * 0.45 * Math.sin(angle)
        );
        ctx.lineTo(
          tip.x - headSize * Math.cos(angle + Math.PI / 6.5),
          tip.y - headSize * Math.sin(angle + Math.PI / 6.5)
        );
        ctx.closePath();
        ctx.fillStyle = p.gd3dPathStroke;
        ctx.strokeStyle = p.gd3dPathHalo;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fill();
      }

      // Starting parameter dot high up on the red/orange peak
      ctx.beginPath();
      ctx.arc(startPt.x, startPt.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = p.gd3dPathStroke;
      ctx.strokeStyle = p.gd3dPathHalo;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }, [dimMode, scene3D, time, p, canvasDpr]);

  // -----------------------------------------------------------
  // 2D GRADIENT DESCENT LOGIC (Single parameter down parabola)
  // L(θ) = (θ - 2.65)²
  // -----------------------------------------------------------
  const progress2D = (time % 10.0) / 10.0;
  const currentTheta2D = TARGET_THETA_2D + (INITIAL_THETA_2D - TARGET_THETA_2D) * Math.exp(-progress2D * 3.4);
  const loss2D = (currentTheta2D - TARGET_THETA_2D) ** 2;
  const derivative2D = 2 * (currentTheta2D - TARGET_THETA_2D);

  const axisRight2D = AXIS_RIGHT_2D;
  const axisY2D = AXIS_Y_2D;
  const topY2D = TOP_Y_2D;

  const ballX2D = mapX2D(currentTheta2D);
  const ballY2D = mapY2D(loss2D);
  const targetX2D = TARGET_X_2D;

  // Tangent line unit vector (mathematically exact derivative on screen)
  // Screen Y increases downwards: dY_screen / dX_screen = - derivative * SCALE_FACTOR_2D
  const slopeScreen2D = -derivative2D * SCALE_FACTOR_2D;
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

  const { pathD2D, fillD2D } = CURVE_2D_PATH;

  return (
    <div ref={containerRef} className="mlp-video-card" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
      {/* 3D LANDSCAPE VIEWPORT (Static camera, non-interactive) */}
      {dimMode === "3d" ? (
        <div
          className="mlp-video-canvas-wrap"
          style={{ background: "transparent", pointerEvents: "none" }}
        >
          <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <canvas
              ref={canvasRef}
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", borderRadius: "6px" }}
            />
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
