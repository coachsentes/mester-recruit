import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { CALL_OUTCOMES, MARKETS, MARKETS_BY_STATE, STATES, SOURCES, OWNERS, STAGES } from "../lib/constants";
import { logCall, addRecruit, addNote, scheduleFollowUp, scheduleRideAlong, editRecruit } from "../lib/store";
import { Icon } from "./ui";

function Sheet({ title, onClose, children }) {
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="grip" />
        <h3>{title}</h3>
        {children}
      </div>
    </>
  );
}

export function CallSheet({ recruit, onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [outcome, setOutcome] = useState(null);
  const [notes, setNotes] = useState("");
  const [next, setNext] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 2); return d.toISOString().slice(0, 10);
  });
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!outcome) return;
    setSaving(true);
    await logCall(recruit, {
      outcome, notes,
      nextFollowUp: next ? new Date(next + "T09:00").toISOString() : null,
      user: user?.name,
    });
    showToast("Call logged");
    onClose();
  }

  return (
    <Sheet title={`Log call · ${recruit.name}`} onClose={onClose}>
      <p style={{ fontSize: 13.5, color: "var(--ink-3)", marginTop: -8, marginBottom: 16 }}>
        How did the call go?
      </p>
      <div className="field">
        <label>Outcome</label>
        <div className="chip-row">
          {CALL_OUTCOMES.map((o) => (
            <button key={o} className={`chip ${outcome === o ? "on" : ""}`} onClick={() => setOutcome(o)}>{o}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Call notes</label>
        <textarea placeholder="What was discussed, next steps…" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="field">
        <label>Next follow up</label>
        <input type="date" value={next} onChange={(e) => setNext(e.target.value)} />
      </div>
      <button className="btn" disabled={!outcome || saving} onClick={save}>
        {saving ? "Saving…" : "Save call"}
      </button>
    </Sheet>
  );
}

export function AddRecruitSheet({ onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [f, setF] = useState({
    name: "", phone: "", market: MARKETS[0],
    email: "", currentCareer: "", source: SOURCES[0],
    owner: user?.name || OWNERS[0],
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const valid = f.name.trim() && f.phone.trim();

  async function save() {
    setSaving(true);
    // Keep employer in sync with currentCareer so older screens/search still work.
    await addRecruit({ ...f, employer: f.currentCareer, phone: normalizePhone(f.phone) });
    showToast("Recruit added");
    onClose();
  }

  return (
    <Sheet title="Add recruit" onClose={onClose}>
      <p style={{ fontSize: 13.5, color: "var(--ink-3)", marginTop: -8, marginBottom: 16 }}>
        Name, phone and market get them in. Everything else can wait.
      </p>
      <div className="field">
        <label>Full name *</label>
        <input placeholder="e.g. Brett Kingsley" value={f.name} onChange={set("name")} autoFocus />
      </div>
      <div className="field">
        <label>Phone number *</label>
        <input type="tel" placeholder="(614) 555-0142" value={f.phone} onChange={set("phone")} />
      </div>
      <div className="field">
        <label>Market</label>
        <select value={f.market} onChange={set("market")}>
          {STATES.map((st) => (
            <optgroup key={st} label={st}>
              {MARKETS_BY_STATE[st].map((m) => <option key={m}>{m}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <details style={{ marginBottom: 14 }}>
        <summary style={{ fontSize: 13, fontWeight: 700, color: "var(--navy-600)", cursor: "pointer", marginBottom: 12 }}>
          Add more details
        </summary>
        <div className="field"><label>Email</label><input type="email" value={f.email} onChange={set("email")} /></div>
        <div className="field"><label>Current career</label><input placeholder="e.g. Factory Worker, Teacher, Pest Control" value={f.currentCareer} onChange={set("currentCareer")} /></div>
        <div className="field"><label>Source</label>
          <select value={f.source} onChange={set("source")}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        <div className="field"><label>Recruit owner</label>
          <select value={f.owner} onChange={set("owner")}>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select>
        </div>
      </details>
      <button className="btn" disabled={!valid || saving} onClick={save}>
        {saving ? "Saving…" : "Save recruit"}
      </button>
    </Sheet>
  );
}

function normalizePhone(p) {
  const d = p.replace(/\D/g, "");
  if (d.length === 10) return "+1" + d;
  if (d.length === 11 && d[0] === "1") return "+" + d;
  return p;
}

export function NoteSheet({ recruit, onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  async function save() {
    if (!text.trim()) return;
    setSaving(true);
    await addNote(recruit, text.trim(), user?.name);
    showToast("Note added");
    onClose();
  }
  return (
    <Sheet title={`Add note · ${recruit.name}`} onClose={onClose}>
      <div className="field" style={{ marginTop: 6 }}>
        <label>Note</label>
        <textarea autoFocus placeholder="What should the team know?" value={text}
          onChange={(e) => setText(e.target.value)} style={{ minHeight: 110 }} />
      </div>
      <button className="btn" disabled={!text.trim() || saving} onClick={save}>
        {saving ? "Saving…" : "Save note"}
      </button>
    </Sheet>
  );
}

export function FollowUpSheet({ recruit, onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [date, setDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10);
  });
  const [saving, setSaving] = useState(false);
  const quick = [
    ["Today", 0], ["Tomorrow", 1], ["In 3 days", 3], ["Next week", 7],
  ];
  function setQuick(days) {
    const d = new Date(); d.setDate(d.getDate() + days);
    setDate(d.toISOString().slice(0, 10));
  }
  async function save() {
    setSaving(true);
    await scheduleFollowUp(recruit, new Date(date + "T09:00").toISOString(), user?.name);
    showToast("Follow up scheduled");
    onClose();
  }
  return (
    <Sheet title={`Schedule follow up · ${recruit.name}`} onClose={onClose}>
      <div className="field" style={{ marginTop: 6 }}>
        <label>Quick pick</label>
        <div className="chip-row">
          {quick.map(([l, d]) => <button key={l} className="chip" onClick={() => setQuick(d)}>{l}</button>)}
        </div>
      </div>
      <div className="field">
        <label>Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <button className="btn" disabled={saving} onClick={save}>{saving ? "Saving…" : "Schedule"}</button>
    </Sheet>
  );
}

export function RideAlongSheet({ recruit, onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const isReschedule = recruit.rideAlongStatus === "scheduled";
  const [date, setDate] = useState(() => {
    if (recruit.rideAlongDate) return new Date(recruit.rideAlongDate).toISOString().slice(0, 10);
    const d = new Date(); d.setDate(d.getDate() + 3); return d.toISOString().slice(0, 10);
  });
  const [saving, setSaving] = useState(false);
  const quick = [["In 2 days", 2], ["In 3 days", 3], ["Next week", 7], ["In 2 weeks", 14]];
  function setQuick(days) {
    const d = new Date(); d.setDate(d.getDate() + days);
    setDate(d.toISOString().slice(0, 10));
  }
  async function save() {
    setSaving(true);
    await scheduleRideAlong(recruit, new Date(date + "T09:00").toISOString(), user?.name, { reschedule: isReschedule });
    showToast(isReschedule ? "Ride along rescheduled" : "Ride along scheduled");
    onClose();
  }
  return (
    <Sheet title={`${isReschedule ? "Reschedule" : "Schedule"} ride along · ${recruit.name}`} onClose={onClose}>
      <p style={{ fontSize: 13.5, color: "var(--ink-3)", marginTop: -8, marginBottom: 16 }}>
        Ride alongs are a key milestone — this updates the recruit, timeline, and activity feed.
      </p>
      <div className="field">
        <label>Quick pick</label>
        <div className="chip-row">
          {quick.map(([l, d]) => <button key={l} className="chip" onClick={() => setQuick(d)}>{l}</button>)}
        </div>
      </div>
      <div className="field">
        <label>Ride along date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <button className="btn" disabled={saving} onClick={save}>
        {saving ? "Saving…" : isReschedule ? "Reschedule ride along" : "Schedule ride along"}
      </button>
    </Sheet>
  );
}

// Full edit sheet — works for any recruit regardless of how it entered the
// system (manual, seeded, imported, uploaded). Nothing is ever locked.
export function EditRecruitSheet({ recruit, onClose }) {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [f, setF] = useState({
    name: recruit.name || "",
    phone: recruit.phone || "",
    email: recruit.email || "",
    market: recruit.market || MARKETS[0],
    currentCareer: recruit.currentCareer || recruit.employer || "",
    stage: recruit.stage || "new",
    owner: recruit.owner || OWNERS[0],
    notes: recruit.notes || "",
  });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const valid = f.name.trim() && f.phone.trim();

  async function save() {
    setSaving(true);
    const patch = {
      name: f.name.trim(),
      phone: normalizePhone(f.phone),
      email: f.email.trim(),
      market: f.market,
      currentCareer: f.currentCareer,
      employer: f.currentCareer, // keep both in sync
      stage: f.stage,
      owner: f.owner,
      notes: f.notes,
    };
    await editRecruit(recruit, patch, user?.name);
    showToast("Recruit updated");
    onClose();
  }

  return (
    <Sheet title={`Edit · ${recruit.name}`} onClose={onClose}>
      <div className="field"><label>Full name *</label><input value={f.name} onChange={set("name")} /></div>
      <div className="field"><label>Phone number *</label><input type="tel" value={f.phone} onChange={set("phone")} /></div>
      <div className="field"><label>Email</label><input type="email" value={f.email} onChange={set("email")} /></div>
      <div className="field"><label>Current career</label>
        <input placeholder="e.g. Factory Worker, Teacher, Pest Control" value={f.currentCareer} onChange={set("currentCareer")} /></div>
      <div className="field"><label>Market</label>
        <select value={f.market} onChange={set("market")}>
          {STATES.map((st) => (
            <optgroup key={st} label={st}>
              {MARKETS_BY_STATE[st].map((m) => <option key={m}>{m}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div className="field"><label>Status</label>
        <select value={f.stage} onChange={set("stage")}>
          {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
        </select>
      </div>
      <div className="field"><label>Recruit owner</label>
        <select value={f.owner} onChange={set("owner")}>{OWNERS.map((o) => <option key={o}>{o}</option>)}</select>
      </div>
      <div className="field"><label>Notes</label>
        <textarea value={f.notes} onChange={set("notes")} style={{ minHeight: 80 }} /></div>
      <button className="btn" disabled={!valid || saving} onClick={save}>
        {saving ? "Saving…" : "Save changes"}
      </button>
    </Sheet>
  );
}
