// Recruit Score — weighted 1-100 model (8 factors per spec).

export const SCORE_FACTORS = [
  { key: "salesExperience", label: "Sales experience", weight: 18 },
  { key: "interestLevel",   label: "Interest level",   weight: 18 },
  { key: "workEthic",       label: "Work ethic",       weight: 14 },
  { key: "communication",   label: "Communication",    weight: 12 },
  { key: "leadership",      label: "Leadership",        weight: 11 },
  { key: "availability",    label: "Availability",     weight: 10 },
  { key: "wrestling",       label: "Wrestling pedigree",weight: 9 },
  { key: "coachRef",        label: "Coach references",  weight: 8 },
];

// each sub-score is 0..5; produces 1..100
export function computeScore(s = {}) {
  let total = 0, maxW = 0;
  for (const f of SCORE_FACTORS) {
    const v = Math.max(0, Math.min(5, Number(s[f.key] ?? 0)));
    total += (v / 5) * f.weight;
    maxW += f.weight;
  }
  return Math.max(1, Math.round((total / maxW) * 100));
}

export function scoreBand(n) {
  if (n >= 80) return { label: "Elite", color: "var(--green)", bg: "var(--green-100)" };
  if (n >= 65) return { label: "Strong", color: "var(--blue)", bg: "var(--blue-100)" };
  if (n >= 45) return { label: "Developing", color: "var(--amber)", bg: "var(--amber-100)" };
  return { label: "Early", color: "var(--ink-3)", bg: "var(--line-soft)" };
}
