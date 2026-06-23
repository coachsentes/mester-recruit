import React, { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { STAGES, RIDE_ALONG_MAP } from "../lib/constants";
import { SCORE_FACTORS, scoreBand } from "../lib/score";
import { changeStage, setRideAlongStatus } from "../lib/store";
import { can } from "../lib/permissions";
import {
  Avatar, ScoreRing, StagePill, FollowPill, RideAlongPill, Icon,
  fmtPhone, fmtDate, fmtTime, relTime,
} from "../components/ui";

export default function RecruitProfile({ recruitId }) {
  const { recruits, calls, activity, notes } = useData();
  const { setOpenRecruitId, setSheet, showToast } = useApp();
  const { user } = useAuth();
  const [tab, setTab] = useState("timeline");
  const r = recruits.find((x) => x.id === recruitId);
  if (!r) return null;

  const band = scoreBand(r.recruitScore);
  const myCalls = calls.filter((c) => c.recruitId === r.id);
  const myActivity = activity.filter((a) => a.recruitId === r.id);
  const myNotes = notes.filter((n) => n.recruitId === r.id);
  const editor = can(user, "addNotes");

  return (
    <div className="screen" style={{ paddingTop: "calc(var(--safe-top) + 8px)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <button onClick={() => setOpenRecruitId(null)}
          style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--navy-700)", fontWeight: 700, fontSize: 14.5 }}>
          <Icon.back s={20} /> Back
        </button>
        {can(user, "editRecruits") && (
          <button onClick={() => setSheet({ type: "edit", recruit: r })}
            style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--navy-700)", fontWeight: 700, fontSize: 14 }}>
            <Icon.note s={17} /> Edit
          </button>
        )}
      </div>

      {/* Header */}
      <div className="card" style={{ padding: 20, marginBottom: 14 }}>
        <div style={{ display: "flex", gap: 15, alignItems: "center" }}>
          <Avatar name={r.name} size={64} radius={20} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 21, letterSpacing: "-.02em" }}>{r.name}</div>
            <div style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 3 }}>{r.currentCareer || r.employer || "—"}</div>
            <div style={{ marginTop: 9, display: "flex", gap: 7, flexWrap: "wrap" }}>
              <StagePill stage={r.stage} /><FollowPill iso={r.nextFollowUp} />
              <RideAlongPill status={r.rideAlongStatus} date={r.rideAlongDate} />
            </div>
          </div>
        </div>

        {/* Score band */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18, padding: 14, background: "var(--surface-2)", borderRadius: 16, border: "1px solid var(--line)" }}>
          <ScoreRing value={r.recruitScore} size={56} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: "var(--ink-3)", fontWeight: 700 }}>RECRUIT SCORE</div>
            <div style={{ fontWeight: 800, fontSize: 16, color: band.color, marginTop: 2 }}>{band.label} prospect</div>
          </div>
          <div style={{ textAlign: "right", fontSize: 12, color: "var(--ink-3)" }}>
            <div style={{ fontWeight: 700, color: "var(--ink-2)" }}>{r.owner}</div>
            <div style={{ marginTop: 2 }}>owner</div>
          </div>
        </div>

        {/* Quick actions */}
        <div className="qrow" style={{ marginTop: 14 }}>
          <a className="qbtn primary" href={`tel:${r.phone}`} onClick={() => promptLog(r, setSheet, editor)}>
            <Icon.phone s={18} /> Call
          </a>
          <a className="qbtn" href={`sms:${r.phone}`}><Icon.message s={18} /> Text</a>
          <a className="qbtn" href={`mailto:${r.email}`}><Icon.mail s={18} /> Email</a>
        </div>
        {editor && (
          <div className="qrow" style={{ marginTop: 8 }}>
            <button className="qbtn signal" onClick={() => setSheet({ type: "call", recruit: r })}>
              <Icon.phone s={18} /> Log call
            </button>
            <button className="qbtn" onClick={() => setSheet({ type: "note", recruit: r })}>
              <Icon.note s={18} /> Add note
            </button>
            <button className="qbtn" onClick={() => setSheet({ type: "followup", recruit: r })}>
              <Icon.calendar s={18} /> Follow up
            </button>
            <button className="qbtn" onClick={() => setSheet({ type: "ridealong", recruit: r })}>
              <Icon.calendar s={18} /> Ride along
            </button>
          </div>
        )}
      </div>

      {/* Stage selector — editors only */}
      {can(user, "changeStage") && (
        <div className="card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "var(--ink-3)", marginBottom: 10, letterSpacing: ".04em" }}>MOVE STAGE</div>
          <div className="chip-row">
            {STAGES.map((s) => (
              <button key={s.key} className={`chip ${r.stage === s.key ? "on" : ""}`}
                onClick={() => { if (r.stage !== s.key) { changeStage(r, s.key, s.label, user?.name); showToast(`Moved to ${s.label}`); } }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Ride Along — a key milestone, surfaced as its own card */}
      {editor && (
        <div className="card" style={{ padding: 14, marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ fontSize: 12, fontWeight: 800, color: "var(--ink-3)", letterSpacing: ".04em" }}>RIDE ALONG</div>
            <RideAlongPill status={r.rideAlongStatus} date={r.rideAlongDate} />
          </div>
          <div className="qrow">
            {(!r.rideAlongStatus || r.rideAlongStatus === "none" || r.rideAlongStatus === "cancelled") && (
              <button className="qbtn primary" onClick={() => setSheet({ type: "ridealong", recruit: r })}>
                <Icon.calendar s={17} /> Schedule
              </button>
            )}
            {r.rideAlongStatus === "scheduled" && (
              <>
                <button className="qbtn signal" onClick={() => { setRideAlongStatus(r, "completed", user?.name); showToast("Ride along completed"); }}>
                  <Icon.check s={17} /> Mark complete
                </button>
                <button className="qbtn" onClick={() => setSheet({ type: "ridealong", recruit: r })}>
                  <Icon.calendar s={17} /> Reschedule
                </button>
                <button className="qbtn" style={{ color: "var(--red)" }} onClick={() => { setRideAlongStatus(r, "cancelled", user?.name); showToast("Ride along cancelled"); }}>
                  <Icon.x s={17} /> Cancel
                </button>
              </>
            )}
            {r.rideAlongStatus === "completed" && (
              <button className="qbtn" onClick={() => setSheet({ type: "ridealong", recruit: r })}>
                <Icon.calendar s={17} /> Schedule another
              </button>
            )}
          </div>
        </div>
      )}

      {/* Detail fields */}
      <div className="card" style={{ padding: 0, marginBottom: 14, overflow: "hidden" }}>
        <Field label="Phone" value={fmtPhone(r.phone)} href={`tel:${r.phone}`} />
        <Field label="Email" value={r.email || "—"} href={r.email ? `mailto:${r.email}` : null} />
        <Field label="Current career" value={r.currentCareer || r.employer || "—"} />
        <Field label="Market" value={r.market} />
        <Field label="Sales experience" value={r.salesExperience || "—"} />
        <Field label="Wrestling background" value={r.wrestling || "—"} />
        <Field label="Source" value={r.source} />
        <Field label="Ride along" value={ridAlongLabel(r)} />
        <Field label="Next follow up" value={r.nextFollowUp ? fmtDate(r.nextFollowUp) : "Not set"} />
        <Field label="Last contact" value={r.lastContact ? relTime(r.lastContact) : "Never"} last />
      </div>

      {/* Tabs */}
      <div className="seg" style={{ overflowX: "auto" }}>
        {[["timeline", "Timeline"], ["calls", "Calls"], ["notes", "Notes"], ["status", "Status"], ["score", "Score"]].map(([k, l]) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => setTab(k)} style={{ flex: "none", padding: "9px 16px" }}>{l}</button>
        ))}
      </div>

      {tab === "timeline" && <Timeline recruit={r} activity={myActivity} calls={myCalls} notes={myNotes} />}
      {tab === "calls" && <CallHistory calls={myCalls} />}
      {tab === "notes" && <NotesHistory notes={myNotes} onAdd={editor ? () => setSheet({ type: "note", recruit: r }) : null} />}
      {tab === "status" && <StatusHistory recruit={r} />}
      {tab === "score" && <ScoreBreakdown recruit={r} />}
    </div>
  );
}

function Field({ label, value, href, last }) {
  const inner = (
    <div style={{ display: "flex", alignItems: "center", padding: "13px 16px", borderBottom: last ? "none" : "1px solid var(--line-soft)" }}>
      <span style={{ fontSize: 13, color: "var(--ink-3)", width: 140, fontWeight: 600 }}>{label}</span>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: href ? "var(--navy-700)" : "var(--ink)" }}>{value}</span>
      {href && <Icon.chevron s={16} />}
    </div>
  );
  return href ? <a href={href}>{inner}</a> : inner;
}

