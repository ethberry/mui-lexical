import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { useState } from "react";

import { Editor, IEditorProps } from "./Editor.js";
import { IToolbarControls } from "./types/index.js";
import { Display } from "../display/index.js";
import { CodePlugin } from "../code/index.js";
import { ExtrasPlugin } from "../extras/index.js";
import { FullEditor } from "../full/index.js";
import { MediaPlugin } from "../media/index.js";
import { PrettierButton } from "../prettier/index.js";
import { TablesPlugin } from "../tables/index.js";

const meta: Meta<typeof Editor> = {
  title: "Editor/Editor",
  component: Editor,
  parameters: {
    layout: "fullscreen",
    docs: {
      description: {
        component:
          "The core editor; plugins (CodePlugin, TablesPlugin, MediaPlugin, ExtrasPlugin) are its children. FullEditor mounts them all.",
      },
    },
  },
  decorators: [Story => <Story />],
};

export default meta;
type Story = StoryObj<typeof Editor>;

export const Default: Story = {
  name: "Default Editor",
  render: () => (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
      <Editor>
        <CodePlugin actions={[PrettierButton]} />
        <ExtrasPlugin />
        <MediaPlugin />
        <TablesPlugin />
      </Editor>
    </div>
  ),
};

export const CoreOnly: Story = {
  name: "Core Editor (no plugins)",
  render: () => <Editor />,
};

export const BottomToolbar: Story = {
  name: "Bottom Toolbar Editor",
  render: () => <FullEditor toolbarPlacement="bottom" />,
};

export const InContainer: Story = {
  name: "Editor in Container",
  render: () => (
    <div
      style={{
        maxWidth: "1200px",
        margin: "40px auto",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        overflow: "hidden",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        backgroundColor: "#fff",
      }}
    >
      <FullEditor />
    </div>
  ),
};

export const WithCustomHeight: Story = {
  name: "Editor with Fixed Height",
  render: () => (
    <div
      style={{
        maxWidth: "1200px",
        margin: "40px auto",
        border: "1px solid #e0e0e0",
        borderRadius: "8px",
        overflow: "hidden",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        backgroundColor: "#fff",
        height: "800px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <FullEditor />
    </div>
  ),
};

export const Compact: Story = {
  name: "Compact Editor",
  render: () => (
    <div
      style={{
        maxWidth: "800px",
        margin: "20px auto",
        border: "1px solid #e0e0e0",
        borderRadius: "4px",
        backgroundColor: "#fff",
      }}
    >
      <FullEditor />
    </div>
  ),
};

export const WithMinimalControls: Story = {
  name: "Editor with Minimal Controls",
  render: () => {
    const minimalControls: IToolbarControls = {
      history: ["undo", "redo"],
      textFormat: ["bold", "italic", "underline"],
      blockFormat: ["paragraph", "h1", "h2", "h3"],
    };

    return (
      <div
        style={{
          maxWidth: "1200px",
          margin: "40px auto",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          backgroundColor: "#fff",
        }}
      >
        <Editor controls={minimalControls} />
      </div>
    );
  },
};

export const WithCustomControls: Story = {
  name: "Editor with Custom Controls",
  render: () => {
    const customControls: IToolbarControls = {
      history: ["undo", "redo"],
      blockFormat: ["paragraph", "h1", "h2", "h3", "h4", "quote", "code"],
      textFormat: ["bold", "italic", "strikethrough", "link", "leftAlign", "centerAlign", "rightAlign"],
      clear: ["formatting"],
    };

    return (
      <div
        style={{
          maxWidth: "1200px",
          margin: "40px auto",
          border: "1px solid #e0e0e0",
          borderRadius: "8px",
          overflow: "hidden",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          backgroundColor: "#fff",
        }}
      >
        <Editor controls={customControls}>
          <MediaPlugin />
          <TablesPlugin />
        </Editor>
      </div>
    );
  },
};

export const WithDisplay: Story = {
  name: "Editor with Display Component",
  render: () => {
    const [value, setValue] = useState("");

    const onChangeState: IEditorProps["onStateChange"] = state => {
      const json = JSON.stringify(state.toJSON());
      setValue(json);
    };

    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f5" }}>
        <div
          style={{
            maxWidth: "1200px",
            margin: "40px auto",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            backgroundColor: "#fff",
          }}
        >
          <FullEditor onStateChange={onChangeState} />
        </div>
        <div
          style={{
            padding: "20px 40px",
            minHeight: "300px",
            margin: "20px auto",
            border: "1px solid #e0e0e0",
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            backgroundColor: "#fff",
          }}
        >
          <Display data={value} />
        </div>
      </div>
    );
  },
};
