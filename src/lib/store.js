import { DEMO_MODE, db } from "./firebase";
import { SEED_RECRUITS, SEED_CALLS, SEED_ACTIVITY, SEED_NOTES } from "./seed";
import { SEED_USERS } from "./seedUsers";
import { computeScore } from "./score";

/* ============================================================
   Unified real-time data store.
   - Firestore mode: live onSnapshot listeners, instant sync.
   - Demo mode: in-memory + localStorage pub/sub that emulates
     real-time updates within the session.
   Same function surface in both modes.
   ============================================================ */

const LS_KEY = "mester_recruit_v2";
const uid = () => Math.random().toString(36).slice(2, 10);
const nowISO = () => new Date().toISOString();

const COLLS = ["recruits", "calls", "activity", "notes", "users"];

function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    recruits: SEED_RECRUITS, calls: SEED_CALLS,
    activity: SEED_ACTIVITY, notes: SEED_NOTES, users: SEED_USERS,
  };
}
let local = DEMO_MODE ? loadLocal() : null;
const subs = Object.fromEntries(COLLS.map((c) => [c, new Set()]));

function persist() { try { localStorage.setItem(LS_KEY, JSON.stringify(local)); } catch {} }
function emit(coll) { subs[coll].forEach((fn) => fn([...local[coll]])); persist(); }

let fs = null;
async function fsApi() { return fs || (fs = await import("firebase/firestore")); }

// ---------- SUBSCRIPTIONS ----------
export function subscribe(coll, cb) {
  if (DEMO_MODE) {
    subs[coll].add(cb);
    cb([...local[coll]]);
    return () => subs[coll].delete(cb);
  }
  let unsub = () => {};
  fsApi().then(({ collection, onSnapshot, query, orderBy }) => {
    const noOrder = coll === "recruits" || coll === "users";
    const q = noOrder ? collection(db, coll) : query(collection(db, coll), orderBy("at", "desc"));
    unsub = onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  });
  return () => unsub();
}

// ---------- RECRUITS ----------
export async function addRecruit(data) {
  const id = "r_" + uid();
  const rec = {
    id, stage: "new", owner: data.owner || "Jason Mester", source: data.source || "Referral",
    notes: data.notes || "", lastContact: null, nextFollowUp: data.nextFollowUp || null,
    rideAlongDate: data.rideAlongDate || null, rideAlongStatus: data.rideAlongStatus || "none",
    scores: data.scores || { salesExperience: 2, interestLevel: 3, workEthic: 3, communication: 3, leadership: 3, availability: 3, wrestling: 2, coachRef: 2 },
    createdAt: nowISO(),
    statusHistory: [{ stage: "new", at: nowISO(), by: data.owner }],
    ...data,
  };
  rec.recruitScore = computeScore(rec.scores);
  if (DEMO_MODE) { local.recruits = [rec, ...local.recruits]; emit("recruits"); }
  else { const { doc, setDoc } = await fsApi(); await setDoc(doc(db, "recruits", id), rec); }
  await logActivity({ type: "note", text: `${rec.name} added to pipeline`, recruitId: id, user: data.owner });
  return id;
}

export async function updateRecruit(id, patch, meta = {}) {
  if (patch.scores) patch.recruitScore = computeScore(patch.scores);
  if (DEMO_MODE) {
    local.recruits = local.recruits.map((r) => r.id === id ? { ...r, ...patch } : r);
    emit("recruits");
  } else {
    const { doc, updateDoc } = await fsApi();
    await updateDoc(doc(db, "recruits", id), patch);
  }
  if (meta.activity) await logActivity(meta.activity);
}

export async function changeStage(recruit, stageKey, stageLabel, user) {
  const entry = { stage: stageKey, at: nowISO(), by: user };
  const statusHistory = [...(recruit.statusHistory || []), entry];
  const win = ["ridealong", "offer", "hired"].includes(stageKey);
  const text = stageKey === "hired" ? `Hired ${recruit.name}`
    : `${stageLabel} — ${recruit.name}`;
  await updateRecruit(recruit.id, { stage: stageKey, statusHistory }, {
    activity: { type: "stage", text, recruitId: recruit.id, user, win },
  });
}

export async function logCall(recruit, { outcome, notes, nextFollowUp, user }) {
  const call = { id: "c_" + uid(), recruitId: recruit.id, recruitName: recruit.name, outcome, notes, user, at: nowISO() };
  if (DEMO_MODE) { local.calls = [call, ...local.calls]; emit("calls"); }
  else { const { doc, setDoc } = await fsApi(); await setDoc(doc(db, "calls", call.id), call); }
  await updateRecruit(recruit.id, { lastContact: nowISO(), nextFollowUp: nextFollowUp || recruit.nextFollowUp });
  await logActivity({ type: "call", text: `${user?.split(" ")[0] || "User"} called ${recruit.name} · ${outcome}`, recruitId: recruit.id, user });
}

