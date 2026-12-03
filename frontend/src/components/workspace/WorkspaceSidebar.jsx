import { useState } from "react";
import Brand from "../Brand";

export default function WorkspaceSidebar({ conversations, activeChatId, onNewTask, onSelect, onSettings }) {
  const [expanded, setExpanded] = useState(() => !window.matchMedia("(max-width: 820px)").matches);

  return (
    <aside className="workspace-sidebar">
      <div className="workspace-navigation-top">
        {expanded && <Brand />}
        <button type="button" className="ui-button ui-icon" aria-label={expanded ? "Collapse navigation" : "Expand navigation"}
          aria-expanded={expanded} aria-controls="workspace-navigation" onClick={() => setExpanded(!expanded)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="2" /><path d="M9 5v14" />
          </svg>
        </button>
      </div>
      <nav id="workspace-navigation" aria-label="Workspace navigation" hidden={!expanded}>
        <button type="button" className="ui-button workspace-new-task" onClick={onNewTask}>
          <span aria-hidden="true">+</span> New task
        </button>
        <h2>Task history</h2>
        {conversations.length === 0 && <p className="workspace-empty-history">No tasks yet</p>}
        <ul>
          {conversations.map(({ id, title }) => (
            <li key={id}><button type="button" aria-current={id === activeChatId ? "true" : undefined}
              onClick={() => onSelect(id)}>{title}</button></li>
          ))}
        </ul>
        <button type="button" className="ui-button workspace-settings-button" onClick={onSettings}>Settings</button>
      </nav>
    </aside>
  );
}
