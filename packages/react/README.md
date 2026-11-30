# @antfabric/ui-react

A generic, themeable component kit for React: the web and the desktop (Tauri). Built on Radix, with standard component and part names (`Dialog`, `DialogContent`, `DialogTitle`) as shadcn's are, and styled with Tailwind v4 over the token variables from [`@antfabric/ui-core`](https://www.npmjs.com/package/@antfabric/ui-core). The look is a theme passed to the root; one part is restyled with `className`. The props match [`@antfabric/ui-react-native`](https://www.npmjs.com/package/@antfabric/ui-react-native)'s.

```bash
pnpm add @antfabric/ui-react @antfabric/ui-core lucide-react tailwindcss
```

Peers: `react` and `react-dom` 19.1 or later, `lucide-react`, and Tailwind v4 in your build. Radix, tailwind-merge and the rest ship as the kit's own dependencies.

Your Tailwind stylesheet compiles the kit's classes (the paths are relative to the stylesheet):

```css
@import "tailwindcss";
@import "@antfabric/ui-core/theme.css";
@source "../node_modules/@antfabric/ui-core/dist";
@source "../node_modules/@antfabric/ui-react/dist";
```

```tsx
import "@antfabric/ui-core/fonts.css";
import { AntFabricRoot, Button } from "@antfabric/ui-react";

export function App() {
  return (
    <AntFabricRoot platform="web" scheme="light">
      <Button onClick={() => {}}>Send invite</Button>
    </AntFabricRoot>
  );
}
```

## Entries

| Import | What it is |
|---|---|
| `@antfabric/ui-react` | the root, providers and the generic components |
| `@antfabric/ui-react/data` | charts, KPIs, panels and tables (brings recharts) |
| `@antfabric/ui-react/shell` | the app frame (`AppShell`, `NavRail`, `Sidebar`) and pictures of native surfaces |
| `@antfabric/ui-react/chat` | messages, threads and the composer |
| `@antfabric/ui-react/templates` | whole frames to start an app from: `WorkspaceShell` |

The packages are ES modules only, and every file starts with `"use client"`.

## Docs

- [Using AntFabric UI in an app](https://github.com/AntFabric/antfabric-ui/blob/main/CONSUMING.md): install, the stylesheet, the root, fonts, themes, classes, tokens and imports.
- [Coming from 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION-2.0.md), and [from 0.1 to 1.2](https://github.com/AntFabric/antfabric-ui/blob/main/MIGRATION.md).
- [Changelog](./CHANGELOG.md).

## License

MIT
