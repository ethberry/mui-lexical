// every style from its own module: a barrel would bring the whole editor into Display
import { codeActionMenuPluginStyles } from "./editor/plugins/CodeActionMenuPlugin/codeActionMenuPluginStyles.js";
import { floatLinkEditorPluginStyles } from "./editor/plugins/FloatingLinkEditorPlugin/floatLinkEditorPluginStyles.js";
import { floatTextFormatToolbarPluginStyles } from "./editor/plugins/FloatingTextFormatToolbarPlugin/floatTextFormatToolbarPluginStyles.js";
import { tableCellResizerPluginStyles } from "./editor/plugins/TableCellResizer/tableCellResizerPluginStyles.js";
import { playgroundEditorThemeStyles } from "./editor/themes/index.js";
import { editorStyles } from "./editor/editorStyles.js";
import { componentsStyles } from "./editor/ui/styles.js";
import { imageNodeStyles } from "./editor/nodes/Image/imageNodeStyles.js";
import { inlineImageNodeStyles } from "./editor/nodes/InlineImage/inlineImageNodeStyles.js";
import { videoNodeStyles } from "./editor/nodes/Video/videoNodeStyles.js";

// The global CSS of the editor and of the display (the Lexical playground classes). Not exported from the package:
// Editor and Display render it themselves through MuiLexicalGlobalStyles (one copy per page), so an app needs no setup.
export const muiLexicalStyles = [
  ...componentsStyles,
  editorStyles,
  imageNodeStyles,
  inlineImageNodeStyles,
  codeActionMenuPluginStyles,
  floatLinkEditorPluginStyles,
  floatTextFormatToolbarPluginStyles,
  tableCellResizerPluginStyles,
  playgroundEditorThemeStyles,
  videoNodeStyles,
];
