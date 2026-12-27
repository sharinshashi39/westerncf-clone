"use client";
import { useEffect } from "react";
import AdminIcon from "../AdminIcon";

export default function Modal({ open, title, message, children, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel, danger = false, hideConfirm = false }) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onCancel();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>{title}</h3>
        <p>{message}</p>
        {children ? <div className="modal-body">{children}</div> : null}
        <div className="modal-actions">
          <button className="btn btn-secondary" onClick={onCancel}>{cancelLabel}</button>
          {!hideConfirm && <button className={`btn ${danger ? "btn-primary" : "btn-primary"}`} onClick={onConfirm}>{confirmLabel}</button>}
        </div>
      </div>
    </div>
  );
}
