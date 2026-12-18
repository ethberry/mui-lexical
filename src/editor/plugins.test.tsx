import type { ReactElement } from "react";
import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { describe, expect, it } from "vitest";

import { Editor } from "./Editor.js";
import { ExtrasPlugin } from "../extras/index.js";
import { FullEditor } from "../full/index.js";
import { MediaPlugin } from "../media/index.js";
import { TablesPlugin } from "../tables/index.js";

const theme = createTheme();

const renderWithTheme = (ui: ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

// the insert buttons each plugin puts into the toolbar, by their aria-label
const insertButtons = ["Horizontal Rule", "Image", "Video", "Table"];

const queryInsertButtons = () => insertButtons.filter(label => screen.queryByRole("button", { name: label }));

// a document with a table and the text "Cell" in it: content a full editor saves
const docWithTable = JSON.stringify({
  root: {
    type: "root",
    version: 1,
    direction: null,
    format: "",
    indent: 0,
    children: [
      {
        type: "table",
        version: 1,
        direction: null,
        format: "",
        indent: 0,
        children: [
          {
            type: "tablerow",
            version: 1,
            direction: null,
            format: "",
            indent: 0,
            children: [
              {
                type: "tablecell",
                version: 1,
                direction: null,
                format: "",
                indent: 0,
                headerState: 0,
                children: [
                  {
                    type: "paragraph",
                    version: 1,
                    direction: null,
                    format: "",
                    indent: 0,
                    children: [
                      { type: "text", version: 1, detail: 0, format: 0, mode: "normal", style: "", text: "Cell" },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
});

describe("Editor plugins", () => {
  it("the core editor has no insert buttons", () => {
    renderWithTheme(<Editor />);

    expect(screen.getByRole("button", { name: "Undo" })).toBeInTheDocument();
    expect(queryInsertButtons()).toEqual([]);
  });

  it.each([
    ["ExtrasPlugin", <ExtrasPlugin key="extras" />, ["Horizontal Rule"]],
    ["MediaPlugin", <MediaPlugin key="media" />, ["Image", "Video"]],
    ["TablesPlugin", <TablesPlugin key="tables" />, ["Table"]],
  ])("%s puts only its own buttons into the toolbar", async (_name, plugin, expected) => {
    renderWithTheme(<Editor>{plugin}</Editor>);

    await waitFor(() => {
      expect(queryInsertButtons()).toEqual(expected);
    });
  });

  it("FullEditor has every insert button, in the toolbar's order", async () => {
    renderWithTheme(<FullEditor />);

    await waitFor(() => {
      expect(queryInsertButtons()).toEqual(insertButtons);
    });
    const labels = Array.from(document.querySelectorAll(".toolbar-slot button")).map(
      button => button.getAttribute("aria-label") ?? "",
    );
    expect(labels).toEqual(insertButtons);
  });

  it("a hidden toolbar gets no plugin buttons", () => {
    renderWithTheme(<FullEditor hideToolbar />);

    expect(queryInsertButtons()).toEqual([]);
  });

  it("the core editor loads content with a table, without TablesPlugin", async () => {
    renderWithTheme(<Editor hideToolbar initialEditorState={docWithTable} />);

    await waitFor(() => {
      expect(screen.getByText("Cell")).toBeInTheDocument();
    });
    expect(document.querySelector("table")).toBeInTheDocument();
  });

  it("a plugin outside an Editor fails with a clear error", () => {
    expect(() => renderWithTheme(<TablesPlugin />)).toThrow(
      "A mui-lexical plugin must be rendered as a child of Editor",
    );
  });
});
