---
paths:
  - "**/*.tsx"
  - "**/use-*.ts"
  - "**/hooks/**/*.ts"
---

<!-- Shared rule (stacks: react). Maintained outside this repository; local edits are overwritten. -->

# React

## Components

- One component per folder in `index.tsx`; its sub-components, dialogs and styles are next to it. Named exports only, no `export default`.
- A component is `FC<I<Name>Props>` with the props interface exported next to it and destructured on the first line.
- Import from `react` by name (`import { FC, useState } from "react"`); `import type` for types only.
- Entity and DTO types come from the shared types package, never redeclared in a component.
- Use the existing building blocks (layout, inputs, dialogs, collections, wallet hooks) before writing a local component.
- Texts are i18n message ids (`<FormattedMessage id="…" />`, `formatMessage`), never literal strings; validation messages are ids too.
- Interactive elements that tests use carry `data-testid` (through the test-id provider where the component supports it).

## Server data: TanStack Query

- The app creates one `QueryClient` at module level and provides it at the top of the tree. Packages never create their own; `@tanstack/react-query` is a peer dependency.
- Reads are queries (`useApiQuery` / `useQuery`), writes are mutations (`useApiMutation` / `useMutation`). No `fetch` / `axios` in components and no "fetch in `useEffect` + `useState`" for server data.
- Query keys are arrays that start with the resource and contain every input of the request: `["erc721/templates", search]`, `["erc721/templates", id]`. A request whose inputs are not in the key serves stale data.
- After a mutation, refresh what it changed: `invalidateQueries` with the resource prefix, or `setQueryData` when the response is the new value. Do not refetch everything.
- Data copied from a list into the item cache is marked stale (`setQueryData(key, row, { updatedAt: 0 })`), so the full item is still fetched.
- Server data never goes into redux or component state; redux holds only UI state (theme, language, layout). A store or `QueryClient` is created once at module level, never inside a component.
- Errors: an HTTP 400 of a form submit is mapped onto the form fields; other errors show a snackbar. One error shows one snackbar even when several components subscribe to the same query: `useApiQuery` shows its default snackbar once per error object, so a component does not add its own snackbar for a query error.
- `enabled` for dependent queries instead of conditional hooks; `placeholderData: keepPreviousData` for paginated lists.

```tsx
// ❌ BAD — server data in component state, no cache, no cancellation
const [rows, setRows] = useState<ITemplate[]>([]);
useEffect(() => {
  void api.fetchJson({ url: "/erc721/templates" }).then(setRows);
}, []);

// ✅ GOOD — named options (@ethberry/react-hooks 8.5.0)
const { data, isLoading } = useApiQuery({
  queryKey: ["erc721/templates", search],
  queryFn: ({ api, signal }) => api.fetchJson({ url: "/erc721/templates", data: search, signal }),
});

const { mutateAsync } = useApiMutation<ITemplate, ITemplateUpdateDto>({
  mutationFn: ({ api, values }) => api.fetchJson({ url: `/erc721/templates/${id}`, method: "PUT", data: values }),
  successMessage: "snackbar.updated",
});
```

## Forms

- Forms are react-hook-form through the shared `FormWrapper` / `FormDialog`, with a zod schema. yup is not used any more: an existing yup schema is moved to zod when its form is touched, never extended. Rich text is Lexical (`@ethberry/mui-inputs-lexical`, `LexicalTextEditor`); draft-js is not used any more. The schema validates; `onSubmit` receives the values the inputs hold, not the schema's transformed output, and the API gets them as they are.
- `initialValues` contain exactly the fields the form edits; an entity from a list carries relations and timestamps the API must not receive.
- A value set by code that represents a user action uses `setValue(name, value, { shouldDirty: true })`, otherwise the dialog's submit stays disabled; `shouldValidate` is not needed, because mui-form's FormWrapper validates every value set by code. Lists of fields use `useFieldArray` with `field.id` as the key.
- Read other fields with `useWatch({ name })` for exactly the fields needed, not the whole form — except components that react to any change by design (auto-save).
- A control does not reset a form it does not own (no `form.reset` in an input's cleanup).

## Providers and packages

- The provider tree is in one file per app. Interchangeable implementations (API/auth, storage, wallet connectors) are chosen there by import; other code imports the base package (`useApi`, `useUser`, `useStorage`, `useWallet`).
- A package that owns a context is a peer of its users; the app declares it in its own dependencies.

## Server and client components

The owner, 2026-12-05, after an audit found it in three sites' home pages and in tools that shipped up to 2 MB of JSON. In the App Router `"use client"` makes that file **and everything it imports** browser JavaScript: the page's markup, its libraries, and every JSON file it imports, whole. It is the quickest way to silence "useState only works in Client Components", so it is easy to put in the wrong place. The page still works; only the visitor's download grows.

- A page (`page.tsx`, `layout.tsx`) never starts with `"use client"`. It is a server component: it reads data and formats text on the server and renders the static part itself.
- `"use client"` goes on the smallest component that needs the browser: state, effects, event handlers, browser APIs, a context hook. Ask of each part of a page "does this part need the browser?"; usually one button, field or tool does.
- Text alone is not a reason: a server component formats messages with the app's server intl (react-intl's `createIntl`), not with `useIntl` or `<FormattedMessage>`.
- A client component never imports a data file (`*.json`, Markdown, a generated table) to read a part of it. The page reads the file on the server and passes the client component only the values it uses, as props. Props are sent to the browser too, so pass the rows and fields shown, not the whole file.
- A client component may import a whole data file only when the browser computes with all of it (a map palette, a WebAssembly generator's tables). Say so in a comment at the import.
- Check with `next build`: a change that moves code across the boundary names the First Load JS of the affected routes before and after.

```tsx
// ❌ BAD — the whole page, the Markdown library and the guide text become browser JavaScript
// app/[lang]/guide/page.tsx
"use client";
import { useState } from "react";
import Markdown from "react-markdown";
import guide from "@/content/guide.json";

export default function GuidePage() {
  const [copied, setCopied] = useState(false);
  return (
    <article>
      <Markdown>{guide.text}</Markdown>
      <button onClick={() => navigator.clipboard.writeText(location.href).then(() => setCopied(true))}>
        <FormattedMessage id={copied ? "guide.copied" : "guide.copyLink"} />
      </button>
    </article>
  );
}

// ✅ GOOD — the page stays on the server; only the button is client code
// app/[lang]/guide/page.tsx
import Markdown from "react-markdown";
import guide from "@/content/guide.json";
import { CopyLinkButton } from "@/components/CopyLinkButton";

export default function GuidePage() {
  return (
    <article>
      <Markdown>{guide.text}</Markdown>
      <CopyLinkButton />
    </article>
  );
}

// components/CopyLinkButton/index.tsx
("use client");
export const CopyLinkButton: FC = () => {
  const [copied, setCopied] = useState(false);
  // …
};
```

```tsx
// ❌ BAD — a footer on every page carries a 60 KB file to show one string
"use client";
import generator from "@/lib/game/generator.json";
export const Footer: FC = () => <FormattedMessage id="footer.version" values={{ version: generator.gameVersion }} />;

// ✅ GOOD — the server reads the field; the browser gets one string
// app/[lang]/layout.tsx (server)
import generator from "@/lib/game/generator.json";
<Footer gameVersion={generator.gameVersion} />;
```

## Performance

- Context values are memoized (`useMemo`); handlers passed to memoized children are stable (`useCallback`) only where it matters.
- No index keys for lists that can be reordered or filtered.
- Effects have complete dependency lists; an effect that only derives state from props is a computed value instead.
