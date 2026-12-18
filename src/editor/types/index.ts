import { ReactElement } from "react";

import { blockTypeToBlockName } from "../context/index.js";

export type TToolbarHistoryControl = "undo" | "redo";
export type TToolbarTextFormatControl =
  "bold" | "italic" | "underline" | "strikethrough" | "code" | "link" | "leftAlign" | "centerAlign" | "rightAlign";
export type TToolbarClearControl = "formatting" | "editor";
export type TToolbarBlockFormatControl = keyof typeof blockTypeToBlockName;
export type TToolbarControl = TToolbarHistoryControl | TToolbarTextFormatControl | TToolbarClearControl | "blockFormat";

// the core toolbar; a plugin brings its own buttons (tables, media, extras) and the code language list (code)
export interface IToolbarControls {
  history?: TToolbarHistoryControl[];
  textFormat?: TToolbarTextFormatControl[];
  blockFormat?: TToolbarBlockFormatControl[];
  clear?: TToolbarClearControl[];
}

export type IControlsMap = Record<TToolbarControl, ReactElement>;
