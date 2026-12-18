import { createContext, useContext, useEffect } from "react";
import type { LexicalEditor } from "lexical";

// the plugins other parts of the editor offer only when they are mounted (the component picker's Table and Image)
export enum EditorPlugin {
  TABLES = "TABLES",
  MEDIA = "MEDIA",
}

export interface IEditorPluginContext {
  activeEditor: LexicalEditor;
  // the element floating menus are positioned in; null until the editor has rendered
  floatingAnchorElem: HTMLDivElement | null;
  isSmallWidthViewport: boolean;
  // where a plugin portals its insert buttons; null while the toolbar hides them (hidden toolbar, code block, caption)
  insertSlot: HTMLDivElement | null;
  // where a plugin portals controls for a code block; null outside a code block
  codeSlot: HTMLDivElement | null;
  plugins: EditorPlugin[];
  registerPlugin: (plugin: EditorPlugin) => () => void;
}

export const EditorPluginContext = createContext<IEditorPluginContext | undefined>(undefined);

export const useEditorPluginContext = (): IEditorPluginContext => {
  const context = useContext(EditorPluginContext);
  if (!context) {
    throw new Error("A mui-lexical plugin must be rendered as a child of Editor");
  }
  return context;
};

export const useRegisterEditorPlugin = (plugin: EditorPlugin): void => {
  const { registerPlugin } = useEditorPluginContext();
  useEffect(() => registerPlugin(plugin), [registerPlugin, plugin]);
};
