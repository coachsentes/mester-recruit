import React, { createContext, useContext, useEffect, useState } from "react";
import { DEMO_MODE, auth, db } from "../lib/firebase";
import { hasAccess } from "../lib/permissions";
import { demoLogin, demoSignup, demoGetProfile } from "../lib/demoAuth";
import { subscribe } from "../lib/store";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);
const LS_AUTH = "mester_auth_v2";

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);   // raw identity
  const [profile, setProfile] = useState(null);     // users/{uid} doc
  const [ready, setReady] = useState(false);

  // ---- DEMO MODE: live profile via store users subscription ----
  useEffect(() => {
    if (!DEMO_MODE) return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(LS_AUTH) || "null"); } catch {}
    if (saved) setAuthUser(saved);
    setReady(true);
    const unsub = subscribe("users", (users) => {
      setAuthUser((cur) => {
        if (!cur) return cur;
        const fresh = users.find((u) => u.uid === cur.uid);
        if (fresh) setProfile(fresh);
        return cur;
      });
    });
    return () => unsub();
  }, []);

  // ---- FIREBASE MODE ----
  useEffect(() => {
    if (DEMO_MODE) return;
    let unsubDoc = () => {}, unsubAuth = () => {};
    import("firebase/auth").then(({ onAuthStateChanged }) => {
      unsubAuth = onAuthStateChanged(auth, async (u) => {
        unsubDoc();
        if (!u) { setAuthUser(null); setProfile(null); setReady(true); return; }
        setAuthUser({ uid: u.uid, email: u.email, name: u.displayName || u.email });
        const { doc, onSnapshot, getDoc, setDoc, serverTimestamp } = await import("firebase/firestore");
        const ref = doc(db, "users", u.uid);
        const snap = await getDoc(ref).catch(() => null);
        if (!snap || !snap.exists()) {
          await setDoc(ref, {
            uid: u.uid, name: u.displayName || u.email, email: u.email,
            role: "pending", status: "pending",
            createdAt: serverTimestamp(), approvedBy: null, approvedAt: null,
          }).catch(() => {});
        }
        unsubDoc = onSnapshot(ref,
          (d) => { setProfile(d.exists() ? { id: d.id, ...d.data() } : { role: "pending", status: "pending" }); setReady(true); },
          () => { setProfile({ role: "pending", status: "pending" }); setReady(true); });
      });
    });
    return () => { unsubDoc(); unsubAuth(); };
  }, []);

  async function login(email, password) {
    if (DEMO_MODE) {
      const res = demoLogin(email.trim(), password);
      if (res.error) throw new Error(res.error);
      localStorage.setItem(LS_AUTH, JSON.stringify(res));
      setAuthUser(res);
      setProfile(demoGetProfile(res.uid));
      return;
    }
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    await signInWithEmailAndPassword(auth, email, password);
  }

  async function signup(email, password, name) {
    if (DEMO_MODE) {
      const res = demoSignup({ email: email.trim(), password, name });
      if (res.error) throw new Error(res.error);
      localStorage.setItem(LS_AUTH, JSON.stringify(res));
      setAuthUser(res);
      setProfile(demoGetProfile(res.uid));
      return;
    }
    const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) await updateProfile(cred.user, { displayName: name });
  }

  async function logout() {
    if (DEMO_MODE) { localStorage.removeItem(LS_AUTH); setAuthUser(null); setProfile(null); return; }
    const { signOut } = await import("firebase/auth");
    await signOut(auth);
  }

  const user = authUser
    ? { ...authUser, role: profile?.role || "pending", status: profile?.status || "pending" }
    : null;

  return (
    <AuthCtx.Provider value={{
      user, profile, ready, login, signup, logout,
      isAdmin: (user?.role === "admin" || user?.role === "owner") && user?.status === "approved",
      isOwner: user?.role === "owner" && user?.status === "approved",
      access: hasAccess(user),
    }}>
      {children}
    </AuthCtx.Provider>
  );
}
