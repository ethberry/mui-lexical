# Editor and Display

`@ethberry/mui-lexical` is a rich text editor on Lexical: `Editor` (rich text editing) with opt-in plugins, and
`Display` (read-only rendering of a saved document). Both bring their own CSS: an app renders them with no setup.
The form input `LexicalTextEditor` of `@ethberry/mui-inputs-lexical` (mui-packages) wraps `Editor`.

## Entry points

An app imports only what it uses, and its bundle carries only that (`"sideEffects": false`):

| Import                           | Exports                             | What it adds                                                                                           |
| -------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `@ethberry/mui-lexical`          | `Editor`, `IEditorProps`, the nodes | the core editor                                                                                        |
| `@ethberry/mui-lexical/display`  | `Display`                           | read-only rendering; reaches neither the editor nor a plugin                                           |
| `@ethberry/mui-lexical/code`     | `CodePlugin`, `ICodeActionProps`    | Prism highlight of code blocks, the code action menu (Copy, plus `actions`), the toolbar language list |
| `@ethberry/mui-lexical/prettier` | `PrettierButton`                    | a code action that formats the block; needs `prettier` (an optional peer), loaded on the first click   |
| `@ethberry/mui-lexical/tables`   | `TablesPlugin`                      | tables, cell resizer, cell action menu, hover actions, the Table button                                |
| `@ethberry/mui-lexical/media`    | `MediaPlugin`                       | images and video with their buttons                                                                    |
| `@ethberry/mui-lexical/extras`   | `ExtrasPlugin`                      | the component picker (`/`), horizontal rules with their button, markdown shortcuts                     |
| `@ethberry/mui-lexical/full`     | `FullEditor`                        | `Editor` with Code, Extras, Media and Tables (no Prettier); `children` add more                        |

`src/entries.test.ts` walks the import graph of the built `dist` from each entry: the core and `/display` reach no
prettier, Prism or table plugin, `/display` no editor, toolbar or plugin entry, and no entry but `/prettier` reaches
prettier. Three barrels used to pull the whole editor into `Display` (`plugins/index`, `ui/index` through the
Image / Video / Table buttons, and the styles); `plugins/index` is gone, and nodes, styles and `useModal` import
their modules directly.

## Core and plugins

The core `Editor` mounts: rich text, history, on-change, lists and check lists (the block format list offers them),
links with the floating link editor, clickable links (read-only), tab indentation, clear editor, keyboard shortcuts,
the floating text-format toolbar and the toolbar (history, block format, text format, clear, link, align).

A plugin is a child of `Editor` (`<Editor><TablesPlugin /></Editor>`); outside an editor it throws "A mui-lexical
plugin must be rendered as a child of Editor". It reads `EditorPluginContext` (`src/editor/context`): the active
editor, the floating anchor element, the narrow-viewport flag, the toolbar slots and the mounted plugins.

- **Toolbar slots.** The toolbar renders an insert slot (hidden toolbar, a code block and an image caption have none)
  and, in a code block, a code slot instead of the format groups. A plugin portals its buttons into a slot, so the
  buttons follow the order of the plugins among the children; a divider precedes the insert slot when it has a
  button. `FullEditor` gives Horizontal Rule, Image, Video, Table.
- **Component picker.** It offers Table (and `NxM` tables) only while `TablesPlugin` is mounted, and Image only while
  `MediaPlugin` is: without them the commands have no handler and nothing would be inserted. Plugins register
  themselves with `useRegisterEditorPlugin`.
- **Code.** `CodePlugin languages` limits the language list (17 by default, `codeLanguagesDefault`); a choice sets
  the language of the code block that holds the selection. `actions` are rendered after Copy with
  `ICodeActionProps` (`lang` normalized, `editor`, `getCodeDOMNode`); `PrettierButton` renders nothing for a
  language prettier cannot format (css, html, js, markdown, typescript can).
- **Nodes.** Every node (`MuiLexicalNodes`) is registered by the core and by `Display`, plugins' nodes too: Lexical
  cannot add a node type after the composer is created, and a document a full editor saved must load anywhere. An
  editor without a plugin shows its nodes but offers no way to insert them.

## Data

A document is the JSON of a Lexical editor state (`JSON.stringify(state.toJSON())`). Both components take it as a
string; the node types they know are `MuiLexicalNodes` (rich text, lists, check lists, tables, code with
highlighting, links, images, inline images, videos, horizontal rules). A document with an unknown node type fails to
load.

## Videos: allowed hosts

A video node embeds only YouTube and Vimeo. `parseVideoUrl` (`src/editor/utils/parseVideoUrl.ts`) accepts `youtu.be`,
`youtube.com`, `youtube-nocookie.com`, `vimeo.com` and `player.vimeo.com` (a subdomain of the first three counts, a
host that only ends with the same letters does not) and builds the embed URL itself, on
`https://www.youtube-nocookie.com/embed/<id>` or `https://player.vimeo.com/video/<id>`.

- Pasted URLs and imported HTML (`importDOM`) become video nodes only when the parser accepts them.
- A stored document is not trusted: `importJSON` builds the embed URL again from the stored `embedUrl`. A URL the
  parser rejects leaves the node with no embed URL; it renders nothing and exports an empty `div.lexical-video`.
  The rest of the document still loads (`src/editor/nodes/Video/VideoNode.test.tsx`).

## Media nodes: empty values

The playground code treats an empty value as missing in these places; a change must keep it:

