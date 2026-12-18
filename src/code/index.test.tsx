import type { ReactElement } from "react";
import React, { useEffect } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { $isCodeNode } from "@lexical/code";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { $getRoot, type LexicalEditor } from "lexical";
import { describe, expect, it } from "vitest";

import { Editor } from "../editor/Editor.js";

import { CodePlugin } from "./index.js";

const theme = createTheme();

const renderWithTheme = (ui: ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

// a document with one code block in JavaScript
const docWithCode = JSON.stringify({
  root: {
    type: "root",
    version: 1,
    direction: null,
    format: "",
    indent: 0,
    children: [
      {
        type: "code",
        version: 1,
        direction: null,
        format: "",
        indent: 0,
        language: "javascript",
        children: [{ type: "code-highlight", version: 1, detail: 0, format: 0, mode: "normal", style: "", text: "x" }],
      },
    ],
  },
});

// puts the caret into the code block, as a click there does, and hands the editor to the test
const SelectCodeBlock = ({ onEditor }: { onEditor: (editor: LexicalEditor) => void }) => {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    onEditor(editor);
    editor.update(() => {
      $getRoot().getFirstChildOrThrow().selectStart();
    });
  }, [editor, onEditor]);
  return null;
};

const readLanguage = (editor: LexicalEditor) =>
  editor.getEditorState().read(() => {
    const node = $getRoot().getFirstChild();
    return $isCodeNode(node) ? node.getLanguage() : null;
  });

describe("CodePlugin", () => {
  it("the core editor shows no language list in a code block", async () => {
    renderWithTheme(
      <Editor initialEditorState={docWithCode}>
        <SelectCodeBlock onEditor={() => undefined} />
      </Editor>,
    );

    await waitFor(() => {
      expect(screen.getByText("x")).toBeInTheDocument();
    });
    expect(screen.queryByRole("button", { name: "Select language" })).not.toBeInTheDocument();
  });

  it("in a code block, the language list shows the block's language and sets the chosen one", async () => {
    let editor: LexicalEditor | undefined;
    renderWithTheme(
      <Editor initialEditorState={docWithCode}>
        <CodePlugin languages={["js", "py"]} />
        <SelectCodeBlock onEditor={value => (editor = value)} />
      </Editor>,
    );

    const button = await screen.findByRole("button", { name: "Select language" });
    expect(button.textContent).toContain("JavaScript");

    fireEvent.click(button);
    fireEvent.click(await screen.findByText("Python"));

    await waitFor(() => {
      expect(readLanguage(editor!)).toEqual("py");
    });
  });
});
