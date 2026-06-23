const now = Date.now(), day = 86400000;
const ago = (d) => new Date(now - d * day).toISOString();

// users collection: uid, name, email, role, status, createdAt, approvedBy, approvedAt
// Jason Mester and Scotti Sentes are permanent OWNERS — protected from being
// disabled or role-changed inside the app.
export const SEED_USERS = [
  { uid: "u_scotti", name: "Scotti Sentes", email: "coachsentes@gmail.com", role: "owner",
    status: "approved", createdAt: ago(40), approvedBy: "System", approvedAt: ago(40) },
  { uid: "u_jason", name: "Jason Mester", email: "jason@mesterroofing.com", role: "owner",
    status: "approved", createdAt: ago(40), approvedBy: "System", approvedAt: ago(40) },
  { uid: "u_dana", name: "Dana Reyes", email: "dana@mesterroofing.com", role: "admin",
    status: "approved", createdAt: ago(12), approvedBy: "Jason Mester", approvedAt: ago(12) },
  { uid: "u_mike", name: "Mike Sorrento", email: "mike.sorrento@gmail.com", role: "recruiter",
    status: "approved", createdAt: ago(9), approvedBy: "Scotti Sentes", approvedAt: ago(9) },
  { uid: "u_chris", name: "Chris Vogel", email: "chris.vogel@gmail.com", role: "viewer",
    status: "approved", createdAt: ago(6), approvedBy: "Scotti Sentes", approvedAt: ago(6) },
  { uid: "u_pending1", name: "Marcus Hill", email: "mhill.sales@gmail.com", role: "pending",
    status: "pending", createdAt: ago(1), approvedBy: null, approvedAt: null },
  { uid: "u_pending2", name: "Olivia Tran", email: "olivia.tran@gmail.com", role: "pending",
    status: "pending", createdAt: ago(0), approvedBy: null, approvedAt: null },
];
