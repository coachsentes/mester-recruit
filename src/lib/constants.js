export const STAGES = [
  { key: "new",      label: "New Lead",            color: "var(--stage-new)" },
  { key: "contacted",label: "Contacted",           color: "var(--stage-contact)" },
  { key: "interested",label: "Interested",         color: "var(--stage-interest)" },
  { key: "ridealong",label: "Ride Along Scheduled", color: "var(--stage-ride)" },
  { key: "offer",    label: "Offer Extended",       color: "var(--stage-offer)" },
  { key: "hired",    label: "Hired",                color: "var(--stage-hired)" },
  { key: "dead",     label: "No Longer Recruiting", color: "var(--stage-dead)" },
];
export const STAGE_MAP = Object.fromEntries(STAGES.map(s => [s.key, s]));

export const CALL_OUTCOMES = [
  "Connected", "Left Voicemail", "No Answer",
  "Interested", "Not Interested", "Follow Up Required",
];

// Ride Along is one of the most important recruiting milestones. It is tracked
// as a first-class field on the recruit (date + status), independent of the
// pipeline stage, so it's never buried inside notes.
export const RIDE_ALONG_STATUSES = [
  { key: "none",      label: "Not Scheduled", color: "var(--ink-4)" },
  { key: "scheduled", label: "Scheduled",     color: "var(--blue)" },
  { key: "completed", label: "Completed",     color: "var(--green)" },
  { key: "cancelled", label: "Cancelled",     color: "var(--red)" },
];
export const RIDE_ALONG_MAP = Object.fromEntries(RIDE_ALONG_STATUSES.map(s => [s.key, s]));

export const SOURCES = [
  "Coach", "Wrestler Connection", "Event", "Career Fair",
  "LinkedIn", "Referral",
];

// Markets grouped by state — drives the Ohio / Michigan pipeline split.
export const STATES = ["Ohio", "Michigan"];
export const MARKETS_BY_STATE = {
  Ohio: ["Columbus", "Cleveland", "Cincinnati", "Dayton", "Toledo", "Akron"],
  Michigan: ["Detroit", "Grand Rapids", "Ann Arbor", "Lansing", "Flint"],
};
export const MARKETS = Object.values(MARKETS_BY_STATE).flat();
export const MARKET_STATE = Object.fromEntries(
  Object.entries(MARKETS_BY_STATE).flatMap(([st, ms]) => ms.map((m) => [m, st]))
);

export const OWNERS = ["Jason Mester", "Scotti Sentes"];

// Access-control roles/statuses/capabilities live in lib/permissions.js
// (single source of truth, mirrored by firestore.rules).
