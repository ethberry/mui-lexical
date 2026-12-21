import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { INSERT_TABLE_COMMAND } from "@lexical/table";
import { createEditor } from "lexical";
import { describe, expect, it, vi } from "vitest";

import { InsertTableDialog } from "./TablePlugin.js";

// the Insert Table modal as a test drives it: fields and the confirm button by their test ids
describe("InsertTableDialog", () => {
  it("the confirm button carries table-modal-confirm-insert and inserts the table typed in", async () => {
    const editor = createEditor();
    const dispatchCommand = vi.spyOn(editor, "dispatchCommand");
    const onClose = vi.fn();
    render(<InsertTableDialog activeEditor={editor} onClose={onClose} />);

    const rows = screen.getByTestId("table-modal-rows");
    const columns = screen.getByTestId("table-modal-columns");
    await userEvent.clear(rows);
    await userEvent.type(rows, "3");
    await userEvent.clear(columns);
    await userEvent.type(columns, "2");
    const confirm = screen.getByTestId("table-modal-confirm-insert");
    await userEvent.click(confirm);

    expect(confirm.tagName).toEqual("BUTTON");
    expect(dispatchCommand).toHaveBeenCalledTimes(1);
    expect(dispatchCommand).toHaveBeenCalledWith(INSERT_TABLE_COMMAND, { columns: "2", rows: "3" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
