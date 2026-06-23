import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { subscribe, updateUser } from "../lib/store";
import {
  ROLE_LABEL, STATUS_LABEL, isOwner,
  assignableRoles, approvableRoles, canDisable, canChangeRole,
} from "../lib/permissions";
import { Avatar, Icon, relTime } from "../components/ui";

const STATUS_STYLE = {
  pending: { bg: "var(--amber-100)", c: "var(--amber)" },
  approved: { bg: "var(--green-100)", c: "var(--green)" },
  rejected: { bg: "var(--red-100)", c: "var(--red)" },
  disabled: { bg: "var(--line-soft)", c: "var(--ink-3)" },
};
const ROLE_STYLE = {
  owner: { bg: "var(--navy-800)", c: "#fff" },
  admin: { bg: "var(--violet-100)", c: "var(--violet)" },
  recruiter: { bg: "var(--blue-100)", c: "var(--blue)" },
  viewer: { bg: "var(--line-soft)", c: "var(--ink-3)" },
  pending: { bg: "var(--amber-100)", c: "var(--amber)" },
};

export default function UserManagement() {
  const { user } = useAuth();
  const { showToast } = useApp();
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("pending");

  useEffect(() => subscribe("users", setUsers), []);

  const counts = { pending: users.filter((u) => u.status === "pending").length };
  const shown = users.filter((u) =>
    filter === "all" ? true : filter === "pending" ? u.status === "pending" : u.status === filter
  );

  async function setRole(u, role) {
    await updateUser(u.uid, { role }, user?.name);
    showToast(`${u.name} set to ${ROLE_LABEL[role]}`);
  }
  async function approve(u, role) {
    await updateUser(u.uid, { status: "approved", role, _approve: true }, user?.name);
    showToast(`${u.name} approved as ${ROLE_LABEL[role]}`);
  }
  async function reject(u) {
    await updateUser(u.uid, { status: "rejected", role: "pending" }, user?.name);
    showToast(`${u.name} rejected`);
  }
  async function disable(u) {
    await updateUser(u.uid, { status: "disabled" }, user?.name);
    showToast(`${u.name} disabled`);
  }
  async function reinstate(u) {
    await updateUser(u.uid, { status: "approved", role: "recruiter", _approve: true }, user?.name);
    showToast(`${u.name} reinstated as Recruiter`);
  }

  return (
    <div>
      <div className="eyebrow" style={{ marginBottom: 4 }}>Access control</div>
      <h1 style={{ fontFamily: "var(--font-display)", fontSize: 26, fontWeight: 800, letterSpacing: "-.03em", margin: "0 0 6px" }}>
        Team &amp; access
      </h1>
      <p style={{ fontSize: 13.5, color: "var(--ink-3)", margin: "0 0 18px" }}>
        Approve who gets in and what they can do. Owners are protected — they can't be disabled or have their role changed from inside the app.
      </p>

      <div className="seg">
        {[["pending", `Pending${counts.pending ? ` · ${counts.pending}` : ""}`], ["approved", "Approved"], ["all", "All"]].map(([k, l]) => (
          <button key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="card empty">
          <div className="ic"><Icon.users s={24} /></div>
          <h4>{filter === "pending" ? "No one waiting" : "No users here"}</h4>
          <p>{filter === "pending" ? "New sign-ups will appear here for approval." : "Try another filter."}</p>
        </div>
      )}

      {shown.map((u) => {
        const st = STATUS_STYLE[u.status] || STATUS_STYLE.pending;
        const rs = ROLE_STYLE[u.role] || ROLE_STYLE.viewer;
        const isSelf = u.uid === user?.uid;
        const owner = isOwner(u);
        const grantable = assignableRoles(user, u);     // roles I may assign to THIS target
        const approvable = approvableRoles(user);        // roles I may approve INTO
        const mayDisable = canDisable(user, u);
        const mayRole = canChangeRole(user, u);

        return (
          <div key={u.uid} className="card" style={{ padding: 16, marginBottom: 12 }}>
            <div style={{ display: "flex", gap: 13, alignItems: "center" }}>
              <Avatar name={u.name} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", gap: 7 }}>
                  {u.name}{isSelf && <span style={{ color: "var(--ink-4)", fontWeight: 600 }}>· you</span>}
                </div>
                <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, alignItems: "flex-end" }}>
                <span className="pill" style={{ background: rs.bg, color: rs.c }}>
                  {owner && <Icon.star s={11} />}{ROLE_LABEL[u.role]}
                </span>
                <span className="pill" style={{ background: st.bg, color: st.c }}>{STATUS_LABEL[u.status]}</span>
              </div>
            </div>

            {/* Owner: protected, no controls */}
            {owner && (
              <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-2)", display: "flex", alignItems: "center", gap: 8, background: "var(--navy-50)", padding: "10px 12px", borderRadius: 10 }}>
                <span style={{ color: "var(--navy-700)" }}><Icon.star s={15} /></span>
                Protected owner — cannot be changed or disabled in the app.
              </div>
            )}

            {/* Pending → approve into an allowed role */}
            {!owner && u.status === "pending" && approvable.length > 0 && (
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-3)", marginBottom: 8 }}>Approve as</div>
                <div className="qrow" style={{ flexWrap: "wrap" }}>
                  {approvable.includes("admin") && (
                    <button className="qbtn" onClick={() => approve(u, "admin")}><Icon.star s={17} /> Admin</button>
                  )}
                  <button className="qbtn primary" onClick={() => approve(u, "recruiter")}><Icon.check s={17} /> Recruiter</button>
                  <button className="qbtn" onClick={() => approve(u, "viewer")}><Icon.users s={17} /> Viewer</button>
                  <button className="qbtn" style={{ color: "var(--red)" }} onClick={() => reject(u)}><Icon.x s={17} /> Reject</button>
                </div>
              </div>
            )}

            {/* Approved → change role (within grantable) and/or disable */}
            {!owner && u.status === "approved" && (mayRole || mayDisable) && (
              <div style={{ marginTop: 14 }}>
                {mayRole && grantable.length > 0 && (
                  <>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "var(--ink-3)", marginBottom: 8 }}>Role</div>
                    <div className="chip-row" style={{ marginBottom: mayDisable ? 12 : 0 }}>
                      {grantable.map((r) => (
                        <button key={r} className={`chip ${u.role === r ? "on" : ""}`} onClick={() => setRole(u, r)}>{ROLE_LABEL[r]}</button>
                      ))}
                    </div>
                  </>
                )}
                {mayDisable && (
                  <button className="chip" style={{ color: "var(--red)" }} onClick={() => disable(u)}>Disable account</button>
                )}
              </div>
            )}

            {/* Disabled / rejected → reinstate */}
            {!owner && (u.status === "disabled" || u.status === "rejected") && (mayRole || canDisable(user, { ...u, status: "approved" })) && (
              <div style={{ marginTop: 14 }}>
                <button className="qbtn primary" style={{ maxWidth: 220 }} onClick={() => reinstate(u)}>
                  <Icon.check s={17} /> Reinstate as Recruiter
                </button>
              </div>
            )}

            {/* Approved user this actor can't touch (e.g. admin viewing another admin) */}
            {!owner && u.status === "approved" && !mayRole && !mayDisable && !isSelf && (
              <div style={{ marginTop: 12, fontSize: 12.5, color: "var(--ink-4)" }}>
                Only an owner can change this {ROLE_LABEL[u.role].toLowerCase()}.
              </div>
            )}

            <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 12 }}>
              Joined {u.createdAt ? relTime(typeof u.createdAt === "string" ? u.createdAt : new Date().toISOString()) : "—"}
              {u.approvedBy ? ` · approved by ${String(u.approvedBy).split(" ")[0]}` : ""}
            </div>
          </div>
        );
      })}
    </div>
  );
}
