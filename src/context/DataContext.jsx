import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { subscribe } from "../lib/store";
import { MARKET_STATE, STATES } from "../lib/constants";

const DataCtx = createContext(null);
export const useData = () => useContext(DataCtx);

const DAY = 86400000;
export function startOfToday() { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); }
export function endOfToday() { return startOfToday() + DAY - 1; }
export function endOfWeek() { return startOfToday() + 7 * DAY; }

export function followUpState(iso) {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  if (t < startOfToday()) return "overdue";
  if (t <= endOfToday()) return "today";
  if (t <= endOfWeek()) return "week";
  return "later";
}

export function DataProvider({ children }) {
  const [recruits, setRecruits] = useState([]);
  const [calls, setCalls] = useState([]);
  const [activity, setActivity] = useState([]);
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    const subs = [
      subscribe("recruits", setRecruits),
      subscribe("calls", setCalls),
      subscribe("activity", setActivity),
      subscribe("notes", setNotes),
    ];
    return () => subs.forEach((u) => u && u());
  }, []);

  const metrics = useMemo(() => {
    const byStage = (k) => recruits.filter((r) => r.stage === k).length;
    const active = recruits.filter((r) => !["hired", "dead"].includes(r.stage));
    const fu = (state) => recruits.filter((r) => followUpState(r.nextFollowUp) === state);
    const weekAgo = Date.now() - 7 * DAY;
    const monthStart = (() => { const d = new Date(); d.setDate(1); d.setHours(0,0,0,0); return d.getTime(); })();
    const callsThisWeek = calls.filter((c) => new Date(c.at).getTime() >= weekAgo);
    const hiresThisMonth = recruits.filter((r) => r.stage === "hired").length;

    // Ohio / Michigan pipeline health (active recruits per state)
    const statePipeline = {};
    for (const st of STATES) {
      statePipeline[st] = active.filter((r) => MARKET_STATE[r.market] === st).length;
    }

    const rideScheduled = recruits.filter((r) => r.rideAlongStatus === "scheduled");
    const rideCompleted = recruits.filter((r) => r.rideAlongStatus === "completed");

    return {
      activeRecruits: active.length,
      newLeads: byStage("new"),
      contacted: byStage("contacted"),
      interested: byStage("interested"),
      rideAlong: byStage("ridealong"),
      rideAlongScheduled: rideScheduled.length,
      rideAlongCompleted: rideCompleted.length,
      offers: byStage("offer"),
      hired: byStage("hired"),
      dead: byStage("dead"),
      followToday: fu("today").length,
      followWeek: fu("week").length + fu("today").length,
      overdue: fu("overdue").length,
      callsWeek: callsThisWeek.length,
      hiresMonth: hiresThisMonth,
      statePipeline,
    };
  }, [recruits, calls]);

  const topProspects = useMemo(() =>
    [...recruits].filter((r) => r.stage !== "dead")
      .sort((a, b) => (b.recruitScore || 0) - (a.recruitScore || 0))
      .slice(0, 10),
  [recruits]);

  const wins = useMemo(() =>
    activity.filter((a) => a.win).slice(0, 6),
  [activity]);

  // Upcoming ride alongs: scheduled, soonest first. Shown on both the Dashboard
  // and the Command Center so this milestone is never buried in notes.
  const upcomingRideAlongs = useMemo(() =>
    recruits
      .filter((r) => r.rideAlongStatus === "scheduled" && r.rideAlongDate)
      .sort((a, b) => new Date(a.rideAlongDate) - new Date(b.rideAlongDate)),
  [recruits]);

  return (
    <DataCtx.Provider value={{ recruits, calls, activity, notes, metrics, topProspects, wins, upcomingRideAlongs }}>
      {children}
    </DataCtx.Provider>
  );
}
