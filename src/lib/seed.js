import { computeScore } from "./score";

const day = 86400000;
const now = Date.now();
const ago = (d) => new Date(now - d * day).toISOString();
const ahead = (d) => new Date(now + d * day).toISOString();

function R(o) {
  o.recruitScore = computeScore(o.scores);
  if (!o.statusHistory) o.statusHistory = [{ stage: o.stage, at: o.createdAt || ago(7), by: o.owner }];
  // Ride-along defaults: a recruit currently in the ride-along stage is treated
  // as scheduled unless explicitly set; everyone else starts "not scheduled".
  if (o.rideAlongStatus === undefined) o.rideAlongStatus = o.stage === "ridealong" ? "scheduled" : "none";
  if (o.rideAlongDate === undefined) o.rideAlongDate = null;
  // currentCareer mirrors employer for older seed data so the profile/search
  // can read either field interchangeably.
  if (o.currentCareer === undefined && o.employer) o.currentCareer = o.employer;
  return o;
}

export const SEED_RECRUITS = [
  R({ id: "r_brett", name: "Brett Kingsley", phone: "+16145550142", email: "brett.kingsley@gmail.com",
    market: "Columbus", employer: "Sherwin-Williams (Field Sales)", salesExperience: "4 yrs B2B",
    wrestling: "D1 — Ohio State, 157lb", owner: "Scotti Sentes", source: "Coach", stage: "ridealong",
    lastContact: ago(1), nextFollowUp: ahead(0), createdAt: ago(9),
    rideAlongStatus: "scheduled", rideAlongDate: ahead(2),
    notes: "Ready to move. Wants ride along this week.",
    scores: { salesExperience: 4, interestLevel: 5, workEthic: 5, communication: 5, leadership: 4, availability: 4, wrestling: 5, coachRef: 5 },
    statusHistory: [
      { stage: "new", at: ago(9), by: "Scotti Sentes" },
      { stage: "contacted", at: ago(7), by: "Scotti Sentes" },
      { stage: "interested", at: ago(4), by: "Scotti Sentes" },
      { stage: "ridealong", at: ago(1), by: "Scotti Sentes" },
    ] }),
  R({ id: "r_cory", name: "Cory Fuller", phone: "+13305550197", email: "coryfuller89@gmail.com",
    market: "Akron", employer: "ADT (Inside Sales)", salesExperience: "2 yrs", wrestling: "D2 — Ashland",
    owner: "Jason Mester", source: "LinkedIn", stage: "interested", lastContact: ago(2), nextFollowUp: ahead(2),
    createdAt: ago(11), notes: "Strong closer energy. Comp-driven.",
    scores: { salesExperience: 3, interestLevel: 4, workEthic: 4, communication: 4, leadership: 3, availability: 3, wrestling: 3, coachRef: 2 } }),
  R({ id: "r_trenton", name: "Trenton Donahue", phone: "+12165550168", email: "tdonahue@outlook.com",
    market: "Cleveland", employer: "Enterprise (Mgmt Trainee)", salesExperience: "3 yrs", wrestling: "HS State Champ",
    owner: "Scotti Sentes", source: "Referral", stage: "offer", lastContact: ago(0), nextFollowUp: ahead(1),
    createdAt: ago(14), rideAlongStatus: "completed", rideAlongDate: ago(3),
    notes: "Offer extended. Awaiting response on comp.",
    scores: { salesExperience: 4, interestLevel: 5, workEthic: 5, communication: 4, leadership: 5, availability: 5, wrestling: 4, coachRef: 4 },
    statusHistory: [
      { stage: "new", at: ago(14), by: "Scotti Sentes" },
      { stage: "contacted", at: ago(11), by: "Scotti Sentes" },
      { stage: "interested", at: ago(7), by: "Scotti Sentes" },
      { stage: "ridealong", at: ago(4), by: "Scotti Sentes" },
      { stage: "offer", at: ago(0), by: "Scotti Sentes" },
    ] }),
  R({ id: "r_zurich", name: "Zurich Storm", phone: "+13135550133", email: "zurich.storm@gmail.com",
    market: "Detroit", employer: "Verizon Retail", salesExperience: "1 yr", wrestling: "D3 — Mount Union",
    owner: "Jason Mester", source: "Wrestler Connection", stage: "ridealong", lastContact: ago(3), nextFollowUp: ago(1),
    createdAt: ago(10), rideAlongStatus: "scheduled", rideAlongDate: ahead(4),
    notes: "Ride along scheduled — confirm date.",
    scores: { salesExperience: 2, interestLevel: 4, workEthic: 4, communication: 3, leadership: 4, availability: 4, wrestling: 4, coachRef: 3 } }),
  R({ id: "r_marcus", name: "Marcus Webb", phone: "+19375550121", email: "mwebb.sales@gmail.com",
    market: "Dayton", employer: "T-Mobile (Asst Mgr)", salesExperience: "5 yrs", wrestling: "None",
    owner: "Scotti Sentes", source: "Career Fair", stage: "contacted", lastContact: ago(4), nextFollowUp: ahead(3),
    createdAt: ago(7), notes: "Seasoned. Needs to see earning ceiling.",
    scores: { salesExperience: 5, interestLevel: 3, workEthic: 4, communication: 4, leadership: 4, availability: 3, wrestling: 0, coachRef: 0 } }),
  R({ id: "r_devin", name: "Devin Ross", phone: "+13135550159", email: "devinross@gmail.com",
    market: "Grand Rapids", employer: "Currently between roles", salesExperience: "Roofing — 2 yrs", wrestling: "D1 — Michigan",
    owner: "Jason Mester", source: "Coach", stage: "new", lastContact: ago(0), nextFollowUp: ahead(0),
    createdAt: ago(0), notes: "Inbound from Coach Daniels. Hot lead.",
    scores: { salesExperience: 4, interestLevel: 4, workEthic: 5, communication: 3, leadership: 4, availability: 5, wrestling: 5, coachRef: 5 } }),
  R({ id: "r_hannah", name: "Hannah Pierce", phone: "+17345550174", email: "hannah.pierce@gmail.com",
    market: "Ann Arbor", employer: "Cintas (Route Sales)", salesExperience: "3 yrs", wrestling: "HS — team captain",
    owner: "Scotti Sentes", source: "Event", stage: "interested", lastContact: ago(5), nextFollowUp: ago(2),
    createdAt: ago(13), notes: "Very polished. Went quiet — re-engage.",
    scores: { salesExperience: 4, interestLevel: 3, workEthic: 4, communication: 5, leadership: 5, availability: 3, wrestling: 2, coachRef: 3 } }),
  R({ id: "r_eli", name: "Eli Vance", phone: "+14195550188", email: "elivance21@gmail.com",
    market: "Toledo", employer: "Best Buy", salesExperience: "1 yr retail", wrestling: "D2 — Findlay",
    owner: "Jason Mester", source: "LinkedIn", stage: "new", lastContact: ago(6), nextFollowUp: ahead(5),
    createdAt: ago(6), notes: "Young, coachable, hungry.",
    scores: { salesExperience: 2, interestLevel: 3, workEthic: 4, communication: 3, leadership: 3, availability: 4, wrestling: 4, coachRef: 2 } }),
  R({ id: "r_jared", name: "Jared Coleman", phone: "+12165550111", email: "jcoleman.roof@gmail.com",
    market: "Cleveland", employer: "Mester Roofing (referral src)", salesExperience: "6 yrs", wrestling: "D1 — Kent State",
    owner: "Scotti Sentes", source: "Referral", stage: "hired", lastContact: ago(8), nextFollowUp: null,
    createdAt: ago(20), notes: "Hired. Started onboarding.",
    scores: { salesExperience: 5, interestLevel: 5, workEthic: 5, communication: 5, leadership: 5, availability: 5, wrestling: 4, coachRef: 5 },
    statusHistory: [
      { stage: "new", at: ago(20), by: "Scotti Sentes" },
      { stage: "interested", at: ago(16), by: "Scotti Sentes" },
      { stage: "ridealong", at: ago(12), by: "Scotti Sentes" },
      { stage: "offer", at: ago(10), by: "Scotti Sentes" },
      { stage: "hired", at: ago(8), by: "Scotti Sentes" },
    ] }),
  R({ id: "r_paul", name: "Paul Nguyen", phone: "+15135550190", email: "paul.nguyen@gmail.com",
    market: "Cincinnati", employer: "ADP", salesExperience: "4 yrs SaaS", wrestling: "None",
    owner: "Jason Mester", source: "LinkedIn", stage: "dead", lastContact: ago(12), nextFollowUp: null,
    createdAt: ago(18), notes: "Took a counteroffer. Keep warm for Q3.",
    scores: { salesExperience: 4, interestLevel: 1, workEthic: 3, communication: 4, leadership: 3, availability: 1, wrestling: 0, coachRef: 0 } }),
  R({ id: "r_tyler", name: "Tyler Brooks", phone: "+15175550155", email: "tbrooks@gmail.com",
    market: "Lansing", employer: "Gordon Food Service", salesExperience: "2 yrs", wrestling: "D2 — Grand Valley",
    owner: "Jason Mester", source: "Wrestler Connection", stage: "contacted", lastContact: ago(2), nextFollowUp: ahead(1),
    createdAt: ago(5), notes: "Big motor. Coach says he's a grinder.",
    scores: { salesExperience: 3, interestLevel: 4, workEthic: 5, communication: 4, leadership: 4, availability: 4, wrestling: 4, coachRef: 4 } }),
];

