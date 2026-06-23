import React, { useMemo, useState } from "react";
import { useData } from "../context/DataContext";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { Avatar, ScoreRing, StagePill, FollowPill, RideAlongPill, Icon, fmtPhone } from "../components/ui";
import { STAGES } from "../lib/constants";
import { can } from "../lib/permissions";

export default function SearchScreen() {
  const { recruits } = useData();
  const { setOpenRecruitId, setSheet } = useApp();
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [stageFilter, setStageFilter] = useState("all");

  const results = useMemo(() => {
    const term = q.toLowerCase().trim();
    return recruits.filter((r) => {
      if (stageFilter !== "all" && r.stage !== stageFilter) return false;
      if (!term) return true;
      const hay = [r.name, r.phone, r.email, r.notes, r.market, r.employer, r.currentCareer, r.source, r.owner, r.stage]
        .filter(Boolean).join(" ").toLowerCase();
      return hay.includes(term);
    }).sort((a, b) => (b.recruitScore || 0) - (a.recruitScore || 0));
  }, [recruits, q, stageFilter]);

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 10 }}>Find anyone, instantly</div>
      <div className="searchbar" style={{ marginTop: 0 }}>
        <Icon.search s={19} />
        <input autoFocus placeholder="Name, phone, market, notes…" value={q} onChange={(e) => setQ(e.target.value)} />
        {q && <button onClick={() => setQ("")} style={{ color: "var(--ink-4)" }}><Icon.x s={18} /></button>}
      </div>

      <div style={{ display: "flex", gap: 8, overflowX: "auto", padding: "2px 0 14px", margin: "0 -2px" }}>
        <Chip active={stageFilter === "all"} onClick={() => setStageFilter("all")}>All</Chip>
        {STAGES.map((s) => (
          <Chip key={s.key} active={stageFilter === s.key} onClick={() => setStageFilter(s.key)} color={s.color}>{s.label}</Chip>
        ))}
      </div>

      <div style={{ fontSize: 12.5, color: "var(--ink-4)", fontWeight: 600, margin: "0 2px 12px" }}>
        {results.length} {results.length === 1 ? "result" : "results"}
      </div>

      {results.map((r) => (
        <div key={r.id} className="card" style={{ padding: 14, marginBottom: 10 }}>
          <div style={{ display: "flex", gap: 13, alignItems: "center" }} onClick={() => setOpenRecruitId(r.id)}>
            <Avatar name={r.name} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{r.name}</div>
              <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 3 }}>
                {fmtPhone(r.phone)} · {r.market}{(r.currentCareer || r.employer) ? ` · ${r.currentCareer || r.employer}` : ""}
              </div>
              <div style={{ display: "flex", gap: 7, marginTop: 7, flexWrap: "wrap" }}>
                <StagePill stage={r.stage} /><FollowPill iso={r.nextFollowUp} />
                <RideAlongPill status={r.rideAlongStatus} date={r.rideAlongDate} />
              </div>
            </div>
            <ScoreRing value={r.recruitScore} />
          </div>
          <div className="qrow" style={{ marginTop: 13 }}>
            <a className="qbtn primary" href={`tel:${r.phone}`}
              onClick={(e) => {
                e.stopPropagation();
                // After the dialer opens, offer to log the call (editors only).
                if (can(user, "logCalls")) setTimeout(() => setSheet({ type: "call", recruit: r }), 700);
              }}
              style={{ textDecoration: "none" }}>
              <Icon.phone s={17} /> Call
            </a>
            <a className="qbtn" href={`sms:${r.phone}`} onClick={(e) => e.stopPropagation()}>
              <Icon.message s={17} /> Text
            </a>
            <button className="qbtn" onClick={(e) => { e.stopPropagation(); setOpenRecruitId(r.id); }}>
              <Icon.chevron s={17} /> Open
            </button>
          </div>
          {can(user, "logCalls") && (
            <div className="qrow" style={{ marginTop: 8 }}>
              <button className="qbtn signal" onClick={(e) => { e.stopPropagation(); setSheet({ type: "call", recruit: r }); }}>
                <Icon.note s={17} /> Log call
              </button>
              <button className="qbtn" onClick={(e) => { e.stopPropagation(); setSheet({ type: "note", recruit: r }); }}>
                <Icon.note s={17} /> Add note
              </button>
              <button className="qbtn" onClick={(e) => { e.stopPropagation(); setSheet({ type: "followup", recruit: r }); }}>
                <Icon.calendar s={17} /> Follow up
              </button>
              <button className="qbtn" onClick={(e) => { e.stopPropagation(); setSheet({ type: "ridealong", recruit: r }); }}>
                <Icon.calendar s={17} /> Ride along
              </button>
            </div>
          )}
        </div>
      ))}

      {results.length === 0 && (
        <div className="card empty">
          <div className="ic"><Icon.search s={24} /></div>
          <h4>No matches</h4><p>Try a different name, market, or status.</p>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children, color }) {
  return (
    <button onClick={onClick} className={`chip ${active ? "on" : ""}`} style={{ flex: "none" }}>
      {color && <span style={{ display: "inline-block", width: 7, height: 7, borderRadius: 99, background: active ? "#fff" : color, marginRight: 6 }} />}
      {children}
    </button>
  );
}
