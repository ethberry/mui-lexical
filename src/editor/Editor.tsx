import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { CheckListPlugin } from "@lexical/react/LexicalCheckListPlugin";
import { ClearEditorPlugin } from "@lexical/react/LexicalClearEditorPlugin";
import { ClickableLinkPlugin } from "@lexical/react/LexicalClickableLinkPlugin";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { LexicalErrorBoundary } from "@lexical/react/LexicalErrorBoundary";
import { HistoryPlugin } from "@lexical/react/LexicalHistoryPlugin";
import { ListPlugin } from "@lexical/react/LexicalListPlugin";
import { RichTextPlugin } from "@lexical/react/LexicalRichTextPlugin";
import { TabIndentationPlugin } from "@lexical/react/LexicalTabIndentationPlugin";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { CAN_USE_DOM } from "@lexical/utils";
import { LexicalComposer } from "@lexical/react/LexicalComposer";
import { EditorState } from "lexical";
import { OnChangePlugin } from "@lexical/react/LexicalOnChangePlugin";

import { MuiLexicalGlobalStyles } from "../global-styles.js";
import {
  EditorPlugin,
  EditorPluginContext,
  SharedHistoryContext,
  ToolbarContext,
  useSharedHistoryContext,
} from "./context/index.js";
import { FloatingLinkEditorPlugin } from "./plugins/FloatingLinkEditorPlugin/index.js";
import { FloatingTextFormatToolbarPlugin } from "./plugins/FloatingTextFormatToolbarPlugin/index.js";
import { LinkPlugin } from "./plugins/LinkPlugin/index.js";
import { ShortcutsPlugin } from "./plugins/ShortcutsPlugin/index.js";
import { ToolbarPlugin } from "./plugins/ToolbarPlugin/index.js";
import { LexicalContentEditable as ContentEditable } from "./ui/ContentEditable.js";
import { MuiLexicalNodes } from "./nodes/index.js";
import { playgroundEditorTheme } from "./themes/playgroundEditorTheme.js";
import { IToolbarControls } from "./types/index.js";

type TEditorContentProps = Omit<IEditorProps, "initialEditorState" | "readOnly">;

