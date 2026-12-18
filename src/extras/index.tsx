import type { FC } from "react";
import { createPortal } from "react-dom";
import { HorizontalRulePlugin } from "@lexical/react/LexicalHorizontalRulePlugin";

import { useEditorPluginContext } from "../editor/context/index.js";
import { ComponentPickerMenuPlugin } from "../editor/plugins/ComponentPickerPlugin/index.js";
import { MarkdownPlugin } from "../editor/plugins/MarkdownShortcutPlugin/index.js";
import { HorizontalRuleButton } from "../editor/ui/HorizontalRuleButton/index.js";

// @ethberry/mui-lexical/extras: the component picker ("/" menu), horizontal rules with their toolbar button, markdown
// shortcuts
export const ExtrasPlugin: FC = () => {
  const { activeEditor, insertSlot } = useEditorPluginContext();

  return (
    <>
      <ComponentPickerMenuPlugin />
      <HorizontalRulePlugin />
      <MarkdownPlugin />
      {insertSlot && createPortal(<HorizontalRuleButton activeEditor={activeEditor} />, insertSlot)}
    </>
  );
};
