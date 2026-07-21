# Graph Report - .  (2026-07-14)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 277 nodes · 330 edges · 24 communities (20 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `91f7e40d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- dependencies
- Layout.tsx
- react
- compilerOptions
- SignIn.tsx
- devDependencies
- compilerOptions
- components.json
- package.json
- plugins
- tsconfig.json
- vendor.routes.tsx
- supabase.ts
- admin.routes.tsx
- auth.routes.tsx

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 21 edges
2. `react` - 16 edges
3. `compilerOptions` - 15 edges
4. `cn()` - 14 edges
5. `tailwind` - 6 edges
6. `scripts` - 6 edges
7. `Input` - 5 edges
8. `plugins` - 4 edges
9. `aliases` - 4 edges
10. `rules` - 3 edges

## Surprising Connections (you probably didn't know these)
- `useFormField()` --references--> `react`  [EXTRACTED]
  src/components/ui/form.tsx → package.json
- `Layout()` --indirect_call--> `Home()`  [INFERRED]
  src/components/shared/Layout.tsx → src/pages/Home.tsx
- `DialogHeader()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DialogFooter()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dialog.tsx → src/lib/utils.ts
- `DropdownMenuShortcut()` --calls--> `cn()`  [EXTRACTED]
  src/components/ui/dropdown-menu.tsx → src/lib/utils.ts

## Import Cycles
- None detected.

## Communities (24 total, 4 thin omitted)

### Community 0 - "dependencies"
Cohesion: 0.04
Nodes (45): axios, class-variance-authority, clsx, framer-motion, @hookform/resolvers, lucide-react, dependencies, axios (+37 more)

### Community 1 - "Layout.tsx"
Cohesion: 0.07
Nodes (35): Layout(), Avatar, AvatarFallback, AvatarImage, Button, ButtonProps, buttonVariants, DialogContent (+27 more)

### Community 2 - "react"
Cohesion: 0.10
Nodes (21): react, App(), queryClient, Checkbox, Input, initialState, Theme, ThemeProvider() (+13 more)

### Community 3 - "compilerOptions"
Cohesion: 0.07
Nodes (27): DOM, vite/client, compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, baseUrl, erasableSyntaxOnly, ignoreDeprecations (+19 more)

### Community 4 - "SignIn.tsx"
Cohesion: 0.12
Nodes (20): react, react, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle (+12 more)

### Community 5 - "devDependencies"
Cohesion: 0.10
Nodes (21): autoprefixer, oxlint, devDependencies, autoprefixer, oxlint, postcss, tailwindcss, @types/node (+13 more)

### Community 6 - "compilerOptions"
Cohesion: 0.10
Nodes (19): node, vite.config.ts, compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection (+11 more)

### Community 7 - "components.json"
Cohesion: 0.13
Nodes (14): aliases, components, ui, utils, rsc, $schema, style, tailwind (+6 more)

### Community 8 - "package.json"
Cohesion: 0.18
Nodes (10): name, private, scripts, build, dev, graphify, lint, preview (+2 more)

### Community 9 - "plugins"
Cohesion: 0.22
Nodes (8): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema, oxc, typescript, warn

### Community 10 - "tsconfig.json"
Cohesion: 0.25
Nodes (7): compilerOptions, baseUrl, paths, files, ./src/*, @/*, references

## Knowledge Gaps
- **134 isolated node(s):** `$schema`, `typescript`, `oxc`, `react/rules-of-hooks`, `warn` (+129 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `dependencies` to `package.json`, `SignIn.tsx`?**
  _High betweenness centrality (0.276) - this node is a cross-community bridge._
- **Why does `react` connect `SignIn.tsx` to `dependencies`?**
  _High betweenness centrality (0.218) - this node is a cross-community bridge._
- **What connects `$schema`, `typescript`, `oxc` to the rest of the system?**
  _134 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.044444444444444446 - nodes in this community are weakly interconnected._
- **Should `Layout.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.07188160676532769 - nodes in this community are weakly interconnected._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.10344827586206896 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._