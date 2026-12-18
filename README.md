# mui-lexical

Peers: `lexical` and `@lexical/react` (0.54), `react`, `react-dom`, `@mui/material`, `@mui/icons-material`,
`@mui/system`, and MUI's styled engine `@emotion/react` and `@emotion/styled`. The app declares them in its own
dependencies; the other `@lexical/*` packages come with this one. `prettier` (3) is an optional peer, needed only
for `@ethberry/mui-lexical/prettier`.

## Usage

`Editor` is the core rich text editor; plugins are its children, each on its own entry point, so an app bundles
only what it mounts. `Display` renders a saved document read-only. Both bring their own styles; the app needs no
global CSS or other setup.

```tsx
import { Editor } from "@ethberry/mui-lexical";
import { CodePlugin } from "@ethberry/mui-lexical/code";
import { TablesPlugin } from "@ethberry/mui-lexical/tables";
import { Display } from "@ethberry/mui-lexical/display";

<Editor initialEditorState={json} onStateChange={state => save(JSON.stringify(state.toJSON()))}>
  <CodePlugin />
  <TablesPlugin />
</Editor>;
<Display data={json} />;
```

| Entry point | Exports                                                                                         |
| ----------- | ----------------------------------------------------------------------------------------------- |
| `.`         | `Editor` (core: rich text, lists, links, history, the toolbar), `IEditorProps`, the nodes       |
| `/display`  | `Display`                                                                                       |
| `/code`     | `CodePlugin`: code highlight, the code action menu (`actions`), the language list (`languages`) |
| `/prettier` | `PrettierButton`, a `CodePlugin` action: `<CodePlugin actions={[PrettierButton]} />`            |
| `/tables`   | `TablesPlugin`                                                                                  |
| `/media`    | `MediaPlugin`: images and video                                                                 |
| `/extras`   | `ExtrasPlugin`: the `/` component picker, horizontal rules, markdown shortcuts                  |
| `/full`     | `FullEditor`: `Editor` with every plugin above except Prettier                                  |

## Migration from 6.x

- `Display` moved: `import { Display } from "@ethberry/mui-lexical/display"`.
- `Editor` without children is the core editor. The editor of 6.x is `FullEditor` from `/full`, plus
  `<CodePlugin actions={[PrettierButton]} />` as a child of `Editor` for the Prettier button (and `prettier` installed).
- `IToolbarControls` lost `viewFormat` (the Horizontal Rule, Image, Video and Table buttons come with their plugins)
  and `codeLanguages` (`<CodePlugin languages={[…]} />`).
- `prettier` is no longer needed to build an app, unless it imports `/prettier`.

# Installation

```bash
npm run install
```

# Storybook Configuration

Storybook is configured to work with:

- **Webpack 5** - bundler
- **TypeScript** - type checking
- **Material-UI** - UI library
- **Emotion** - CSS-in-JS
- **Lexical Editor** - rich text editor

## Running

```bash
npm run storybook
```

Storybook will be available at: http://localhost:6006

## Build

```bash
npm run build-storybook
```

## Structure

- `.storybook/main.ts` - main Storybook configuration
- `.storybook/preview.ts` - preview settings (MUI Theme Provider)
- `.storybook/manager.ts` - Storybook UI settings

## Stories

Stories are located in `src/**/*.stories.tsx`

Example: `src/components/LexicalEditorWrapper/LexicalEditorWrapper.stories.tsx`
