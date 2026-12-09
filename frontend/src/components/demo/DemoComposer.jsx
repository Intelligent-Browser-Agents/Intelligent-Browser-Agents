import { useId, useRef, useState } from "react";
import { scenarios } from "./scenarios";

export default function DemoComposer({ selected, onSelect, onRun, onReset, running, started, finished, awaitingApproval }) {
  const [open, setOpen] = useState(false);
  const optionsId = useId();
  const trigger = useRef(null);
  const runButton = useRef(null);
  const runLabel = awaitingApproval ? "Approve" : finished ? "Run again" : running ? "Running…" : "Run";

  function selectTask(scenario) {
    onSelect(scenario);
    setOpen(false);
    trigger.current.focus();
  }

  return (
    <form className="demo-composer" onSubmit={(event) => {
      event.preventDefault();
      setOpen(false);
      if (!running) onRun();
    }}>
      <div className="demo-task-picker" onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }} onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.preventDefault();
          setOpen(false);
          trigger.current.focus();
        }
      }}>
        <button type="button" className="ui-field demo-task-input" ref={trigger} aria-expanded={open}
          aria-controls={optionsId} aria-label={`Choose an example task. Selected: ${selected.prompt}`}
          onClick={() => setOpen((visible) => !visible)}>
          <span>{selected.prompt}</span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="m4 10 4-4 4 4" />
          </svg>
        </button>
        <ul className="demo-task-options" id={optionsId} aria-label="Example tasks" hidden={!open}>
          {scenarios.map((scenario) => (
            <li key={scenario.id}>
              <button type="button" aria-current={scenario === selected ? "true" : undefined} onClick={() => selectTask(scenario)}>
                {scenario.prompt}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <button type="submit" className="ui-button ui-primary" ref={runButton} aria-disabled={running}
        aria-label={awaitingApproval ? "Approve and submit sample application" : undefined}>
        {runLabel}
      </button>
      <button type="button" className="ui-button" disabled={!started}
        onClick={() => { onReset(); runButton.current.focus(); }}>Reset</button>
    </form>
  );
}
