import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { BrandMark } from "../Brand";

const suggestions = [
  "Find a wireless mouse under $30 and compare two options.",
  "Summarize the opening hours and admission prices for a local museum.",
  "Find the baggage allowance for a domestic flight.",
];

function TaskProgress({ events, status }) {
  if (!events.length) return null;
  const active = status === "running";
  return (
    <ol className="task-progress" aria-label="Run progress">
      {events.map((event, index) => {
        const last = index === events.length - 1;
        const current = active && last;
        const interrupted = status === "interrupted" && last;
        return (
          <li key={index} aria-current={current ? "step" : undefined} className={interrupted ? "task-interrupted" : undefined}>
            <span aria-hidden="true">{current ? "●" : interrupted ? "!" : "✓"}</span>{event}
          </li>
        );
      })}
      {active && <li className="task-pending"><span aria-hidden="true">○</span>Run ends</li>}
    </ol>
  );
}

export default function ConversationPanel({ firstname, messages, sessions, phase, input, onInput, onSend, onReturnToRun, inputRef }) {
  const scroll = useRef(null);
  const latest = sessions.at(-1);
  const empty = sessions.length === 0 && messages.length === 0;
  const waiting = phase === "waiting";
  const reply = phase === "running" || waiting;
  const blocked = phase === "starting" || phase === "stopping" || phase === "other";

  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [messages.length, sessions.length, latest?.chatMessages.length, latest?.progress.length]);

  return (
    <section id="workspace-conversation" className="workspace-panel conversation-panel" aria-labelledby="conversation-title">
      <header className="workspace-panel-header"><h2 id="conversation-title">Conversation</h2></header>
      <div className={empty ? "conversation-scroll is-empty" : "conversation-scroll"} ref={scroll}
        tabIndex={empty ? undefined : 0} aria-label="Task conversation">
        {empty ? (
          <div className="workspace-welcome">
            <BrandMark />
            <h3>{firstname ? `Hi, ${firstname}. What would you like to do?` : "What would you like to do?"}</h3>
            <p>Describe a task and follow along as the agent works in the browser.</p>
            <div className="task-suggestions" aria-label="Suggested tasks">
              {suggestions.map((suggestion) => (
                <button type="button" key={suggestion} className="ui-button" disabled={blocked}
                  onClick={() => { onInput(suggestion); inputRef.current?.focus(); }}>
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <div key={message.id} className={message.isUser ? "message user-message" : "message"}>
                {message.isUser ? message.text : <ReactMarkdown>{message.text}</ReactMarkdown>}
              </div>
            ))}
            {sessions.map((session) => (
              <div key={session.id} className="conversation-run">
                <div className="message user-message">{session.prompt}</div>
                <TaskProgress events={session.progress} status={session.status} />
                {session.chatMessages.map((message) => (
                  <div key={message.id} className={message.isUser ? "message user-message" : "message"}>
                    {message.isUser ? message.text : <ReactMarkdown>{message.text}</ReactMarkdown>}
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
      </div>
      <form className="workspace-composer" onSubmit={(event) => { event.preventDefault(); onSend(); }}>
        {phase === "other" && <button type="button" className="ui-button" onClick={onReturnToRun}>Return to the running task</button>}
        <label htmlFor="workspace-input">{reply ? "Reply to the agent" : "Give the agent a task"}</label>
        <div className="composer-row">
          <input className="ui-field" id="workspace-input" ref={inputRef} value={input}
            placeholder={reply ? "Type your reply…" : "What should the agent do?"}
            onChange={(event) => onInput(event.target.value)} readOnly={blocked} />
          <button className="ui-button ui-primary" disabled={blocked || !input.trim()}>
            {reply ? "Send reply" : "Run task"}
          </button>
        </div>
      </form>
    </section>
  );
}