const EditorContent = (props: TEditorContentProps) => {
  const {
    autoFocus,
    placeholder = "Enter some rich text...",
    hideToolbar = false,
    toolbarPlacement = "top",
    controls,
    onStateChange,
    onTextChange,
    onBlur,
    onFocus,
    "data-testid": testId,
    children,
  } = props;
  const { historyState } = useSharedHistoryContext();
  const isEditable = useLexicalEditable();
  const [floatingAnchorElem, setFloatingAnchorElem] = useState<HTMLDivElement | null>(null);
  const [isSmallWidthViewport, setIsSmallWidthViewport] = useState<boolean>(false);
  const [editor] = useLexicalComposerContext();
  const [activeEditor, setActiveEditor] = useState(editor);
  const [isLinkEditMode, setIsLinkEditMode] = useState<boolean>(false);
  const [insertSlot, setInsertSlot] = useState<HTMLDivElement | null>(null);
  const [codeSlot, setCodeSlot] = useState<HTMLDivElement | null>(null);
  const [plugins, setPlugins] = useState<EditorPlugin[]>([]);

  const registerPlugin = useCallback((plugin: EditorPlugin) => {
    setPlugins(registered => [...registered, plugin]);
    return () => setPlugins(registered => registered.filter(item => item !== plugin));
  }, []);

  const pluginContext = useMemo(
    () => ({ activeEditor, floatingAnchorElem, isSmallWidthViewport, insertSlot, codeSlot, plugins, registerPlugin }),
    [activeEditor, floatingAnchorElem, isSmallWidthViewport, insertSlot, codeSlot, plugins, registerPlugin],
  );

  const handleChange = (editorState: EditorState) => {
    editorState.read(() => {
      if (onStateChange) {
        onStateChange(editorState);
      }

      if (onTextChange) {
        const textContent = editorState.read(() => {
          const root = editorState._nodeMap.get("root");
          return root ? root.getTextContent() : "";
        });
        onTextChange(textContent);
      }
    });
  };

  const onRef = (_floatingAnchorElem: HTMLDivElement) => {
    if (_floatingAnchorElem !== null) {
      setFloatingAnchorElem(_floatingAnchorElem);
    }
  };

  useEffect(() => {
    const updateViewPortWidth = () => {
      const isNextSmallWidthViewport = CAN_USE_DOM && window.matchMedia("(max-width: 1025px)").matches;

      if (isNextSmallWidthViewport !== isSmallWidthViewport) {
        setIsSmallWidthViewport(isNextSmallWidthViewport);
      }
    };
    updateViewPortWidth();
    window.addEventListener("resize", updateViewPortWidth);

    return () => {
      window.removeEventListener("resize", updateViewPortWidth);
    };
  }, [isSmallWidthViewport]);

  return (
    <SharedHistoryContext>
      <ToolbarContext>
        <EditorPluginContext value={pluginContext}>
          <div className="editor-container">
            {!hideToolbar && toolbarPlacement === "top" && (
              <ToolbarPlugin
                editor={editor}
                activeEditor={activeEditor}
                controls={controls}
                setActiveEditor={setActiveEditor}
                setIsLinkEditMode={setIsLinkEditMode}
                onInsertSlot={setInsertSlot}
                onCodeSlot={setCodeSlot}
              />
            )}
            <ShortcutsPlugin editor={activeEditor} setIsLinkEditMode={setIsLinkEditMode} />
            <ClearEditorPlugin />
            <HistoryPlugin externalHistoryState={historyState} />
            <RichTextPlugin
              contentEditable={
                <div className="editor-scroller">
                  <div className="editor" ref={onRef}>
                    <ContentEditable
                      placeholder={placeholder}
                      autoFocus={autoFocus}
                      onBlur={onBlur}
                      onFocus={onFocus}
                      data-testid={testId}
                    />
                  </div>
                </div>
              }
              ErrorBoundary={LexicalErrorBoundary}
            />
            <ListPlugin />
            <CheckListPlugin />
            <LinkPlugin />
            <ClickableLinkPlugin disabled={isEditable} />
            <TabIndentationPlugin maxIndent={7} />
            <OnChangePlugin onChange={handleChange} />
            {floatingAnchorElem && (
              <FloatingLinkEditorPlugin
                anchorElem={floatingAnchorElem}
                isLinkEditMode={isLinkEditMode}
                setIsLinkEditMode={setIsLinkEditMode}
              />
            )}
            {floatingAnchorElem && !isSmallWidthViewport && (
              <FloatingTextFormatToolbarPlugin
                anchorElem={floatingAnchorElem}
                setIsLinkEditMode={setIsLinkEditMode}
                controls={controls?.textFormat}
              />
            )}
            {children}

            {!hideToolbar && toolbarPlacement === "bottom" && (
              <ToolbarPlugin
                editor={editor}
                activeEditor={activeEditor}
                controls={controls}
                setActiveEditor={setActiveEditor}
                setIsLinkEditMode={setIsLinkEditMode}
                onInsertSlot={setInsertSlot}
                onCodeSlot={setCodeSlot}
              />
            )}
          </div>
        </EditorPluginContext>
      </ToolbarContext>
    </SharedHistoryContext>
  );
};

export interface IEditorProps {
  initialEditorState?: string;
  placeholder?: string;
  readOnly?: boolean;
  autoFocus?: boolean;
  hideToolbar?: boolean;
  controls?: IToolbarControls;
  toolbarPlacement?: "top" | "bottom";
  onStateChange?: (state: EditorState) => void;
  onTextChange?: (text: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  // goes on the contenteditable, the element a test types into
  "data-testid"?: string;
  // the plugins: CodePlugin, TablesPlugin, MediaPlugin, ExtrasPlugin from their subpaths; none is the core editor
  children?: ReactNode;
}

export const Editor = (props: IEditorProps) => {
  const { initialEditorState, readOnly, ...restProps } = props;
  return (
    <LexicalComposer
      initialConfig={{
        // an empty string starts an empty editor: Lexical cannot parse it
        editorState: initialEditorState?.length ? initialEditorState : null,
        editable: !readOnly,
        namespace: "Playground",
        nodes: [...MuiLexicalNodes],
        onError: (error: Error) => {
          throw error;
        },
        theme: playgroundEditorTheme,
      }}
    >
      <MuiLexicalGlobalStyles />
      <EditorContent {...restProps} />
    </LexicalComposer>
  );
};