export async function addNote(recruit, text, user) {
  const note = { id: "n_" + uid(), recruitId: recruit.id, recruitName: recruit.name, text, user, at: nowISO() };
  if (DEMO_MODE) { local.notes = [note, ...local.notes]; emit("notes"); }
  else { const { doc, setDoc } = await fsApi(); await setDoc(doc(db, "notes", note.id), note); }
  await logActivity({ type: "note", text: `${user?.split(" ")[0] || "User"} noted on ${recruit.name}`, recruitId: recruit.id, user });
}

export async function scheduleFollowUp(recruit, iso, user) {
  await updateRecruit(recruit.id, { nextFollowUp: iso }, {
    activity: { type: "update", text: `Follow up scheduled for ${recruit.name}`, recruitId: recruit.id, user },
  });
}

// ---------- RIDE ALONGS ----------
// Ride alongs are a key milestone. Scheduling/rescheduling sets a date and the
// "scheduled" status and (for a fresh schedule) advances the pipeline stage so
// the recruit shows up under "Ride Along Scheduled". Completing/cancelling keeps
// the recorded date but updates the status, and logs to the timeline + feed.
export async function scheduleRideAlong(recruit, iso, user, { reschedule = false } = {}) {
  const firstName = user?.split(" ")[0] || "Someone";
  const dateLabel = iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "";
  const patch = { rideAlongDate: iso, rideAlongStatus: "scheduled" };
  // Only push the stage forward on a fresh schedule, and never downgrade past it.
  const advance = !reschedule && ["new", "contacted", "interested"].includes(recruit.stage);
  if (advance) {
    patch.stage = "ridealong";
    patch.statusHistory = [...(recruit.statusHistory || []), { stage: "ridealong", at: nowISO(), by: user }];
  }
  const verb = reschedule ? "rescheduled" : "scheduled";
  await updateRecruit(recruit.id, patch, {
    activity: {
      type: "stage", win: true,
      text: `${firstName} ${verb} a Ride Along with ${recruit.name}${dateLabel ? ` for ${dateLabel}` : ""}`,
      recruitId: recruit.id, user,
    },
  });
}

export async function setRideAlongStatus(recruit, statusKey, user) {
  const firstName = user?.split(" ")[0] || "Someone";
  const label = { completed: "completed a Ride Along with", cancelled: "cancelled the Ride Along with",
    scheduled: "scheduled a Ride Along with", none: "cleared the Ride Along for" }[statusKey] || "updated the Ride Along for";
  const patch = { rideAlongStatus: statusKey };
  if (statusKey === "none") patch.rideAlongDate = null;
  await updateRecruit(recruit.id, patch, {
    activity: {
      type: "stage", win: statusKey === "completed",
      text: `${firstName} ${label} ${recruit.name}`,
      recruitId: recruit.id, user,
    },
  });
}

// ---------- EDIT RECRUIT ----------
// Any recruit — manually added, seeded, imported, or uploaded — must remain
// fully editable. This is a thin wrapper over updateRecruit that logs the edit.
export async function editRecruit(recruit, patch, user) {
  await updateRecruit(recruit.id, patch, {
    activity: { type: "update", text: `${user?.split(" ")[0] || "Someone"} updated ${recruit.name}`, recruitId: recruit.id, user },
  });
}

export async function deleteRecruit(id) {
  if (DEMO_MODE) { local.recruits = local.recruits.filter((r) => r.id !== id); emit("recruits"); return; }
  const { doc, deleteDoc } = await fsApi();
  await deleteDoc(doc(db, "recruits", id));
}

export async function logActivity(a) {
  const item = { id: "a_" + uid(), at: nowISO(), ...a };
  if (DEMO_MODE) { local.activity = [item, ...local.activity]; emit("activity"); }
  else { const { doc, setDoc } = await fsApi(); await setDoc(doc(db, "activity", item.id), item); }
}

// ---------- USERS ----------
export async function updateUser(id, patch, actingUser) {
  // Defense in depth (UI also enforces this; Firestore rules are authoritative):
  // owners can never be disabled or have their role changed from inside the app,
  // and nobody can be promoted TO owner from inside the app.
  const p = { ...patch };
  if (p.role === "owner") delete p.role;

  if (DEMO_MODE) {
    const target = local.users.find((u) => u.uid === id);
    if (target?.role === "owner") return; // owners are immutable in-app
    const extra = p.status === "approved" && p._approve
      ? { approvedBy: actingUser, approvedAt: nowISO() } : {};
    delete p._approve;
    local.users = local.users.map((u) => u.uid === id ? { ...u, ...p, ...extra } : u);
    emit("users");
    return;
  }
  const extra = p.status === "approved" && p._approve
    ? { approvedBy: actingUser, approvedAt: nowISO() } : {};
  delete p._approve;
  const { doc, updateDoc } = await fsApi();
  await updateDoc(doc(db, "users", id), { ...p, ...extra });
}

export function resetDemo() {
  if (!DEMO_MODE) return;
  localStorage.removeItem(LS_KEY);
  local = loadLocal();
  COLLS.forEach(emit);
}
