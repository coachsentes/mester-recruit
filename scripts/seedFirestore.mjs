/**
 * Seed Firestore with team users + starter recruiting data.
 *
 * Setup:
 *   1. Firebase Console > Authentication > add the two owner users
 *      (coachsentes@gmail.com, jason@mesterroofing.com) and note each UID.
 *   2. Project settings > Service accounts > Generate new private key,
 *      save as scripts/serviceAccount.json
 *   3. Put the real Auth UIDs in OWNERS below.
 *   4. node scripts/seedFirestore.mjs
 */
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { readFileSync } from "fs";

const svc = JSON.parse(readFileSync(new URL("./serviceAccount.json", import.meta.url)));
initializeApp({ credential: cert(svc) });
const db = getFirestore();

const { SEED_RECRUITS, SEED_CALLS, SEED_ACTIVITY, SEED_NOTES } = await import("../src/lib/seed.js");

// Replace UIDs with the real Firebase Auth UIDs after creating the accounts.
const OWNERS = [
  { uid: "REPLACE_SCOTTI_UID", name: "Scotti Sentes", email: "coachsentes@gmail.com" },
  { uid: "REPLACE_JASON_UID",  name: "Jason Mester",  email: "jason@mesterroofing.com" },
];

async function run() {
  const batch = db.batch();
  const now = new Date().toISOString();

  for (const a of OWNERS) {
    batch.set(db.collection("users").doc(a.uid), {
      uid: a.uid, name: a.name, email: a.email,
      role: "owner", status: "approved",
      createdAt: now, approvedBy: "System", approvedAt: now,
    });
  }

  for (const r of SEED_RECRUITS) batch.set(db.collection("recruits").doc(r.id), r);
  for (const c of SEED_CALLS) batch.set(db.collection("calls").doc(c.id), c);
  for (const n of SEED_NOTES) batch.set(db.collection("notes").doc(n.id), n);
  for (const a of SEED_ACTIVITY) batch.set(db.collection("activity").doc(a.id), a);

  await batch.commit();
  console.log(`Seeded ${OWNERS.length} owners, ${SEED_RECRUITS.length} recruits, ${SEED_CALLS.length} calls, ${SEED_NOTES.length} notes, ${SEED_ACTIVITY.length} activity.`);
  process.exit(0);
}
run().catch((e) => { console.error(e); process.exit(1); });
