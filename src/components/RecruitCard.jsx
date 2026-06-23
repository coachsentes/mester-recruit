import React from "react";
import { Avatar, ScoreRing, StagePill, FollowPill, Icon, fmtPhone } from "./ui";

export default function RecruitCard({ recruit, onOpen, onCall, compact }) {
  return (
    <div className="card tap rcard" onClick={() => onOpen?.(recruit)}>
      <Avatar name={recruit.name} />
      <div className="body">
        <div className="nm">{recruit.name}</div>
        <div className="sub">
          <span>{recruit.market}</span>
          <span className="dot" />
          <span>{fmtPhone(recruit.phone)}</span>
        </div>
        <div className="sub" style={{ marginTop: 7 }}>
          <StagePill stage={recruit.stage} />
          <FollowPill iso={recruit.nextFollowUp} />
        </div>
      </div>
      {!compact && <ScoreRing value={recruit.recruitScore} />}
    </div>
  );
}
