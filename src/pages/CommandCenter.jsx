import React from "react";
import { useData, followUpState } from "../context/DataContext";
import { useApp } from "../context/AppContext";
import RecruitCard from "../components/RecruitCard";
import { RideAlongList } from "./Dashboard";
import { Icon, Avatar, relTime, fmtTime } from "../components/ui";

function Section({ title, count, countColor, children, action }) {
  return (
    <div style={{ marginTop: 6 }}>
      <div className="sec-head">
        <h2>{title}{typeof count === "number" && <span style={{ color: countColor || "var(--ink-4)", fontWeight: 700 }}>  {count}</span>}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function Empty({ icon, title, text }) {
  const Ic = Icon[icon] || Icon.note;
  return <div className="card empty"><div className="ic"><Ic s={24} /></div><h4>{title}</h4><p>{text}</p></div>;
}

export default function CommandCenter() {
  const { recruits, calls, activity, notes, topProspects, metrics, wins, upcomingRideAlongs } = useData();
  const { setOpenRecruitId } = useApp();
  const open = (r) => setOpenRecruitId(r.id);

  const today = recruits.filter((r) => followUpState(r.nextFollowUp) === "today");
  const week = recruits.filter((r) => ["today", "week"].includes(followUpState(r.nextFollowUp)));
  const overdue = recruits.filter((r) => followUpState(r.nextFollowUp) === "overdue");
  const todaysCalls = calls.filter((c) => new Date(c.at).toDateString() === new Date().toDateString());
  const recentHires = recruits.filter((r) => r.stage === "hired");

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 6 }}>Recruiting Command Center</div>

      {/* Pulse band — answers "who do I call next?" in 3 seconds */}
      <div className="hero">
        <div className="lbl">Pipeline health · today</div>
        <div className="big">{metrics.activeRecruits}<span style={{ fontSize: 18, color: "var(--on-navy-2)", fontWeight: 700 }}> active</span></div>
        <div className="row">
          <div className="m"><div className="n">{metrics.followToday}</div><div className="t">Follow ups today</div></div>
          <div className="m"><div className="n" style={{ color: overdue.length ? "#ffb38a" : "#fff" }}>{metrics.overdue}</div><div className="t">Overdue</div></div>
          <div className="m"><div className="n">{metrics.callsWeek}</div><div className="t">Calls this week</div></div>
          <div className="m"><div className="n">{metrics.offers}</div><div className="t">Offers out</div></div>
        </div>
      </div>

      {/* Top prospects */}
      <div className="sec-head" style={{ marginTop: 24 }}>
        <h2>Top prospects</h2>
        <span className="more">Sorted by score</span>
      </div>
      <div style={{ display: "flex", gap: 12, overflowX: "auto", padding: "2px 2px 6px", margin: "0 -2px" }}>
        {topProspects.slice(0, 6).map((r, i) => (
          <ProspectCard key={r.id} recruit={r} rank={i + 1} onOpen={() => open(r)} />
        ))}
      </div>

      {/* Today's follow ups */}
      <Section title="Today’s follow ups" count={today.length} countColor="var(--green)">
        {today.length ? today.map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)
          : <Empty icon="check" title="All clear for today" text="No follow ups due. Nice work staying ahead." />}
      </Section>

      {/* Overdue */}
      {overdue.length > 0 && (
        <Section title="Overdue prospects" count={overdue.length} countColor="var(--red)">
          {overdue.map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)}
        </Section>
      )}

      {/* Upcoming ride alongs — a key milestone, surfaced prominently */}
      <Section title="Upcoming ride alongs" count={upcomingRideAlongs.length} countColor="var(--teal)">
        <RideAlongList items={upcomingRideAlongs} onOpen={open} />
      </Section>

      {/* Today's calls */}
      <Section title="Today’s calls" count={todaysCalls.length}>
        {todaysCalls.length ? (
          <div className="card" style={{ padding: 6 }}>
            {todaysCalls.map((c, i) => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "11px 10px", borderTop: i ? "1px solid var(--line-soft)" : "none", cursor: "pointer" }}
                   onClick={() => { const r = recruits.find(x => x.id === c.recruitId); r && open(r); }}>
                <Avatar name={c.recruitName} size={38} radius={11} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{c.recruitName}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-3)" }}>{c.outcome} · {c.user?.split(" ")[0]}</div>
                </div>
                <span style={{ fontSize: 12, color: "var(--ink-4)", fontWeight: 600 }}>{fmtTime(c.at)}</span>
              </div>
            ))}
          </div>
        ) : <Empty icon="phone" title="No calls logged yet today" text="Tap any phone number to call and log it automatically." />}
      </Section>

      {/* This week */}
      <Section title="This week’s follow ups" count={week.length}>
        {week.slice(0, 4).map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} />)}
      </Section>

      {/* Recent recruiting wins */}
      <Section title="Recent recruiting wins" count={wins.length} countColor="var(--green)">
        {wins.length ? (
          <div className="card" style={{ padding: 6 }}>
            {wins.map((w, i) => (
              <div key={w.id} style={{ display: "flex", gap: 11, alignItems: "center", padding: "11px 10px", borderTop: i ? "1px solid var(--line-soft)" : "none", cursor: "pointer" }}
                   onClick={() => { const r = recruits.find(x => x.id === w.recruitId); r && open(r); }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, flex: "none", background: "var(--green-100)", color: "var(--green)", display: "grid", placeItems: "center" }}><Icon.trend s={15} /></div>
                <div style={{ flex: 1, fontSize: 13.5, fontWeight: 600 }}>{w.text}</div>
                <span style={{ fontSize: 11.5, color: "var(--ink-4)", fontWeight: 600 }}>{relTime(w.at)}</span>
              </div>
            ))}
          </div>
        ) : <Empty icon="trend" title="No wins logged yet" text="Ride alongs, offers, and hires show up here." />}
      </Section>

      {/* Recent activity */}
      <Section title="Recent activity">
        <div className="card" style={{ padding: 6 }}>
          {activity.slice(0, 8).map((a, i) => (
            <div key={a.id} style={{ display: "flex", gap: 11, alignItems: "center", padding: 10, borderTop: i ? "1px solid var(--line-soft)" : "none" }}>
              <ActivityDot type={a.type} />
              <div style={{ flex: 1, fontSize: 13.5 }}>{a.text}</div>
              <span style={{ fontSize: 11.5, color: "var(--ink-4)", fontWeight: 600 }}>{relTime(a.at)}</span>
            </div>
          ))}
        </div>
      </Section>

      {/* Recent notes */}
      <Section title="Recent notes" count={notes.length}>
        {notes.length ? (
          <div className="card" style={{ padding: 6 }}>
            {notes.slice(0, 5).map((n, i) => (
              <div key={n.id} style={{ padding: "12px 12px", borderTop: i ? "1px solid var(--line-soft)" : "none", cursor: "pointer" }}
                   onClick={() => { const r = recruits.find(x => x.id === n.recruitId); r && open(r); }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>{n.recruitName}</span>
                  <span style={{ fontSize: 11.5, color: "var(--ink-4)", fontWeight: 600 }}>{n.user?.split(" ")[0]} · {relTime(n.at)}</span>
                </div>
                <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{n.text}</div>
              </div>
            ))}
          </div>
        ) : <Empty icon="note" title="No notes yet" text="Notes added to recruits show up here." />}
      </Section>

      {/* Recent hires */}
      {recentHires.length > 0 && (
        <Section title="Recent hires" count={recentHires.length} countColor="var(--green)">
          {recentHires.map((r) => <RecruitCard key={r.id} recruit={r} onOpen={open} compact />)}
        </Section>
      )}
      <div style={{ height: 12 }} />
    </div>
  );
}

