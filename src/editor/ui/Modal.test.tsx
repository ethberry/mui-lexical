import { useState } from "react";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { Dialog } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { describe, expect, it, vi } from "vitest";

import { Modal } from "./Modal.js";
import { TextInput } from "./TextInput.js";

const theme = createTheme();

// an editor inside a MUI Dialog (a page edit dialog) opens its Insert Table modal
const InsertTableInDialog = ({
  onDialogClose,
  onModalClose,
}: {
  onDialogClose: () => void;
  onModalClose: () => void;
}) => {
  const [rows, setRows] = useState("");
  return (
    <ThemeProvider theme={theme}>
      <Dialog open onClose={onDialogClose} data-testid="page-dialog">
        <p>page form</p>
      </Dialog>
      <Modal title="Insert Table" onClose={onModalClose}>
        <TextInput label="Rows" value={rows} onChange={setRows} data-testid="table-modal-rows" />
      </Modal>
    </ThemeProvider>
  );
};

const renderInDialog = () => {
  const onDialogClose = vi.fn();
  const onModalClose = vi.fn();
  render(<InsertTableInDialog onDialogClose={onDialogClose} onModalClose={onModalClose} />);
  return { onDialogClose, onModalClose };
};

describe("Modal over a MUI Dialog", () => {
  it("is the topmost modal: the dialog under it is hidden from the user", () => {
    renderInDialog();

    const pageDialog = screen.getByTestId("page-dialog");
    const insertModal = screen.getByRole("dialog", { name: "Insert Table" });

    expect(pageDialog).toHaveAttribute("aria-hidden", "true");
    expect(insertModal).toBeVisible();
  });

  it("stacks above the dialog: the dialog's z-index, later in the body", () => {
    renderInDialog();

    const pageDialog = screen.getByTestId("page-dialog");
    const insertModalRoot = screen.getByRole("dialog", { name: "Insert Table" }).parentElement!;

    const insertModalZ = getComputedStyle(insertModalRoot).zIndex;
    const pageDialogZ = getComputedStyle(pageDialog).zIndex;
    const dialogIsBefore = pageDialog.compareDocumentPosition(insertModalRoot) & Node.DOCUMENT_POSITION_FOLLOWING;

    expect(insertModalZ).toEqual(String(theme.zIndex.modal));
    expect(pageDialogZ).toEqual(String(theme.zIndex.modal));
    expect(dialogIsBefore).toEqual(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("takes the typing: the field is found by its label and its test id and keeps what was typed", async () => {
    renderInDialog();

    const byLabel = screen.getByLabelText("Rows");
    await userEvent.type(byLabel, "3");

    const byTestId = screen.getByTestId("table-modal-rows");
    expect(byTestId).toBe(byLabel);
    expect(byTestId).toHaveValue("3");
  });

  it("Escape closes the insert modal, not the dialog", async () => {
    const { onDialogClose, onModalClose } = renderInDialog();

    await userEvent.type(screen.getByLabelText("Rows"), "{Escape}");

    expect(onModalClose).toHaveBeenCalledTimes(1);
    expect(onDialogClose).toHaveBeenCalledTimes(0);
  });
});
