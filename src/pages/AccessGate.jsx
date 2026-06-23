import React from "react";
import { useAuth } from "../context/AuthContext";
import { LogoFull } from "../components/Brand";
import { Icon } from "../components/ui";

const COPY = {
  pending: {
    icon: "clock",
    title: "Account pending approval",
    body: "Your account has been created but has not yet been approved by an administrator. Please contact your administrator for access.",
    tint: "var(--amber)",
  },
  rejected: {
    icon: "x",
    title: "Access not granted",
    body: "Your request to join this workspace wasn't approved. If you believe this is a mistake, please reach out to your administrator.",
    tint: "var(--red)",
  },
  disabled: {
    icon: "x",
    title: "Account disabled",
    body: "Your access to this workspace has been turned off. Please contact your administrator if you need it restored.",
    tint: "var(--ink-3)",
  },
};

export default function AccessGate({ status }) {
  const { user, logout } = useAuth();
  const c = COPY[status] || COPY.pending;
  const Ic = Icon[c.icon] || Icon.clock;

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center",
      justifyContent: "center", textAlign: "center",
      background: "linear-gradient(160deg, #f6f8fc, #e9eff7)",
      padding: "calc(var(--safe-top) + 24px) 28px calc(var(--safe-bot) + 28px)",
    }}>
      <div style={{ marginBottom: 30 }}><LogoFull height={42} /></div>

      <div style={{ background: "#fff", borderRadius: 26, padding: "34px 26px", maxWidth: 360, width: "100%", boxShadow: "var(--sh-3)", border: "1px solid var(--line)" }}>
        <div style={{
          width: 64, height: 64, borderRadius: 20, margin: "0 auto 20px",
          background: `color-mix(in srgb, ${c.tint} 14%, white)`, color: c.tint,
          display: "grid", placeItems: "center",
        }}>
          <Ic s={30} />
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 800, letterSpacing: "-.02em", margin: "0 0 12px", color: "var(--ink)" }}>
          {c.title}
        </h1>
        <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "var(--ink-2)", margin: "0 0 8px" }}>
          {c.body}
        </p>
        {user?.email && (
          <div style={{ marginTop: 18, padding: "11px 14px", background: "var(--surface-2)", borderRadius: 12, fontSize: 13, color: "var(--ink-3)", border: "1px solid var(--line)" }}>
            Signed in as <strong style={{ color: "var(--ink-2)" }}>{user.email}</strong>
          </div>
        )}
      </div>

      <button onClick={logout} style={{
        marginTop: 22, color: "var(--ink-3)", fontSize: 14, fontWeight: 700,
        display: "flex", alignItems: "center", gap: 7,
      }}>
        <Icon.logout s={17} /> Sign out
      </button>
    </div>
  );
}
