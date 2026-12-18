/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { FC, Fragment, JSX, Dispatch, useCallback, useEffect, useState } from "react";
import { $isCodeNode } from "@lexical/code";
import { $isLinkNode, TOGGLE_LINK_COMMAND } from "@lexical/link";
import { $isListNode, ListNode } from "@lexical/list";
import { $isHeadingNode } from "@lexical/rich-text";
import { $isParentElementRTL } from "@lexical/selection";
import { $isTableNode, $isTableSelection } from "@lexical/table";
import { $findMatchingParent, $getNearestNodeOfType, $isEditorIsNestedEditor, mergeRegister } from "@lexical/utils";
import {
  $getSelection,
  $isElementNode,
  $isRangeSelection,
  $isRootOrShadowRoot,
  CAN_REDO_COMMAND,
  CAN_UNDO_COMMAND,
  COMMAND_PRIORITY_CRITICAL,
  LexicalEditor,
  SELECTION_CHANGE_COMMAND,
} from "lexical";

import { blockTypeToBlockName, useToolbarState } from "../../context/index.js";
import {
  BlockFormatDropDown,
  BoldButton,
  ClearFormattingButton,
  CodeButton,
  Divider,
  ItalicButton,
  LinkButton,
  RedoButton,
  StrikethroughButton,
  UnderlineButton,
  UndoButton,
  RightAlignButton,
  LeftAlignButton,
  CenterAlignButton,
  ClearEditorButton,
} from "../../ui/index.js";
import { getSelectedNode, sanitizeUrl } from "../../utils/index.js";
import { IControlsMap, IToolbarControls, TToolbarControl } from "../../types/index.js";
import { toolbarDefaultControls } from "../../constants/index.js";
import { clearEditor, clearFormatting } from "./utils.js";

interface IToolbarPluginProps {
  editor: LexicalEditor;
  activeEditor: LexicalEditor;
  setActiveEditor: Dispatch<LexicalEditor>;
  setIsLinkEditMode: Dispatch<boolean>;
  controls?: IToolbarControls;
  // the slots the plugins portal their buttons into (EditorPluginContext)
  onInsertSlot: (element: HTMLDivElement | null) => void;
  onCodeSlot: (element: HTMLDivElement | null) => void;
}

