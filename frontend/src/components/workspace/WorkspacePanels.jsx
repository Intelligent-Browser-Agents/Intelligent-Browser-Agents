import { useRef, useState } from "react";

export default function WorkspacePanels({ conversation, browser }) {
  const [width, setWidth] = useState(40);
  const panels = useRef(null);
  const resize = (value) => setWidth(Math.round(Math.max(30, Math.min(65, value))));

  function handleMove(event) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const bounds = panels.current.getBoundingClientRect();
    resize((event.clientX - bounds.left) / bounds.width * 100);
  }

  function handleKey(event) {
    const adjustments = { ArrowLeft: width - 3, ArrowRight: width + 3, Home: 30, End: 65 };
    if (!Object.hasOwn(adjustments, event.key)) return;
    event.preventDefault();
    resize(adjustments[event.key]);
  }

  return (
    <div className="workspace-panels" ref={panels} style={{ "--conversation-width": `${width}%` }}>
      {conversation}
      <div className="workspace-divider" role="separator" tabIndex={0}
        aria-label="Conversation width" aria-controls="workspace-conversation"
        aria-orientation="vertical" aria-valuemin={30} aria-valuemax={65} aria-valuenow={width}
        onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
        onPointerMove={handleMove} onKeyDown={handleKey} />
      {browser}
    </div>
  );
}
