import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { LogoFull } from "../components/Brand";
import { DEMO_MODE } from "../lib/firebase";

export default function Login() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState("signin"); // signin | signup
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEMO_MODE ? "jason@mesterroofing.com" : "");
  const [pw, setPw] = useState(DEMO_MODE ? "mester" : "");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit() {
    setErr(""); setBusy(true);
    try {
      if (mode === "signin") await login(email, pw);
      else { await signup(email, pw, name); setDone(true); }
    } catch (e) {
      setErr(friendly(e.message));
      setBusy(false);
    }
  }

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      background: "linear-gradient(160deg, #2b4a73 0%, #1f3a5f 45%, #15294a 100%)",
      color: "#fff", padding: "calc(var(--safe-top) + 0px) 26px calc(var(--safe-bot) + 28px)",
    }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center" }}>
        <div style={{ padding: "26px 30px", borderRadius: 28, background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.14)", boxShadow: "0 20px 50px rgba(0,0,0,.3)" }}>
          <LogoFull height={66} light />
        </div>
        <div style={{ fontSize: 14, color: "var(--on-navy-2)", marginTop: 22, fontWeight: 500, letterSpacing: ".01em" }}>
          The recruiting operating system
        </div>
      </div>

      <div style={{ background: "#fff", borderRadius: 26, padding: 24, boxShadow: "0 24px 60px rgba(0,0,0,.3)" }}>
        {done ? (
          <div style={{ textAlign: "center", padding: "8px 0" }}>
            <div style={{ color: "var(--ink)", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 20, marginBottom: 8 }}>
              Request received
            </div>
            <p style={{ color: "var(--ink-2)", fontSize: 14, lineHeight: 1.5, margin: "0 0 18px" }}>
              Your account was created and is now pending administrator approval. You'll get access once an admin approves you.
            </p>
            <button className="btn ghost" onClick={() => { setMode("signin"); setDone(false); }}>Back to sign in</button>
          </div>
        ) : (
          <>
            <div style={{ color: "var(--ink)", fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 20, letterSpacing: "-.02em", marginBottom: 4 }}>
              {mode === "signin" ? "Welcome back" : "Request access"}
            </div>
            <div style={{ color: "var(--ink-3)", fontSize: 13.5, marginBottom: 20 }}>
              {mode === "signin" ? "Sign in to your team workspace" : "Create an account — an admin will approve it"}
            </div>

            {mode === "signup" && (
              <div className="field">
                <label style={{ color: "var(--ink-2)" }}>Full name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </div>
            )}
            <div className="field">
              <label style={{ color: "var(--ink-2)" }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@mesterroofing.com" />
            </div>
            <div className="field">
              <label style={{ color: "var(--ink-2)" }}>Password</label>
              <input type="password" value={pw} onChange={(e) => setPw(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()} placeholder="••••••••" />
            </div>
            {err && <div style={{ color: "var(--red)", fontSize: 13, fontWeight: 600, marginBottom: 12 }}>{err}</div>}
            <button className="btn" onClick={submit} disabled={busy}>
              {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Request access"}
            </button>

            <button onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setErr(""); }}
              style={{ width: "100%", marginTop: 14, color: "var(--navy-700)", fontSize: 13.5, fontWeight: 700 }}>
              {mode === "signin" ? "Need access? Request an account" : "Already have an account? Sign in"}
            </button>

            {DEMO_MODE && mode === "signin" && (
              <div style={{ marginTop: 16, padding: 12, background: "var(--navy-50)", borderRadius: 12, fontSize: 12, color: "var(--ink-3)" }}>
                <strong style={{ color: "var(--ink-2)" }}>Demo accounts</strong><br />
                jason@mesterroofing.com / coachsentes@gmail.com (owners) · dana@mesterroofing.com (admin) · mike.sorrento@gmail.com (recruiter) · chris.vogel@gmail.com (viewer) — password: <strong>mester</strong><br />
                Two sign-ups are <strong>pending</strong> — approve them from the Team tab.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function friendly(msg = "") {
  if (/auth\/invalid-credential|invalid email or password|wrong-password|user-not-found/i.test(msg))
    return "That email or password doesn't match our records.";
  if (/email-already-in-use|already exists/i.test(msg))
    return "An account with this email already exists. Try signing in.";
  if (/weak-password/i.test(msg)) return "Please choose a password of at least 6 characters.";
  if (/invalid-email/i.test(msg)) return "Please enter a valid email address.";
  return msg || "Something went wrong. Please try again.";
}
