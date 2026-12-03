import { useEffect, useRef, useState } from "react";
import { groupAgentLogs } from "./logPresentation";

export default function TechnicalLogs({ session }) {
  const [open, setOpen] = useState(false);
  const stream = useRef(null);

  useEffect(() => {
    if (open && stream.current) stream.current.scrollTop = stream.current.scrollHeight;
  }, [open, session?.id, session?.logs.length]);

  return (
    <details className="technical-logs" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>Technical logs</summary>
      {open && (
        <div className="log-stream" ref={stream} tabIndex={0} aria-label="Agent logs">
          {session?.logs.length ? groupAgentLogs(session.logs).map((group) => (
            <div className="log-group" key={group.startLineIndex}>
              {group.icon && <img src={group.icon} alt={group.alt} width="18" height="18" />}
              <ul>{group.items.map((item, index) => <li key={index}>{item}</li>)}</ul>
            </div>
          )) : <p>{session?.status === "running" ? "Waiting for logs…" : "No logs to show."}</p>}
        </div>
      )}
    </details>
  );
}
