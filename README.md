# mui-lexical

Peers: `lexical` and `@lexical/react` (0.54), `react`, `react-dom`, `@mui/material`, `@mui/icons-material`,
`@mui/system`, and MUI's styled engine `@emotion/react` and `@emotion/styled`. The app declares them in its own
dependencies; the other `@lexical/*` packages come with this one.

## Usage

`Editor` (rich text editing) and `Display` (read-only rendering of a saved document) bring their own styles; the app
needs no global CSS or other setup.

```tsx
import { Display, Editor } from "@ethberry/mui-lexical";

<Editor initialEditorState={json} onStateChange={state => save(JSON.stringify(state.toJSON()))} />;
<Display data={json} />;
```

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