- An image or inline image with width or height `0` (or none) is sized `"inherit"`.
- An image whose natural size is unknown or `0` (an SVG without its own size) is laid out as 200 × 200.
- The image resizer's limit is the node's `maxWidth`; `0` or none means the editor width minus 20, or 100 without an
  editor element.
- A video's start time comes from `t` (YouTube also `start`) in the query, else from `#t=` in the hash. An empty `t`
  falls through to `start`; a start of `0` means none, and the embed URL then has no start.
- An empty `className` of the select falls back to `select`; an empty `buttonAriaLabel` of a dropdown falls back to
  its `buttonLabel`.

## Editor

Props (`IEditorProps`), all optional:

- `initialEditorState`: the document to start with; an empty string or none starts empty. It is read once, when the
  editor mounts; a later change of the prop does not reload the editor.
- `readOnly`: the editor is not editable; links are clickable only then.
- `placeholder` (default "Enter some rich text..."), `autoFocus`.
- `hideToolbar`, `toolbarPlacement` (`top` by default or `bottom`), `controls`: which core toolbar buttons and
  floating text-format buttons are shown (`IToolbarControls`: `history`, `blockFormat`, `textFormat`, `clear`).
  Plugin buttons come with their plugins.
- `children`: the plugins.
- `onStateChange(state)`: every editor update, also selection changes; the caller compares the content itself.
  `onTextChange(text)`: the plain text of the root on every update.
- `onBlur`, `onFocus`: of the contenteditable.
- `data-testid`: put on the contenteditable, the element a test types into. The prop sets no other test id.

## Insert modals

The Insert Table, Insert Image, Insert Video and Update Inline Image modals (`useModal`, `ui/Modal`) are MUI `Modal`s
with a `Backdrop`, at the theme's `zIndex.modal`. An editor inside a MUI `Dialog` opens them above it: the later modal
is later in the body, MUI hides the dialog under it from assistive technology, and the focus trap and Escape belong
to the topmost modal, so Escape closes the insert modal and not the dialog. A click on the backdrop closes it only with
`closeOnClickOutside`.

Their fields are `ui/TextInput`: the `<label>` is tied to the `<input>`, so a field is found by its label, and each
field and confirm button has a fixed `data-testid` (`table-modal-rows`, `table-modal-columns`,
`table-modal-confirm-insert`, `image-modal-url-input`, `image-modal-alt-text-input`, `image-modal-confirm-btn`, `image-modal-file-upload-btn`,
`video-modal-url-input`, `video-modal-confirm-btn`). The table action menu buttons carry `data-testid` too
(`table-insert-row-above`, `table-delete`, …).

Errors thrown inside Lexical (`onError`) are rethrown. The floating toolbars (link editor, text format, and the
plugins' table cell actions, code actions, table hover actions) are anchored in the editor's own element; the code / table hover and
text-format ones are hidden on narrow viewports.

## Styles

The editor is styled by the global CSS classes of the Lexical playground (toolbar, dialogs, nodes, plugins, theme).
That CSS is `muiLexicalStyles` (`src/styles.ts`), an array of emotion styles; the package does not export it.
`Editor` and `Display` each render
`<MuiLexicalGlobalStyles />` (`src/global-styles.tsx`) inside their `LexicalComposer`, and it renders MUI's
`<GlobalStyles styles={muiLexicalStyles} />` (emotion) in one of them only:

- emotion does not deduplicate Global styles: every `GlobalStyles` inserts its own copy of all the rules, and with a
  `Display` per list item the page hangs in emotion's style insertion. So the mounted instances are kept in a
  module-level list (registered in a layout effect, before the browser paints), and only the first one renders the
  styles; the others render nothing. When it unmounts, the next one renders them.
- the CSS is in the page once while at least one editor or display is mounted, and leaves with the last one
  (`src/styles.test.tsx`: 25 displays and an editor insert one copy; unmounting the first keeps one copy);
- a server render and the hydration of its markup (`useSyncExternalStore`'s server snapshot) render the styles in
  every instance, as the server registers no mounts; after hydration the client keeps one copy;
- the list is per loaded copy of the package and per JavaScript realm: one document. Components rendered into another
  document (an iframe with its own emotion cache) would get no styles while an instance in the main document owns them;
- the CSS holds no `@import`: injected after the page's other rules, a browser drops it and emotion logs an error.
  The package loads no web fonts; `.sticky-note` (playground CSS for a node this package does not have) names
  "Reenie Beanie" and falls back to the app's font.

`Display` adds MUI-theme colors (text, headings, quotes, code, links) through `StyledEditorWrapper`
(`src/display/styled.ts`). The playground CSS itself uses fixed colors, not the MUI theme.

## Console and styles

- The editor with its toolbar renders without React or emotion warnings (`src/editor/console.test.tsx`): the toolbar
  renders each control group as a keyed list (the control name is the key).
- `muiLexicalStyles` (`editorStyles`, `playgroundEditorThemeStyles`) uses no `:first-child`, `:nth-child` or
  `:nth-last-child`, which emotion reports as unsafe with server rendering. A first child is written `X:not(* + X)`
  (an `X` without a previous sibling element), even rows `tr:nth-of-type(even)`; a test checks both against the old
  selectors on the same markup.

## Display

`Display` renders `data` (a document string, empty by default) read-only. `onError` receives load errors;
`disableClickableLinks` turns links into plain text.
