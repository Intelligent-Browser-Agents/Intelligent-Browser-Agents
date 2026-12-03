import { useId, useLayoutEffect, useRef } from "react";

export default function WorkspaceDialog({ title, onClose, children, wide = false }) {
  const id = useId();
  const ref = useRef(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      trigger?.focus();
    };
  }, []);

  return (
    <dialog ref={ref} className={wide ? "modal-content user-credentials-modal" : "modal-content"} aria-labelledby={id}
      onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <button type="button" className="ui-button ui-icon modal-close" onClick={onClose} aria-label={`Close ${title}`}>×</button>
      <h2 className="modal-title" id={id}>{title}</h2>
      {children}
    </dialog>
  );
}
