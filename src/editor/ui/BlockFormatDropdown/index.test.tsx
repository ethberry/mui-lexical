import { fireEvent, render, screen } from "@testing-library/react";
import { INSERT_UNORDERED_LIST_COMMAND } from "@lexical/list";
import { createEditor } from "lexical";
import { describe, expect, it, vi } from "vitest";

import { blockTypeToBlockName } from "../../context/index.js";

import { BlockFormatDropDown } from "./index.js";

describe("<BlockFormatDropDown />", () => {
  // the item toggles: the list button of a block that already is a list turns it back into a paragraph
  it("acts on the current block type, not the one of the first render", () => {
    const editor = createEditor();
    const dispatchCommand = vi.spyOn(editor, "dispatchCommand");

    const { rerender } = render(<BlockFormatDropDown editor={editor} blockType="paragraph" />);
    rerender(<BlockFormatDropDown editor={editor} blockType="bullet" />);

    fireEvent.click(screen.getByRole("button", { name: "Formatting options for text style" }));
    fireEvent.click(screen.getByText(blockTypeToBlockName.bullet, { selector: ".item .text" }));

    const commands = dispatchCommand.mock.calls.map(([command]) => command);
    expect(commands).not.toContain(INSERT_UNORDERED_LIST_COMMAND);
  });
});
