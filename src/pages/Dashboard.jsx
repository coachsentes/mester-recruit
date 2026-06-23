import React from "react";
import { useData, followUpState } from "../context/DataContext";
import { useApp } from "../context/AppContext";
import { Avatar, Icon, fmtDate } from "../components/ui";
import RecruitCard from "../components/RecruitCard";

// Upcoming ride alongs list — Recruit · Date · Owner · Status. Shared shape
// used on both the Dashboard and the Command Center.
export function RideAlongList({ items, onOpen }) {
  if (!items.length) {
    return (
      <div className="card empty">
        <div className="ic"><Icon.calendar s={24} /></div>
        <h4>No ride alongs scheduled</h4>
        <p>Schedule one from any recruit profile — they'll show up here.</p>
      </div>
    );
  }
  return (
    <div className="card" style={{ padding: 6 }}>
      {items.map((r, i) => (
        <div key={r.id} onClick={() => onOpen(r)}
          style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 10px", cursor: "pointer", borderTop: i ? "1px solid var(--line-soft)" : "none" }}>
          <Avatar name={r.name} size={38} radius={11} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{r.name}</div>
            <div style={{ fontSize: 12.5, color: "var(--ink-3)" }}>{r.owner?.split(" ")[0]} · {r.market}</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 800, fontSize: 13, color: "var(--teal)" }}>{fmtDate(r.rideAlongDate)}</div>
            <div style={{ fontSize: 11.5, color: "var(--ink-4)", fontWeight: 600 }}>Scheduled</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function KPI({ value, label, icon, color, alert }) {
  const Ic = Icon[icon] || Icon.users;
  return (
    <div className={`kpi ${alert ? "alert" : ""}`}>
      <div className="tag" style={{ background: `color-mix(in srgb, ${color} 13%, white)`, color }}><Ic s={16} /></div>
      <div className="v">{value}</div>
      <div className="l">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { metrics, recruits, topProspects, upcomingRideAlongs } = useData();
  const { setOpenRecruitId } = useApp();
  const open = (r) => setOpenRecruitId(r.id);

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>Executive overview</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, letterSpacing: "-.03em", margin: "0 0 18px" }}>
        Recruiting Dashboard
      </h1>

      <div className="kpi-grid">
        <KPI value={metrics.activeRecruits} label="Active recruits" icon="users" color="var(--navy-700)" />
        <KPI value={metrics.newLeads} label="New leads" icon="bolt" color="var(--blue)" />
        <KPI value={metrics.interested} label="Interested" icon="star" color="var(--violet)" />
        <KPI value={metrics.rideAlong} label="Ride alongs" icon="calendar" color="var(--teal)" />
        <KPI value={metrics.offers} label="Offers extended" icon="flag" color="var(--signal)" />
        <KPI value={metrics.hired} label="Hired" icon="check" color="var(--green)" />
      </div>

      {/* Ohio / Michigan pipeline split */}
      <div className="sec-head"><h2>Pipeline by state</h2></div>
      <div className="kpi-grid">
        <div className="kpi">
          <div className="tag" style={{ background: "color-mix(in srgb, var(--navy-700) 13%, white)", color: "var(--navy-700)", fontSize: 11, fontWeight: 800, width: "auto", padding: "0 8px" }}>OH</div>
          <div className="v">{metrics.statePipeline?.Ohio ?? 0}</div>
          <div className="l">Ohio pipeline</div>
        </div>
        <div className="kpi">
          <div className="tag" style={{ background: "color-mix(in srgb, var(--teal) 13%, white)", color: "var(--teal)", fontSize: 11, fontWeight: 800, width: "auto", padding: "0 8px" }}>MI</div>
          <div className="v">{metrics.statePipeline?.Michigan ?? 0}</div>
          <div className="l">Michigan pipeline</div>
        </div>
      </div>

      <div className="sec-head"><h2>This week</h2></div>
      <div className="kpi-grid">
        <KPI value={metrics.followToday} label="Follow ups today" icon="clock" color="var(--green)" />
        <KPI value={metrics.followWeek} label="Follow ups this week" icon="calendar" color="var(--amber)" />
        <KPI value={metrics.overdue} label="Overdue follow ups" icon="clock" color="var(--red)" alert={metrics.overdue > 0} />
        <KPI value={metrics.callsWeek} label="Calls this week" icon="phone" color="var(--blue)" />
        <KPI value={metrics.hiresMonth} label="Hires this month" icon="trend" color="var(--green)" />
        <KPI value={metrics.dead} label="No longer recruiting" icon="x" color="var(--ink-4)" />
      </div>

      <div className="sec-head" style={{ marginTop: 26 }}>
        <h2>Upcoming ride alongs{upcomingRideAlongs.length > 0 && <span style={{ color: "var(--teal)", fontWeight: 700 }}>  {upcomingRideAlongs.length}</span>}</h2>
      </div>
      <RideAlongList items={upcomingRideAlongs} onOpen={open} />

      <div className="sec-head" style={{ marginTop: 26 }}><h2>Top prospects</h2></div>
      {topProspects.slice(0, 3).map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)}

      <div className="sec-head" style={{ marginTop: 26 }}><h2>Closest to hired</h2></div>
      {topProspects.filter(r => ["offer", "ridealong"].includes(r.stage)).slice(0, 3)
        .map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)}

      <div className="sec-head" style={{ marginTop: 26 }}><h2>Falling through the cracks</h2></div>
      {recruits.filter(r => followUpState(r.nextFollowUp) === "overdue").slice(0, 3)
        .map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)}
      <div style={{ height: 12 }} />
    </div>
  );
}
