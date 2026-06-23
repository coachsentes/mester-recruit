import React from "react";
import { STAGE_MAP, RIDE_ALONG_MAP } from "../lib/constants";
import { scoreBand } from "../lib/score";
import { followUpState } from "../context/DataContext";

/* ---------- Icons (inline, stroke-based) ---------- */
const I = (p) => ({ width: p.s || 22, height: p.s || 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" });
export const Icon = {
  search: (p={}) => <svg {...I(p)}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>,
  home: (p={}) => <svg {...I(p)}><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>,
  command: (p={}) => <svg {...I(p)}><path d="M5 5h4v4H5zM15 5h4v4h-4zM5 15h4v4H5zM15 15h4v4h-4z"/></svg>,
  pipe: (p={}) => <svg {...I(p)}><path d="M3 6h18M6 12h12M9 18h6"/></svg>,
  chart: (p={}) => <svg {...I(p)}><path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 4-6"/></svg>,
  phone: (p={}) => <svg {...I(p)}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>,
  message: (p={}) => <svg {...I(p)}><path d="M21 11.5a8.4 8.4 0 0 1-9 8.3 9 9 0 0 1-3.7-.7L3 21l1.9-4.3A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z"/></svg>,
  mail: (p={}) => <svg {...I(p)}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>,
  note: (p={}) => <svg {...I(p)}><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h6"/></svg>,
  plus: (p={}) => <svg {...I(p)}><path d="M12 5v14M5 12h14"/></svg>,
  clock: (p={}) => <svg {...I(p)}><circle cx="12" cy="12" r="9"/><path d="M12 8v4l3 2"/></svg>,
  calendar: (p={}) => <svg {...I(p)}><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/></svg>,
  chevron: (p={}) => <svg {...I(p)}><path d="m9 6 6 6-6 6"/></svg>,
  back: (p={}) => <svg {...I(p)}><path d="m15 6-6 6 6 6"/></svg>,
  bolt: (p={}) => <svg {...I(p)}><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>,
  star: (p={}) => <svg {...I(p)}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>,
  trend: (p={}) => <svg {...I(p)}><path d="m3 17 6-6 4 4 8-8"/><path d="M17 7h4v4"/></svg>,
  users: (p={}) => <svg {...I(p)}><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.5a3.5 3.5 0 0 1 0 6.9M21 20a6 6 0 0 0-4-5.6"/></svg>,
  check: (p={}) => <svg {...I(p)}><path d="M20 6 9 17l-5-5"/></svg>,
  x: (p={}) => <svg {...I(p)}><path d="M18 6 6 18M6 6l12 12"/></svg>,
  logout: (p={}) => <svg {...I(p)}><path d="M15 4h4v16h-4"/><path d="M10 12h9M13 8l-4 4 4 4"/></svg>,
  flag: (p={}) => <svg {...I(p)}><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>,
  shield: (p={}) => <svg {...I(p)}><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/></svg>,
};

const AVA_COLORS = [
  ["#2b4a73", "#15294a"], ["#1c8a8a", "#0f5e5e"], ["#6b54c8", "#42329a"],
  ["#2f6fd6", "#1d4f9f"], ["#cf6f28", "#9a4f15"], ["#1f9d62", "#136e43"],
];
export function initials(name = "") {
  return name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();
}
export function avaColor(name = "") {
  let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) % AVA_COLORS.length;
  return AVA_COLORS[h];
}

export function Avatar({ name, size = 46, radius = 14 }) {
  const [a, b] = avaColor(name);
  return (
    <div style={{
      width: size, height: size, borderRadius: radius,
      background: `linear-gradient(150deg, ${a}, ${b})`, color: "#fff",
      display: "grid", placeItems: "center", fontWeight: 800,
      fontFamily: "var(--font-display)", fontSize: size * 0.34, flex: "none",
    }}>{initials(name)}</div>
  );
}

export function ScoreRing({ value = 0, size = 46 }) {
  const band = scoreBand(value);
  const r = (size - 6) / 2, c = 2 * Math.PI * r;
  const off = c - (value / 100) * c;
  return (
    <div className="score" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ position: "absolute", transform: "rotate(-90deg)" }}>
        <circle cx={size/2} cy={size/2} r={r} stroke="var(--line)" strokeWidth="4" fill="none"/>
        <circle cx={size/2} cy={size/2} r={r} stroke={band.color} strokeWidth="4" fill="none"
          strokeDasharray={c} strokeDashoffset={off} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)" }}/>
      </svg>
      <span className="num" style={{ color: band.color, fontSize: size * 0.32 }}>{value}</span>
    </div>
  );
}

export function StagePill({ stage }) {
  const s = STAGE_MAP[stage] || STAGE_MAP.new;
  return (
    <span className="pill" style={{ background: `color-mix(in srgb, ${s.color} 14%, white)`, color: s.color }}>
      <span className="pdot" style={{ background: s.color }} />{s.label}
    </span>
  );
}

export function FollowPill({ iso }) {
  const st = followUpState(iso);
  if (!st) return null;
  const label = { today: "Due today", week: "This week", overdue: "Overdue", later: fmtDate(iso) }[st];
  return <span className={`fu-pill fu-${st}`}>{label}</span>;
}

// Ride-along status pill. Hidden for the "not scheduled" default so it only
// appears when a ride along is actually in play.
export function RideAlongPill({ status, date, showDate = true }) {
  const s = RIDE_ALONG_MAP[status];
  if (!s || status === "none") return null;
  const text = showDate && date && status === "scheduled"
    ? `Ride along · ${fmtDate(date)}`
    : `Ride along · ${s.label}`;
  return (
    <span className="pill" style={{ background: `color-mix(in srgb, ${s.color} 14%, white)`, color: s.color }}>
      <span className="pdot" style={{ background: s.color }} />{text}
    </span>
  );
}

export function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
export function fmtTime(iso) {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}
export function relTime(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7) return `${d}d ago`;
  return fmtDate(iso);
}
export function fmtPhone(p = "") {
  const d = p.replace(/\D/g, "").replace(/^1/, "");
  if (d.length === 10) return `(${d.slice(0,3)}) ${d.slice(3,6)}-${d.slice(6)}`;
  return p;
}