function Timeline({ recruit, activity, calls, notes }) {
  const events = useMemo(() => {
    const ev = [];
    activity.forEach((a) => ev.push({ at: a.at, title: a.text, type: a.type, user: a.user }));
    calls.forEach((c) => ev.push({ at: c.at, title: `${c.outcome}`, type: "call", note: c.notes, user: c.user }));
    (notes || []).forEach((n) => ev.push({ at: n.at, title: "Note added", type: "note", note: n.text, user: n.user }));
    if (recruit.createdAt) ev.push({ at: recruit.createdAt, title: "Added to pipeline", type: "note" });
    return ev.sort((a, b) => new Date(b.at) - new Date(a.at));
  }, [activity, calls, notes, recruit]);

  const color = { call: "var(--blue)", stage: "var(--green)", update: "var(--violet)", note: "var(--signal)" };

  if (!events.length) return <Empty text="No activity yet. Log a call to start the story." />;
  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="tl">
        {events.map((e, i) => (
          <div key={i} className="tl-item">
            <div className="node" style={{ background: color[e.type] || "var(--ink-4)" }} />
            <div className="ttl">{e.title}</div>
            <div className="meta">{relTime(e.at)}{e.user ? ` · ${e.user.split(" ")[0]}` : ""}</div>
            {e.note && <div className="note">{e.note}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

function CallHistory({ calls }) {
  if (!calls.length) return <Empty text="No calls logged yet." />;
  return (
    <div className="card" style={{ padding: 6 }}>
      {calls.map((c, i) => (
        <div key={c.id} style={{ padding: "13px 12px", borderTop: i ? "1px solid var(--line-soft)" : "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="pill" style={{ background: "var(--blue-100)", color: "var(--blue)" }}>{c.outcome}</span>
            <span style={{ fontSize: 12, color: "var(--ink-4)", fontWeight: 600 }}>{fmtDate(c.at)} · {fmtTime(c.at)}</span>
          </div>
          {c.notes && <div style={{ fontSize: 13.5, color: "var(--ink-2)", marginTop: 9 }}>{c.notes}</div>}
          <div style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 7 }}>Logged by {c.user}</div>
        </div>
      ))}
    </div>
  );
}

function NotesHistory({ notes, onAdd }) {
  return (
    <div>
      {onAdd && (
        <button className="btn ghost" style={{ marginBottom: 12 }} onClick={onAdd}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, justifyContent: "center" }}>
            <Icon.plus s={16} /> Add note
          </span>
        </button>
      )}
      {!notes.length ? <Empty text="No notes yet." /> : (
        <div className="card" style={{ padding: 6 }}>
          {notes.map((n, i) => (
            <div key={n.id} style={{ padding: "13px 12px", borderTop: i ? "1px solid var(--line-soft)" : "none" }}>
              <div style={{ fontSize: 13.5, color: "var(--ink)" }}>{n.text}</div>
              <div style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 7 }}>{n.user} · {fmtDate(n.at)} · {fmtTime(n.at)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusHistory({ recruit }) {
  const history = [...(recruit.statusHistory || [])].reverse();
  const labelOf = (k) => (STAGES.find((s) => s.key === k)?.label || k);
  const colorOf = (k) => (STAGES.find((s) => s.key === k)?.color || "var(--ink-4)");
  if (!history.length) return <Empty text="No status changes recorded." />;
  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="tl">
        {history.map((h, i) => (
          <div key={i} className="tl-item">
            <div className="node" style={{ background: colorOf(h.stage) }} />
            <div className="ttl">{labelOf(h.stage)}</div>
            <div className="meta">{fmtDate(h.at)}{h.by ? ` · ${h.by.split(" ")[0]}` : ""}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScoreBreakdown({ recruit }) {
  const s = recruit.scores || {};
  return (
    <div className="card" style={{ padding: 18 }}>
      <div style={{ fontSize: 13, color: "var(--ink-3)", marginBottom: 16 }}>
        Composite of eight weighted recruiting factors.
      </div>
      {SCORE_FACTORS.map((f) => {
        const v = s[f.key] || 0;
        return (
          <div key={f.key} style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>{f.label}</span>
              <span style={{ fontSize: 12.5, color: "var(--ink-3)", fontWeight: 700 }}>{v}/5 · {f.weight}%</span>
            </div>
            <div style={{ height: 8, background: "var(--line-soft)", borderRadius: 99 }}>
              <div style={{ height: 8, width: `${(v / 5) * 100}%`, background: "var(--navy-600)", borderRadius: 99, transition: "width .5s" }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Empty({ text }) {
  return <div className="card empty"><p>{text}</p></div>;
}

function ridAlongLabel(r) {
  const s = RIDE_ALONG_MAP[r.rideAlongStatus];
  if (!s || r.rideAlongStatus === "none") return "Not scheduled";
  if (r.rideAlongStatus === "scheduled" && r.rideAlongDate) return `Scheduled · ${fmtDate(r.rideAlongDate)}`;
  if (r.rideAlongStatus === "completed" && r.rideAlongDate) return `Completed · ${fmtDate(r.rideAlongDate)}`;
  return s.label;
}

function promptLog(r, setSheet, editor) {
  // After tapping a tel: link, prompt to log the call shortly after.
  if (!editor) return;
  setTimeout(() => setSheet({ type: "call", recruit: r }), 600);
}
