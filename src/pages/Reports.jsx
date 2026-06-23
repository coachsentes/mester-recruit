import React, { useMemo } from "react";
import { useData } from "../context/DataContext";
import { STAGES, MARKETS, OWNERS, SOURCES, STATES, MARKET_STATE } from "../lib/constants";

export default function Reports() {
  const { recruits, calls, activity, notes } = useData();

  const order = ["new", "contacted", "interested", "ridealong", "offer", "hired"];
  const atOrBeyond = (stage, target) => {
    if (stage === "dead") return false;
    const si = order.indexOf(stage), ti = order.indexOf(target);
    return si >= 0 && si >= ti;
  };
  const funnel = useMemo(() => order.map((k) => ({
    stage: STAGES.find((s) => s.key === k),
    count: recruits.filter((r) => atOrBeyond(r.stage, k)).length,
  })), [recruits]);

  const max = Math.max(1, funnel[0]?.count || 1);
  const hired = recruits.filter((r) => r.stage === "hired").length;
  const total = recruits.length;
  const offers = recruits.filter((r) => ["offer", "hired"].includes(r.stage)).length;
  const convRate = total ? Math.round((hired / total) * 100) : 0;
  const followsCompleted = activity.filter((a) => a.type === "call" || /Follow up/i.test(a.text)).length;

  // Recruiter performance — per owner: recruits, calls, notes, offers, hires
  const recruiterPerf = OWNERS.map((o) => ({
    name: o,
    recruits: recruits.filter((r) => r.owner === o).length,
    calls: calls.filter((c) => c.user === o).length,
    notes: notes.filter((n) => n.user === o).length,
    hired: recruits.filter((r) => r.owner === o && r.stage === "hired").length,
    offers: recruits.filter((r) => r.owner === o && r.stage === "offer").length,
  }));

  const bySource = SOURCES.map((s) => ({ name: s, count: recruits.filter((r) => r.source === s).length }))
    .filter((s) => s.count > 0).sort((a, b) => b.count - a.count);
  const byMarket = MARKETS.map((m) => ({ name: m, count: recruits.filter((r) => r.market === m).length }))
    .filter((m) => m.count > 0).sort((a, b) => b.count - a.count);
  const byState = STATES.map((st) => ({ name: st, count: recruits.filter((r) => MARKET_STATE[r.market] === st).length }));

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>Performance & conversion</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, letterSpacing: "-.03em", margin: "0 0 18px" }}>
        Reports
      </h1>

      <div className="kpi-grid" style={{ marginBottom: 8 }}>
        <Stat v={total} l="Total recruits" />
        <Stat v={`${convRate}%`} l="Conversion to hire" />
        <Stat v={calls.length} l="Calls completed" />
        <Stat v={followsCompleted} l="Follow ups completed" />
        <Stat v={offers} l="Offers extended" />
        <Stat v={hired} l="Hires" />
      </div>

      <div className="sec-head"><h2>Recruiting funnel</h2></div>
      <div className="card" style={{ padding: 16 }}>
        {funnel.map((f) => (
          <div key={f.stage.key} className="funnel-row">
            <div className="fl">{f.stage.label}</div>
            <div className="ftrack">
              <div className="fbar" style={{ width: `${Math.max(8, (f.count / max) * 100)}%`, background: f.stage.color }}>{f.count}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="sec-head"><h2>Recruiter performance</h2></div>
      {recruiterPerf.map((p) => (
        <div key={p.name} className="card" style={{ padding: 16, marginBottom: 10 }}>
          <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 12 }}>{p.name}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8, textAlign: "center" }}>
            <Metric n={p.recruits} l="Recruits" />
            <Metric n={p.calls} l="Calls" />
            <Metric n={p.notes} l="Notes" />
            <Metric n={p.offers} l="Offers" c="var(--signal)" />
            <Metric n={p.hired} l="Hired" c="var(--green)" />
          </div>
        </div>
      ))}

      <div className="sec-head"><h2>Most productive channels</h2></div>
      <div className="card" style={{ padding: 16 }}>
        {bySource.map((s) => <Bar key={s.name} label={s.name} count={s.count} max={bySource[0].count} color="var(--navy-600)" />)}
      </div>

      <div className="sec-head"><h2>Pipeline by state</h2></div>
      <div className="card" style={{ padding: 16 }}>
        {byState.map((s) => <Bar key={s.name} label={s.name} count={s.count} max={Math.max(1, ...byState.map(x => x.count))} color="var(--navy-800)" />)}
      </div>

      <div className="sec-head"><h2>Market breakdown</h2></div>
      <div className="card" style={{ padding: 16 }}>
        {byMarket.map((m) => <Bar key={m.name} label={m.name} count={m.count} max={byMarket[0].count} color="var(--teal)" />)}
      </div>
      <div style={{ height: 12 }} />
    </div>
  );
}

function Stat({ v, l }) { return <div className="kpi"><div className="v">{v}</div><div className="l">{l}</div></div>; }
function Metric({ n, l, c }) {
  return (
    <div>
      <div style={{ fontFamily: "var(--font-num)", fontWeight: 800, fontSize: 20, color: c || "var(--ink)" }}>{n}</div>
      <div style={{ fontSize: 10.5, color: "var(--ink-4)", fontWeight: 700, marginTop: 2, textTransform: "uppercase", letterSpacing: ".04em" }}>{l}</div>
    </div>
  );
}
function Bar({ label, count, max, color }) {
  return (
    <div className="funnel-row">
      <div className="fl">{label}</div>
      <div className="ftrack" style={{ height: 24 }}>
        <div className="fbar" style={{ width: `${Math.max(10, (count / max) * 100)}%`, background: color, height: 24 }}>{count}</div>
      </div>
    </div>
  );
}
