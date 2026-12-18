import type { FC } from "react";

import { Editor, type IEditorProps } from "../editor/Editor.js";
import { CodePlugin } from "../code/index.js";
import { ExtrasPlugin } from "../extras/index.js";
import { MediaPlugin } from "../media/index.js";
import { TablesPlugin } from "../tables/index.js";

// @ethberry/mui-lexical/full: the editor with every plugin except Prettier (an optional peer: add it with
// <Editor><CodePlugin actions={[PrettierButton]} />…</Editor>); children add more plugins
export const FullEditor: FC<IEditorProps> = ({ children, ...props }) => (
  <Editor {...props}>
    <CodePlugin />
    <ExtrasPlugin />
    <MediaPlugin />
    <TablesPlugin />
    {children}
  </Editor>
);