function ProspectCard({ recruit, rank, onOpen }) {
  return (
    <div className="card tap" style={{ minWidth: 168, padding: 14, flex: "none" }} onClick={onOpen}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Avatar name={recruit.name} size={40} radius={12} />
        <span style={{ fontFamily: "var(--font-num)", fontWeight: 800, fontSize: 22, color: "var(--navy-700)" }}>{recruit.recruitScore}</span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 14, marginTop: 11, letterSpacing: "-.01em" }}>{recruit.name}</div>
      <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 3 }}>{recruit.market}</div>
      <div style={{ marginTop: 9, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 800, color: "var(--signal-700)", background: "var(--signal-100)", padding: "3px 8px", borderRadius: 99 }}>
        <Icon.star s={11} /> #{rank} prospect
      </div>
    </div>
  );
}

function ActivityDot({ type }) {
  const map = {
    call: ["var(--blue)", <Icon.phone s={13} />],
    stage: ["var(--green)", <Icon.flag s={13} />],
    update: ["var(--violet)", <Icon.note s={13} />],
    note: ["var(--signal)", <Icon.plus s={13} />],
  };
  const [c, ic] = map[type] || map.note;
  return <div style={{ width: 28, height: 28, borderRadius: 9, flex: "none", background: `color-mix(in srgb, ${c} 14%, white)`, color: c, display: "grid", placeItems: "center" }}>{ic}</div>;
}
