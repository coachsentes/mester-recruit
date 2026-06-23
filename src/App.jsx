import React from "react";
import { useAuth } from "./context/AuthContext";
import { useApp } from "./context/AppContext";
import { LogoMark, LogoFull } from "./components/Brand";
import { Icon, initials } from "./components/ui";
import { CallSheet, AddRecruitSheet, NoteSheet, FollowUpSheet, RideAlongSheet, EditRecruitSheet } from "./components/Sheets";

import Login from "./pages/Login";
import AccessGate from "./pages/AccessGate";
import CommandCenter from "./pages/CommandCenter";
import Dashboard from "./pages/Dashboard";
import SearchScreen from "./pages/SearchScreen";
import Pipeline from "./pages/Pipeline";
import Reports from "./pages/Reports";
import RecruitProfile from "./pages/RecruitProfile";
import UserManagement from "./pages/UserManagement";

const ADMIN_NAV = [
  { key: "command", label: "Command", icon: "command" },
  { key: "search", label: "Search", icon: "search" },
  { key: "pipeline", label: "Pipeline", icon: "pipe" },
  { key: "reports", label: "Reports", icon: "chart" },
  { key: "team", label: "Team", icon: "users" },
];
const NAV = {
  owner: ADMIN_NAV,
  admin: ADMIN_NAV,
  recruiter: [
    { key: "command", label: "Command", icon: "command" },
    { key: "dashboard", label: "Dashboard", icon: "home" },
    { key: "search", label: "Search", icon: "search" },
    { key: "pipeline", label: "Pipeline", icon: "pipe" },
  ],
  viewer: [
    { key: "dashboard", label: "Dashboard", icon: "home" },
    { key: "search", label: "Search", icon: "search" },
    { key: "pipeline", label: "Pipeline", icon: "pipe" },
  ],
};

export default function App() {
  const { user, ready, logout, isAdmin, access } = useAuth();
  const { tab, setTab, openRecruitId, sheet, setSheet, toast } = useApp();

  if (!ready) return <Splash />;
  if (!user) return <Login />;

  // Authenticated but not approved → clean gate, never a permission error.
  if (!access) {
    const status = user.status === "approved" ? "pending" : (user.status || "pending");
    return <AccessGate status={status} />;
  }

  const role = user.role;
  const tabs = NAV[role] || NAV.viewer;
  const canAdd = role === "owner" || role === "admin" || role === "recruiter";
  // Make sure the active tab is valid for this role.
  const activeTab = tabs.some((t) => t.key === tab) ? tab : tabs[0].key;

  const firstName = user.name?.split(" ")[0] || "there";
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  if (openRecruitId) {
    return (
      <div className="app">
        <RecruitProfile recruitId={openRecruitId} />
        <SheetHost sheet={sheet} setSheet={setSheet} />
        {toast && <Toast msg={toast} />}
      </div>
    );
  }

  return (
    <div className="app">
      <div className="topbar">
        <LogoMark size={30} />
        <div className="greet">
          <div className="hi">{greet}</div>
          <div className="name">{firstName}</div>
        </div>
        <button className="avatar" onClick={logout} title="Sign out">{initials(user.name)}</button>
      </div>

      <div className="screen" style={{ paddingTop: 4 }}>
        {activeTab !== "search" && (
          <button className="searchbar" onClick={() => setTab("search")} style={{ width: "100%", textAlign: "left" }}>
            <Icon.search s={19} />
            <span style={{ flex: 1, color: "var(--ink-4)", fontSize: 15 }}>Search recruits, calls, notes…</span>
          </button>
        )}

        {activeTab === "command" && <CommandCenter />}
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "search" && <SearchScreen />}
        {activeTab === "pipeline" && <Pipeline />}
        {activeTab === "reports" && isAdmin && <Reports />}
        {activeTab === "team" && isAdmin && <UserManagement />}
      </div>

      {canAdd && (
        <button className="fab" onClick={() => setSheet({ type: "add" })} aria-label="Add recruit">
          <Icon.plus s={26} />
        </button>
      )}

      <nav className="nav">
        {tabs.map((t) => {
          const Ic = Icon[t.icon];
          return (
            <button key={t.key} className={activeTab === t.key ? "active" : ""} onClick={() => setTab(t.key)}>
              <Ic s={22} />
              <span>{t.label}</span>
              <span className="ind" />
            </button>
          );
        })}
      </nav>

      <SheetHost sheet={sheet} setSheet={setSheet} />
      {toast && <Toast msg={toast} />}
    </div>
  );
}

function SheetHost({ sheet, setSheet }) {
  if (!sheet) return null;
  const close = () => setSheet(null);
  if (sheet.type === "call") return <CallSheet recruit={sheet.recruit} onClose={close} />;
  if (sheet.type === "add") return <AddRecruitSheet onClose={close} />;
  if (sheet.type === "note") return <NoteSheet recruit={sheet.recruit} onClose={close} />;
  if (sheet.type === "followup") return <FollowUpSheet recruit={sheet.recruit} onClose={close} />;
  if (sheet.type === "ridealong") return <RideAlongSheet recruit={sheet.recruit} onClose={close} />;
  if (sheet.type === "edit") return <EditRecruitSheet recruit={sheet.recruit} onClose={close} />;
  return null;
}

function Toast({ msg }) {
  return <div className="toast"><Icon.check s={16} /> {msg}</div>;
}

function Splash() {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "linear-gradient(160deg, #2b4a73, #15294a)" }}>
      <div style={{ animation: "pop .5s" }}><LogoFull height={64} light /></div>
    </div>
  );
}
