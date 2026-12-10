import { describe, expect, it } from "vitest";

import { parseVideoUrl } from "./parseVideoUrl.js";

describe("parseVideoUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=abc123", "https://www.youtube-nocookie.com/embed/abc123"],
    ["https://m.youtube.com/watch?v=abc123", "https://www.youtube-nocookie.com/embed/abc123"],
    ["https://youtu.be/abc123?t=10", "https://www.youtube-nocookie.com/embed/abc123?start=10"],
    ["https://www.youtube-nocookie.com/embed/abc123", "https://www.youtube-nocookie.com/embed/abc123"],
    ["https://vimeo.com/123456", "https://player.vimeo.com/video/123456"],
    ["https://player.vimeo.com/video/123456#t=5s", "https://player.vimeo.com/video/123456#t=5s"],
  ])("builds the embed URL of %s", (url, embedUrl) => {
    const parsed = parseVideoUrl(url);
    expect(parsed?.embedUrl).toEqual(embedUrl);
  });

  it.each([
    "https://notyoutube.com/watch?v=abc123",
    "https://youtube.com.example.com/watch?v=abc123",
    "https://evil-youtube-nocookie.com/embed/abc123",
    "https://example.com/video/123456",
    "javascript:alert(1)",
  ])("rejects %s", url => {
    const parsed = parseVideoUrl(url);
    expect(parsed).toBeNull();
  });
});
