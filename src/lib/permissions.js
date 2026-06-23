// Role + status model for Mester Recruit access control.
// Roles, highest to lowest: owner > admin > recruiter > viewer > pending.

export const ROLES = ["owner", "admin", "recruiter", "viewer", "pending"];
export const STATUSES = ["pending", "approved", "rejected", "disabled"];
export const ROLE_RANK = { owner: 4, admin: 3, recruiter: 2, viewer: 1, pending: 0 };

// Capability matrix. Mirrored (where it matters) in firestore.rules.
export const CAN = {
  owner: {
    viewRecruits: true, addRecruits: true, editRecruits: true, deleteRecruits: true,
    logCalls: true, addNotes: true, changeStage: true,
    viewDashboard: true, exportReports: true, manageUsers: true, manageOwners: true,
  },
  admin: {
    viewRecruits: true, addRecruits: true, editRecruits: true, deleteRecruits: true,
    logCalls: true, addNotes: true, changeStage: true,
    viewDashboard: true, exportReports: true, manageUsers: true, manageOwners: false,
  },
  recruiter: {
    viewRecruits: true, addRecruits: true, editRecruits: true, deleteRecruits: false,
    logCalls: true, addNotes: true, changeStage: true,
    viewDashboard: true, exportReports: false, manageUsers: false, manageOwners: false,
  },
  viewer: {
    viewRecruits: true, addRecruits: false, editRecruits: false, deleteRecruits: false,
    logCalls: false, addNotes: false, changeStage: false,
    viewDashboard: true, exportReports: false, manageUsers: false, manageOwners: false,
  },
  pending: {
    viewRecruits: false, addRecruits: false, editRecruits: false, deleteRecruits: false,
    logCalls: false, addNotes: false, changeStage: false,
    viewDashboard: false, exportReports: false, manageUsers: false, manageOwners: false,
  },
};

export function can(user, action) {
  if (!user) return false;
  if (user.status && user.status !== "approved") return false;
  return !!CAN[user.role || "pending"]?.[action];
}

export function hasAccess(user) {
  return !!user && user.status === "approved" &&
    ["owner", "admin", "recruiter", "viewer"].includes(user.role);
}

export function isOwner(u) { return u?.role === "owner"; }

// ---- Owner protection & action authority ----
// Owners are permanently protected: nobody can disable them or change their
// role from inside the app. Admins can manage recruiter/viewer/pending only;
// only owners can manage admins. Nobody can promote anyone TO owner in-app.

// Can `actor` change `target`'s ROLE?
export function canChangeRole(actor, target) {
  if (!can(actor, "manageUsers")) return false;
  if (isOwner(target)) return false;                 // owners untouchable
  if (target.uid === actor.uid) return false;        // no self role-change
  if (target.role === "admin") return actor.role === "owner"; // only owners touch admins
  return true;                                        // recruiter / viewer / pending
}

// Can `actor` disable `target`'s ACCOUNT?
export function canDisable(actor, target) {
  if (!can(actor, "manageUsers")) return false;
  if (isOwner(target)) return false;                 // owners can't be disabled
  if (target.uid === actor.uid) return false;        // no self-disable
  if (target.role === "admin") return actor.role === "owner";
  return target.status === "approved";
}

// Roles `actor` may ASSIGN to an approved target (excludes owner always).
export function assignableRoles(actor, target) {
  if (isOwner(target)) return [];
  if (actor?.role === "owner") return ["admin", "recruiter", "viewer"];
  if (actor?.role === "admin") return ["recruiter", "viewer"];
  return [];
}

// Roles `actor` may APPROVE a pending user INTO.
export function approvableRoles(actor) {
  if (actor?.role === "owner") return ["admin", "recruiter", "viewer"];
  if (actor?.role === "admin") return ["recruiter", "viewer"];
  return [];
}

export const ROLE_LABEL = {
  owner: "Owner", admin: "Admin", recruiter: "Recruiter", viewer: "Viewer", pending: "Pending",
};
export const STATUS_LABEL = {
  pending: "Pending", approved: "Approved", rejected: "Rejected", disabled: "Disabled",
};
