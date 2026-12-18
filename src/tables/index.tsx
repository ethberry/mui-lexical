import type { FC } from "react";
import { createPortal } from "react-dom";
import { TablePlugin } from "@lexical/react/LexicalTablePlugin";

import { EditorPlugin, useEditorPluginContext, useRegisterEditorPlugin } from "../editor/context/index.js";
import { useModal } from "../editor/hooks/useModal.js";
import { TableActionMenuPlugin } from "../editor/plugins/TableActionMenuPlugin/index.js";
import { TableCellResizerPlugin } from "../editor/plugins/TableCellResizer/index.js";
import { TableHoverActionsPlugin } from "../editor/plugins/TableHoverActionsPlugin/index.js";
import { TableButton } from "../editor/ui/TableButton/index.js";

// @ethberry/mui-lexical/tables: tables with the cell resizer, the cell action menu, the hover actions and the toolbar
// button; the component picker of ExtrasPlugin offers tables while this plugin is mounted
export const TablesPlugin: FC = () => {
  const { activeEditor, floatingAnchorElem, isSmallWidthViewport, insertSlot } = useEditorPluginContext();
  const [modal, showModal] = useModal();
  useRegisterEditorPlugin(EditorPlugin.TABLES);

  return (
    <>
      <TablePlugin hasCellMerge={false} hasCellBackgroundColor={false} hasHorizontalScroll={true} />
      <TableCellResizerPlugin />
      {floatingAnchorElem && <TableActionMenuPlugin anchorElem={floatingAnchorElem} cellMerge={true} />}
      {floatingAnchorElem && !isSmallWidthViewport && <TableHoverActionsPlugin anchorElem={floatingAnchorElem} />}
      {insertSlot && createPortal(<TableButton activeEditor={activeEditor} showModal={showModal} />, insertSlot)}
      {modal}
    </>
  );
};
