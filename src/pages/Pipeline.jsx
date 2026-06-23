import React, { useState } from "react";
import { useData } from "../context/DataContext";
import { useApp } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import { STAGES } from "../lib/constants";
import { changeStage } from "../lib/store";
import { can } from "../lib/permissions";
import { Avatar, ScoreRing, Icon, FollowPill } from "../components/ui";

export default function Pipeline() {
  const { recruits } = useData();
  const { setOpenRecruitId } = useApp();
  const { user } = useAuth();
  const [dragId, setDragId] = useState(null);
  const [overStage, setOverStage] = useState(null);
  const editable = can(user, "changeStage");

  const byStage = (k) => recruits.filter((r) => r.stage === k).sort((a,b)=>(b.recruitScore||0)-(a.recruitScore||0));

  function onDrop(stage) {
    if (!editable) return;
    const r = recruits.find((x) => x.id === dragId);
    if (r && r.stage !== stage.key) changeStage(r, stage.key, stage.label, user?.name);
    setDragId(null); setOverStage(null);
  }

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>{editable ? "Drag to move stages" : "Pipeline overview"}</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, letterSpacing: "-.03em", margin: "0 0 18px" }}>
        Pipeline
      </h1>

      {STAGES.map((stage) => {
        const items = byStage(stage.key);
        return (
          <div key={stage.key} className="pipe-col"
               onDragOver={(e) => { e.preventDefault(); setOverStage(stage.key); }}
               onDrop={() => onDrop(stage)}
               style={{ background: overStage === stage.key ? "var(--navy-50)" : "transparent", borderRadius: 14, padding: "2px 4px 4px", transition: "background .15s" }}>
            <div className="pipe-head">
              <span style={{ width: 9, height: 9, borderRadius: 99, background: stage.color }} />
              <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 14.5 }}>{stage.label}</span>
              <span className="cnt">{items.length}</span>
            </div>
            {items.map((r) => (
              <div key={r.id} className={`card pipe-card ${dragId === r.id ? "dragging" : ""}`}
                   draggable={editable}
                   onDragStart={() => editable && setDragId(r.id)}
                   onDragEnd={() => { setDragId(null); setOverStage(null); }}
                   onClick={() => setOpenRecruitId(r.id)}
                   style={{ borderLeftColor: stage.color, display: "flex", alignItems: "center", gap: 11 }}>
                <Avatar name={r.name} size={38} radius={11} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 2, display: "flex", gap: 7, alignItems: "center" }}>
                    {r.market}<FollowPill iso={r.nextFollowUp} />
                  </div>
                </div>
                <ScoreRing value={r.recruitScore} size={38} />
                <span style={{ color: "var(--ink-4)" }}><Icon.chevron s={16} /></span>
              </div>
            ))}
            {items.length === 0 && (
              <div style={{ fontSize: 12.5, color: "var(--ink-4)", padding: "8px 12px", fontWeight: 600 }}>
                Drop a recruit here
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