export const ToolbarPlugin: FC<IToolbarPluginProps> = ({
  editor,
  activeEditor,
  setActiveEditor,
  setIsLinkEditMode,
  controls = toolbarDefaultControls,
  onInsertSlot,
  onCodeSlot,
}): JSX.Element => {
  const [isEditable, setIsEditable] = useState(() => editor.isEditable());
  const { toolbarState, updateToolbarState } = useToolbarState();

  const $updateToolbar = useCallback(() => {
    activeEditor.read(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        if (activeEditor !== editor && $isEditorIsNestedEditor(activeEditor)) {
          const rootElement = activeEditor.getRootElement();
          updateToolbarState(
            "isImageCaption",
            !!rootElement?.parentElement?.classList.contains("image-caption-container"),
          );
        } else {
          updateToolbarState("isImageCaption", false);
        }

        const anchorNode = selection.anchor.getNode();
        let element =
          anchorNode.getKey() === "root"
            ? anchorNode
            : $findMatchingParent(anchorNode, e => {
                const parent = e.getParent();
                return parent !== null && $isRootOrShadowRoot(parent);
              });

        element ??= anchorNode.getTopLevelElementOrThrow();

        const elementKey = element.getKey();
        const elementDOM = activeEditor.getElementByKey(elementKey);

        updateToolbarState("isRTL", $isParentElementRTL(selection));

        // Update links
        const node = getSelectedNode(selection);
        const parent = node.getParent();
        const isLink = $isLinkNode(parent) || $isLinkNode(node);
        updateToolbarState("isLink", isLink);

        const tableNode = $findMatchingParent(node, $isTableNode);
        if ($isTableNode(tableNode)) {
          updateToolbarState("rootType", "table");
        } else {
          updateToolbarState("rootType", "root");
        }

        if (elementDOM !== null) {
          if ($isListNode(element)) {
            const parentList = $getNearestNodeOfType<ListNode>(anchorNode, ListNode);
            const type = parentList ? parentList.getListType() : element.getListType();

            updateToolbarState("blockType", type);
          } else {
            const type = $isHeadingNode(element) ? element.getTag() : element.getType();
            if (type in blockTypeToBlockName) {
              updateToolbarState("blockType", type as keyof typeof blockTypeToBlockName);
            }
            if ($isCodeNode(element)) {
              updateToolbarState("codeLanguage", element.getLanguage() ?? "");
              return;
            }
          }
        }
        let matchingParent;
        if ($isLinkNode(parent)) {
          // If node is a link, we need to fetch the parent paragraph node to set format
          matchingParent = $findMatchingParent(
            node,
            parentNode => $isElementNode(parentNode) && !parentNode.isInline(),
          );
        }

        // an empty format ("") of the parent means left
        const parentFormat = parent?.getFormatType() ?? "";
        // If matchingParent is a valid node, pass it's format type
        updateToolbarState(
          "elementFormat",
          $isElementNode(matchingParent)
            ? matchingParent.getFormatType()
            : $isElementNode(node)
              ? node.getFormatType()
              : parentFormat === ""
                ? "left"
                : parentFormat,
        );
      }
      if ($isRangeSelection(selection) || $isTableSelection(selection)) {
        const anchorNode = selection.anchor.getNode();
        // a selection on the root itself (keyboard focus of an empty editor) has no top-level element
        const element = $isRootOrShadowRoot(anchorNode) ? null : anchorNode.getTopLevelElementOrThrow();
        // Update text format
        updateToolbarState("isBold", selection.hasFormat("bold"));
        updateToolbarState("isItalic", selection.hasFormat("italic"));
        updateToolbarState("isUnderline", selection.hasFormat("underline"));
        updateToolbarState("isStrikethrough", selection.hasFormat("strikethrough"));
        updateToolbarState("isHighlight", selection.hasFormat("highlight"));
        updateToolbarState("isCode", selection.hasFormat("code"));
        if (element) {
          const align = element.getFormatType();
          updateToolbarState("isRightAlign", align === "right");
          updateToolbarState("isLeftAlign", align === "left");
          updateToolbarState("isCenterAlign", align === "center");
        }
      }
    });
  }, [activeEditor, editor, updateToolbarState]);

  useEffect(() => {
    return editor.registerCommand(
      SELECTION_CHANGE_COMMAND,
      (_payload, newEditor) => {
        setActiveEditor(newEditor);
        $updateToolbar();
        return false;
      },
      COMMAND_PRIORITY_CRITICAL,
    );
  }, [editor, $updateToolbar, setActiveEditor]);

  useEffect(() => {
    activeEditor.getEditorState().read(() => {
      $updateToolbar();
    });
  }, [activeEditor, $updateToolbar]);

  useEffect(() => {
    return mergeRegister(
      editor.registerEditableListener(editable => {
        setIsEditable(editable);
      }),
      activeEditor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => {
          $updateToolbar();
        });
      }),
      activeEditor.registerCommand<boolean>(
        CAN_UNDO_COMMAND,
        payload => {
          updateToolbarState("canUndo", payload);
          return false;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
      activeEditor.registerCommand<boolean>(
        CAN_REDO_COMMAND,
        payload => {
          updateToolbarState("canRedo", payload);
          return false;
        },
        COMMAND_PRIORITY_CRITICAL,
      ),
    );
  }, [$updateToolbar, activeEditor, editor, updateToolbarState]);

  const insertLink = useCallback(() => {
    if (!toolbarState.isLink) {
      setIsLinkEditMode(true);
      activeEditor.dispatchCommand(TOGGLE_LINK_COMMAND, sanitizeUrl("https://"));
    } else {
      setIsLinkEditMode(false);
      activeEditor.dispatchCommand(TOGGLE_LINK_COMMAND, null);
    }
  }, [activeEditor, setIsLinkEditMode, toolbarState.isLink]);

  const onClearFormatting = useCallback(() => {
    clearFormatting(activeEditor);
  }, [activeEditor]);

  const onClearEditor = useCallback(() => {
    clearEditor(activeEditor);
  }, [activeEditor]);

  const canViewerSeeInsertDropdown = !toolbarState.isImageCaption;
  const canViewerSeeInsertCodeButton = !toolbarState.isImageCaption;

  const controlsMap: IControlsMap = {
    undo: <UndoButton disabled={!toolbarState.canUndo || !isEditable} activeEditor={activeEditor} />,
    redo: <RedoButton disabled={!toolbarState.canRedo || !isEditable} activeEditor={activeEditor} />,
    blockFormat: (
      <Fragment key={"toolbar-format-dropdown"}>
        {toolbarState.blockType in blockTypeToBlockName && activeEditor === editor && (
          <BlockFormatDropDown
            controls={controls.blockFormat}
            disabled={!isEditable}
            blockType={toolbarState.blockType}
            editor={activeEditor}
          />
        )}
        {!!controls.history?.length && <Divider />}
      </Fragment>
    ),
    bold: <BoldButton disabled={!isEditable} activeEditor={activeEditor} isBold={toolbarState.isBold} />,
    italic: <ItalicButton disabled={!isEditable} activeEditor={activeEditor} isItalic={toolbarState.isItalic} />,
    underline: (
      <UnderlineButton disabled={!isEditable} activeEditor={activeEditor} isUnderline={toolbarState.isUnderline} />
    ),
    strikethrough: (
      <StrikethroughButton
        disabled={!isEditable}
        activeEditor={activeEditor}
        isStrikethrough={toolbarState.isStrikethrough}
      />
    ),
    code: (
      <Fragment key={"toolbar-code-button"}>
        {canViewerSeeInsertCodeButton && (
          <CodeButton disabled={!isEditable} activeEditor={activeEditor} isCode={toolbarState.isCode} />
        )}
      </Fragment>
    ),
    link: <LinkButton disabled={!isEditable} insertLink={insertLink} isLink={toolbarState.isLink} />,
    leftAlign: (
      <LeftAlignButton disabled={!isEditable} activeEditor={activeEditor} isLeftAlign={toolbarState.isLeftAlign} />
    ),
    centerAlign: (
      <CenterAlignButton
        disabled={!isEditable}
        activeEditor={activeEditor}
        isCenterAlign={toolbarState.isCenterAlign}
      />
    ),
    rightAlign: (
      <RightAlignButton disabled={!isEditable} activeEditor={activeEditor} isRightAlign={toolbarState.isRightAlign} />
    ),
    formatting: <ClearFormattingButton disabled={!isEditable} onClick={onClearFormatting} />,
    editor: <ClearEditorButton disabled={!isEditable} onClick={onClearEditor} />,
  };

  // the controls of a group as a list: each needs its own key
  const renderControls = (names: TToolbarControl[]) =>
    names.map(name => <Fragment key={name}>{controlsMap[name]}</Fragment>);

  return (
    <div className="toolbar">
      {!!controls.history?.length && (
        <Fragment key={"toolbar-history-block"}>
          {renderControls(controls.history)}
          <Divider />
        </Fragment>
      )}

      {!!controls.blockFormat?.length && controlsMap.blockFormat}
      {toolbarState.blockType === "code" ? (
        <div className="toolbar-slot" ref={onCodeSlot} />
      ) : (
        <Fragment key={"toolbar-formats-block"}>
          {!!controls.textFormat?.length && (
            <Fragment key={"toolbar-text-format-block"}>
              {renderControls(controls.textFormat)}
              {!!controls.clear?.length && <Divider />}
            </Fragment>
          )}

          {!!controls.clear?.length && (
            <Fragment key={"toolbar-clear-format-block"}>{renderControls(controls.clear)}</Fragment>
          )}

          {canViewerSeeInsertDropdown && <div className="toolbar-slot divided" ref={onInsertSlot} />}
        </Fragment>
      )}
    </div>
  );
};
