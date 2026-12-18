import { IToolbarControls } from "../types/index.js";

export const toolbarDefaultControls: IToolbarControls = {
  history: ["undo", "redo"],
  blockFormat: ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6", "bullet", "number", "check", "quote", "code"],
  textFormat: [
    "bold",
    "italic",
    "underline",
    "strikethrough",
    "link",
    "code",
    "leftAlign",
    "centerAlign",
    "rightAlign",
  ],
  clear: ["editor"],
};
