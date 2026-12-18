/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

import { type FC, type ReactPortal, useEffect, useRef, useState } from "react";
import { $isCodeNode, CodeNode } from "@lexical/code";
import { getLanguageFriendlyName, normalizeCodeLanguage } from "@lexical/code-prism";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getNearestNodeFromDOMNode, isHTMLElement, LexicalEditor } from "lexical";
import { createPortal } from "react-dom";

import { CopyButton } from "./components/index.js";
import { useDebounce } from "./utils.js";

// a button of the code action menu, next to Copy (PrettierButton from @ethberry/mui-lexical/prettier is one)
export interface ICodeActionProps {
  // the normalized language of the code block (normalizeCodeLanguage)
  lang: string;
  editor: LexicalEditor;
  getCodeDOMNode: () => HTMLElement | null;
}

const CODE_PADDING = 8;

interface IPosition {
  top: string;
  right: string;
}

interface ICodeActionMenuProps {
  anchorElem: HTMLElement;
  actions: Array<FC<ICodeActionProps>>;
}

function CodeActionMenuContainer({ anchorElem, actions }: ICodeActionMenuProps) {
  const [editor] = useLexicalComposerContext();

  const [lang, setLang] = useState("");
  const [isShown, setShown] = useState<boolean>(false);
  const [shouldListenMouseMove, setShouldListenMouseMove] = useState<boolean>(false);
  const [position, setPosition] = useState<IPosition>({
    right: "0",
    top: "0",
  });
  const codeSetRef = useRef<Set<string>>(new Set());
  const codeDOMNodeRef = useRef<HTMLElement | null>(null);

  function getCodeDOMNode(): HTMLElement | null {
    return codeDOMNodeRef.current;
  }

  const debouncedOnMouseMove = useDebounce(
    (event: MouseEvent) => {
      const { codeDOMNode, isOutside } = getMouseInfo(event);
      if (isOutside) {
        setShown(false);
        return;
      }

      if (!codeDOMNode) {
        return;
      }

      codeDOMNodeRef.current = codeDOMNode;

      let codeNode: CodeNode | null = null;
      let _lang = "";

      editor.update(() => {
        const maybeCodeNode = $getNearestNodeFromDOMNode(codeDOMNode);

        if ($isCodeNode(maybeCodeNode)) {
          codeNode = maybeCodeNode;
          _lang = codeNode.getLanguage() ?? "";
        }
      });

      if (codeNode) {
        const { y: editorElemY, right: editorElemRight } = anchorElem.getBoundingClientRect();
        const { y, right } = codeDOMNode.getBoundingClientRect();
        setLang(_lang);
        setShown(true);
        setPosition({
          right: `${editorElemRight - right + CODE_PADDING}px`,
          top: `${y - editorElemY}px`,
        });
      }
    },
    50,
    1000,
  );

  useEffect(() => {
    if (!shouldListenMouseMove) {
      return;
    }

    document.addEventListener("mousemove", debouncedOnMouseMove);

    return () => {
      setShown(false);
      debouncedOnMouseMove.cancel();
      document.removeEventListener("mousemove", debouncedOnMouseMove);
    };
  }, [shouldListenMouseMove, debouncedOnMouseMove]);

  useEffect(() => {
    return editor.registerMutationListener(
      CodeNode,
      mutations => {
        editor.getEditorState().read(() => {
          for (const [key, type] of mutations) {
            switch (type) {
              case "created":
                codeSetRef.current.add(key);
                break;

              case "destroyed":
                codeSetRef.current.delete(key);
                break;

              default:
                break;
            }
          }
        });
        setShouldListenMouseMove(codeSetRef.current.size > 0);
      },
      { skipInitialization: false },
    );
  }, [editor]);

  const normalizedLang = normalizeCodeLanguage(lang);
  const codeFriendlyName = getLanguageFriendlyName(lang);

  if (!isShown) {
    return null;
  }

  return (
    <div className="code-action-menu-container" style={{ ...position }}>
      <div className="code-highlight-language">{codeFriendlyName}</div>
      <CopyButton editor={editor} getCodeDOMNode={getCodeDOMNode} />
      {actions.map((Action, index) => (
        <Action key={index} editor={editor} getCodeDOMNode={getCodeDOMNode} lang={normalizedLang} />
      ))}
    </div>
  );
}

function getMouseInfo(event: MouseEvent): {
  codeDOMNode: HTMLElement | null;
  isOutside: boolean;
} {
  const target = event.target;

  if (isHTMLElement(target)) {
    const codeDOMNode = target.closest<HTMLElement>("code.PlaygroundEditorTheme__code");
    const isOutside = !(codeDOMNode ?? target.closest<HTMLElement>("div.code-action-menu-container"));

    return { codeDOMNode, isOutside };
  } else {
    return { codeDOMNode: null, isOutside: true };
  }
}

export const CodeActionMenuPlugin = ({ anchorElem, actions }: ICodeActionMenuProps): ReactPortal | null => {
  return createPortal(<CodeActionMenuContainer anchorElem={anchorElem} actions={actions} />, anchorElem);
};
