// Demo-mode auth helper. Shares the same localStorage bucket the data
// store uses for the `users` collection so admin approvals reflect in
// login state. Passwords are demo-only (any approved seed user: "mester").
import { SEED_USERS } from "./seedUsers";

const LS_KEY = "mester_recruit_v2";
const DEMO_PW = "mester";

function readUsers() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw).users || SEED_USERS;
  } catch {}
  return SEED_USERS;
}
function writeUsers(users) {
  let data = {};
  try { data = JSON.parse(localStorage.getItem(LS_KEY) || "{}"); } catch {}
  data.users = users;
  localStorage.setItem(LS_KEY, JSON.stringify(data));
}

export function demoLogin(email, password) {
  const users = readUsers();
  const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase());
  if (!u) return { error: "No account found for that email." };
  if (password !== DEMO_PW) return { error: "Invalid email or password." };
  return { uid: u.uid, email: u.email, name: u.name };
}

export function demoSignup({ email, password, name }) {
  const users = readUsers();
  if (users.some((x) => x.email.toLowerCase() === email.toLowerCase()))
    return { error: "An account with that email already exists." };
  if (!password || password.length < 4) return { error: "Choose a password (4+ characters)." };
  const u = {
    uid: "u_" + Math.random().toString(36).slice(2, 9),
    name, email, role: "pending", status: "pending",
    createdAt: new Date().toISOString(), approvedBy: null, approvedAt: null,
  };
  writeUsers([u, ...users]);
  return { uid: u.uid, email: u.email, name: u.name };
}

export function demoGetProfile(uid) {
  return readUsers().find((x) => x.uid === uid) || { role: "pending", status: "pending" };
}
