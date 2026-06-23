import React, { createContext, useContext, useState, useCallback } from "react";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }) {
  const [tab, setTab] = useState("command");
  const [openRecruitId, setOpenRecruitId] = useState(null);
  const [sheet, setSheet] = useState(null); // {type, recruit}
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  return (
    <AppCtx.Provider value={{
      tab, setTab,
      openRecruitId, setOpenRecruitId,
      sheet, setSheet,
      toast, showToast,
    }}>
      {children}
    </AppCtx.Provider>
  );
}