export const SEED_CALLS = [
  { id: "c1", recruitId: "r_brett", recruitName: "Brett Kingsley", outcome: "Connected", notes: "Confirmed interest, scheduling ride along.", user: "Scotti Sentes", at: ago(1) },
  { id: "c3", recruitId: "r_trenton", recruitName: "Trenton Donahue", outcome: "Connected", notes: "Walked through offer terms.", user: "Scotti Sentes", at: ago(0) },
  { id: "c4", recruitId: "r_devin", recruitName: "Devin Ross", outcome: "Interested", notes: "First call — very strong. Coach referral.", user: "Jason Mester", at: ago(0) },
  { id: "c2", recruitId: "r_zurich", recruitName: "Zurich Storm", outcome: "Left Voicemail", notes: "Left vm re: ride along date.", user: "Jason Mester", at: ago(3) },
  { id: "c5", recruitId: "r_hannah", recruitName: "Hannah Pierce", outcome: "No Answer", notes: "No answer, no vm box.", user: "Scotti Sentes", at: ago(2) },
  { id: "c6", recruitId: "r_tyler", recruitName: "Tyler Brooks", outcome: "Connected", notes: "Great first call. Sending overview.", user: "Jason Mester", at: ago(2) },
];

export const SEED_NOTES = [
  { id: "n1", recruitId: "r_brett", recruitName: "Brett Kingsley", text: "Mentioned he's also talking to a competitor — move fast.", user: "Scotti Sentes", at: ago(1) },
  { id: "n2", recruitId: "r_devin", recruitName: "Devin Ross", text: "Coach Daniels vouches hard for his work ethic.", user: "Jason Mester", at: ago(0) },
  { id: "n3", recruitId: "r_marcus", recruitName: "Marcus Webb", text: "Wants to see comp plan in writing before committing.", user: "Scotti Sentes", at: ago(4) },
];

export const SEED_ACTIVITY = [
  { id: "a1", type: "call", text: "Scotti called Brett Kingsley", recruitId: "r_brett", user: "Scotti Sentes", at: ago(1) },
  { id: "a2", type: "stage", text: "Offer Extended to Trenton Donahue", recruitId: "r_trenton", user: "Scotti Sentes", at: ago(0), win: true },
  { id: "a5", type: "note", text: "Devin Ross added — inbound from Coach Daniels", recruitId: "r_devin", user: "Jason Mester", at: ago(0) },
  { id: "a3", type: "stage", text: "Ride Along Scheduled with Zurich Storm", recruitId: "r_zurich", user: "Jason Mester", at: ago(3), win: true },
  { id: "a4", type: "update", text: "Jason updated Cory Fuller", recruitId: "r_cory", user: "Jason Mester", at: ago(2) },
  { id: "a6", type: "stage", text: "Hired Jared Coleman", recruitId: "r_jared", user: "Scotti Sentes", at: ago(8), win: true },
];
