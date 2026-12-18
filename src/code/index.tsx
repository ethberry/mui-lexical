import type { FC } from "react";
import { createPortal } from "react-dom";
import { $isCodeNode } from "@lexical/code";
import { useLexicalEditable } from "@lexical/react/useLexicalEditable";
import { $findMatchingParent } from "@lexical/utils";
import { $getSelection, $isRangeSelection } from "lexical";

import { useEditorPluginContext, useToolbarState } from "../editor/context/index.js";
import { CodeActionMenuPlugin, type ICodeActionProps } from "../editor/plugins/CodeActionMenuPlugin/index.js";
import { CodeHighlightPlugin } from "../editor/plugins/CodeHighlightPlugin/index.js";
import { CodeLanguageDropdown, type TCodeLanguage } from "../editor/ui/CodeLanguageDropdown/index.js";

export type { ICodeActionProps, TCodeLanguage };

export const codeLanguagesDefault: TCodeLanguage[] = [
  "c",
  "clike",
  "cpp",
  "css",
  "html",
  "java",
  "js",
  "markdown",
  "objc",
  "plain",
  "powershell",
  "py",
  "rust",
  "sql",
  "swift",
  "typescript",
  "xml",
];

export interface ICodePluginProps {
  // buttons of the code action menu after Copy, such as PrettierButton from @ethberry/mui-lexical/prettier
  actions?: Array<FC<ICodeActionProps>>;
  // the languages of the toolbar's language list in a code block
  languages?: TCodeLanguage[];
}

// @ethberry/mui-lexical/code: syntax highlight of code blocks (Prism), the code action menu, the language list
export const CodePlugin: FC<ICodePluginProps> = ({ actions = [], languages = codeLanguagesDefault }) => {
  const { activeEditor, floatingAnchorElem, isSmallWidthViewport, codeSlot } = useEditorPluginContext();
  const { toolbarState } = useToolbarState();
  const isEditable = useLexicalEditable();

  const onSelect = (language: TCodeLanguage) => {
    activeEditor.update(() => {
      const selection = $getSelection();
      if ($isRangeSelection(selection)) {
        const codeNode = $findMatchingParent(selection.anchor.getNode(), $isCodeNode);
        if ($isCodeNode(codeNode)) {
          codeNode.setLanguage(language);
        }
      }
    });
  };

  return (
    <>
      <CodeHighlightPlugin />
      {floatingAnchorElem && !isSmallWidthViewport && (
        <CodeActionMenuPlugin anchorElem={floatingAnchorElem} actions={actions} />
      )}
      {codeSlot &&
        createPortal(
          <CodeLanguageDropdown
            disabled={!isEditable}
            language={toolbarState.codeLanguage}
            languages={languages}
            onSelect={onSelect}
          />,
          codeSlot,
        )}
    </>
  );
};
