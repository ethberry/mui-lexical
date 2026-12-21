import type { JSX } from "react";
import { ReactNode, useId } from "react";
import { Backdrop, css, Modal as MuiModal } from "@mui/material";

// The editor's insert dialogs (table, image, video). A MUI Modal: it sits at the theme's modal z-index above any MUI
// Dialog the editor is in (a later modal stacks on top), and the focus trap belongs to the topmost modal, so the
// fields of this one take the focus and the keys. Escape closes it; a click outside closes it with closeOnClickOutside.
export const Modal = ({
  onClose,
  children,
  title,
  closeOnClickOutside = false,
}: {
  children: ReactNode;
  closeOnClickOutside?: boolean;
  onClose: () => void;
  title: string;
}): JSX.Element => {
  const titleId = useId();

  const handleClose = (_event: object, reason: "backdropClick" | "escapeKeyDown") => {
    if (reason === "escapeKeyDown" || closeOnClickOutside) {
      onClose();
    }
  };

  return (
    <MuiModal open onClose={handleClose} className="Modal__overlay" slots={{ backdrop: Backdrop }}>
      <div className="Modal__modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
        <h2 className="Modal__title" id={titleId}>
          {title}
        </h2>
        <button className="Modal__closeButton" aria-label="Close modal" type="button" onClick={onClose}>
          X
        </button>
        <div className="Modal__content">{children}</div>
      </div>
    </MuiModal>
  );
};

export const lexicalModalStyles = css`
  .Modal__overlay {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
  }

  .Modal__modal {
    padding: 20px;
    min-height: 100px;
    min-width: 300px;
    display: flex;
    flex-grow: 0;
    background-color: #fff;
    flex-direction: column;
    position: relative;
    box-shadow: 0 0 20px 0 #444;
    border-radius: 10px;
  }

  .Modal__title {
    color: #444;
    margin: 0;
    padding-bottom: 10px;
    border-bottom: 1px solid #ccc;
  }

  .Modal__closeButton {
    border: 0;
    position: absolute;
    right: 20px;
    border-radius: 20px;
    justify-content: center;
    align-items: center;
    display: flex;
    width: 30px;
    height: 30px;
    text-align: center;
    cursor: pointer;
    background-color: #eee;
  }

  .Modal__closeButton:hover {
    background-color: #ddd;
  }

  .Modal__content {
    padding-top: 20px;
  }
`;
