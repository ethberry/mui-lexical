/// <reference types="@testing-library/jest-dom" />

import React from "react";
import { render, screen } from "@testing-library/react";
import { createTheme, ThemeProvider } from "@mui/material/styles";

import { Display } from "../../../display/index.js";

const theme = createTheme();

const youtubeEmbedUrl = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=10";

/** A document with a paragraph "Loaded" (to know the document is in) and one video node with the given embed URL. */
function docWithVideo(embedUrl: string) {
  return JSON.stringify({
    root: {
      children: [
        {
          children: [{ detail: 0, format: 0, mode: "normal", style: "", text: "Loaded", type: "text", version: 1 }],
          direction: null,
          format: "",
          indent: 0,
          type: "paragraph",
          version: 1,
        },
        {
          type: "video",
          version: 1,
          provider: "youtube",
          videoId: "dQw4w9WgXcQ",
          embedUrl,
          startAt: 10,
          originalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10",
        },
      ],
      direction: null,
      format: "",
      indent: 0,
      type: "root",
      version: 1,
    },
  });
}

async function renderDocument(embedUrl: string) {
  render(
    <ThemeProvider theme={theme}>
      <Display data={docWithVideo(embedUrl)} />
    </ThemeProvider>,
  );
  await screen.findByText("Loaded");
}

describe("VideoNode in a stored document", () => {
  it("embeds a YouTube video at its embed URL", async () => {
    await renderDocument(youtubeEmbedUrl);

    const iframe = await screen.findByTitle("YouTube video");
    expect(iframe.getAttribute("src")).toEqual(youtubeEmbedUrl);
  });

  it.each([
    ["another host", "https://example.com/embed/dQw4w9WgXcQ"],
    ["a host that only ends like youtube.com", "https://notyoutube.com/embed/dQw4w9WgXcQ"],
    ["a non-http scheme", "javascript:alert(1)"],
  ])("embeds nothing for %s", async (_case, embedUrl) => {
    await renderDocument(embedUrl);

    const iframe = screen.queryByTitle("YouTube video");
    expect(iframe).toBeNull();
  });
});
