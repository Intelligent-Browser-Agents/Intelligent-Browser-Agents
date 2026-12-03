import { useRef } from "react";

const labels = {
  idle: "Ready for a task",
  starting: "Connecting to the browser",
  running: "Agent in control",
  waiting: "Waiting for your input",
  stopping: "Stopping the run",
  other: "A task is running in another conversation",
};

export default function LiveBrowserPanel({ phase, frame, notice, interactive, imgRef, onStop, handlers, canStop }) {
  const keyboardHint = useRef(null);
  const status = notice || (phase === "running" && !frame ? "Waiting for the browser feed" : labels[phase]);

  return (
    <section className="workspace-panel workspace-browser" aria-labelledby="browser-title">
      <header className="workspace-panel-header">
        <div>
          <h2 id="browser-title">Live browser</h2>
          <p role="status">{status}</p>
        </div>
        {canStop && <button type="button" className="ui-button browser-stop" onClick={onStop}>Stop</button>}
      </header>
      <div className="workspace-browser-body">
        <div className="browser-window">
          {frame ? (
            <div className={interactive ? "workspace-frame browser-interactive" : "workspace-frame"}
              aria-label={interactive ? "Remote browser. Press Escape to leave browser controls." : undefined}
              tabIndex={interactive ? 0 : undefined}
              onClick={interactive ? handlers.click : undefined}
              onKeyDown={interactive ? (event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  keyboardHint.current?.focus();
                  return;
                }
                handlers.keyDown(event);
              } : undefined}
              onKeyUp={interactive ? handlers.keyUp : undefined}
              onWheel={interactive ? handlers.scroll : undefined}>
              <img ref={imgRef} src={frame} alt="Live view of the agent’s browser" draggable={false} />
            </div>
          ) : (
            <div className="browser-placeholder">
              <svg width="42" height="42" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <rect x="5" y="9" width="38" height="30" rx="4" /><path d="M5 17h38M11 13h2m3 0h2m3 0h2" />
              </svg>
              <p>{phase === "idle" ? "The browser stream will appear here." : "No browser feed available."}</p>
            </div>
          )}
        </div>
        {interactive && <p className="browser-key-hint" ref={keyboardHint} tabIndex={-1}>Browser control is available. Press Esc to return to the workspace.</p>}
      </div>
    </section>
  );
}
