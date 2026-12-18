import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

// What an app that imports one entry point gets into its bundle: every module the entry reaches through its static
// imports and its import() calls, as a bundler resolves them. It reads dist: run the build first.

const dist = resolve(dirname(fileURLToPath(import.meta.url)), "..", "dist");

// the modules of the package (paths relative to dist) and the bare specifiers (packages) an entry reaches
const reach = (entry: string) => {
  const seen = new Set<string>();
  const packages = new Set<string>();
  const visit = (file: string) => {
    if (seen.has(file)) {
      return;
    }
    seen.add(file);
    const source = readFileSync(file, "utf8");
    for (const [, specifier] of source.matchAll(/(?:from\s*|import\s*\(\s*|import\s+)"([^"]+)"/g)) {
      if (specifier.startsWith(".")) {
        const target = resolve(dirname(file), specifier);
        if (!existsSync(target)) {
          throw new Error(`${file} imports a missing module ${specifier}`);
        }
        visit(target);
      } else {
        packages.add(specifier);
      }
    }
  };
  visit(resolve(dist, entry));
  return { packages, modules: [...seen].map(file => relative(dist, file)) };
};

const reachedPackages = (entry: string): Set<string> => reach(entry).packages;

const isPrettier = (specifier: string) => specifier === "prettier" || specifier.startsWith("prettier/");

describe("entry points", () => {
  it.each(["index.js", "display/index.js"])("%s reaches neither prettier nor Prism nor the table plugin", entry => {
    const packages = [...reachedPackages(entry)];

    expect(packages.filter(isPrettier)).toEqual([]);
    expect(packages).not.toContain("@lexical/code-prism");
    expect(packages).not.toContain("@lexical/react/LexicalTablePlugin");
  });

  it("display/index.js reaches neither the toolbar nor the editor nor any plugin entry", () => {
    const { modules } = reach("display/index.js");

    expect(modules).not.toContain("editor/plugins/ToolbarPlugin/index.js");
    expect(modules).not.toContain("editor/Editor.js");
    expect(modules.filter(module => /^(code|prettier|tables|media|extras|full)\//.test(module))).toEqual([]);
  });

  it.each(["code/index.js", "tables/index.js", "media/index.js", "extras/index.js", "full/index.js"])(
    "%s reaches no prettier",
    entry => {
      expect([...reachedPackages(entry)].filter(isPrettier)).toEqual([]);
    },
  );

  it("prettier/index.js loads prettier", () => {
    expect([...reachedPackages("prettier/index.js")].filter(isPrettier)).toContain("prettier/standalone");
  });
});
