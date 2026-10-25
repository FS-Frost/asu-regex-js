# Agent Instructions

## Commands
- **Test**: `bun test` (tests are co-located in `src/**/*.test.ts` and use `bun:test`, not Jest/Vitest).
- **Lint**: `bun run lint` (uses eslint).
- **Typecheck**: `bun run typecheck` (`tsc --noEmit`, with `strict` and `noUncheckedIndexedAccess`).
- **Check**: `bun run check` (tests with coverage, then lint, then typecheck). `bunfig.toml` enforces 95% line and function coverage **per file**, so a new file without tests fails the check.
- **Bench**: `bun run bench` (`bench/parse.bench.ts`; prints per-tag cost and parse times of the files in `test/`). Run it before and after touching the tag parser.
- **Build**: `bun run bundle` (runs `build.ts` which uses Bun's bundler and `dts-bundle-generator`).
- **Docs**: `bun docs` (generates typedoc into `examples/docs`).
- **Publish dry-run**: `bun run test:publish`. On Windows it fails when the repository path contains spaces (a bug in the `jsr` CLI); run the downloaded `deno.exe publish --dry-run --allow-dirty` from `node_modules/jsr/.download` instead. CI runs it on Linux.

## Release
- **Version source**: `jsr.json` is the only place with the version; `package.json` has none.
- **Published files**: `jsr.json` `publish.include` limits the package to `src/**/*.ts` (without tests), `README.md` and `LICENSE`.
- **Flow**: bumping the version in `jsr.json` and pushing to `main` is the release. When the `check` job passes, the `release` job publishes that version to JSR if it is not there yet, then creates the tag `vX.Y.Z` and a GitHub release with generated notes if the tag does not exist. Each step checks its own state, so re-running is safe and a manually pushed tag is not duplicated. Pushes without a new version publish nothing. JSR versions are immutable: only bump the version when the code is ready.
- **Commits**: use Conventional Commits (`feat:`, `fix:`, `perf:`, `refactor:`, `test:`, `docs:`, `ci:`, `chore:`) so the generated release notes read well.
- **CI**: `.github/workflows/main.yml` has three jobs: `check` (pushes and PRs), then `deploy` (GitHub Pages) and `release` on pushes to `main`. Bun is pinned to the same version in every job; update it deliberately.

## Repository Quirks & Architecture
- **GitHub Pages Root (`examples/`)**: The `examples` directory serves as the root for GitHub Pages. It contains the interactive playground (`app.js`, `index.html`), the bundled library artifacts (`examples/build`), and the generated documentation (`examples/docs`). Do not remove or ignore this folder when dealing with outputs.
- **Entrypoint**: `src/asu.ts` is the main export used for bundling and publishing via JSR (`jsr.json`).
- **Regex Patterns**: The library uses `magic-regexp` for all regex patterns (see `src/regex.ts`). Modify patterns there using the fluent API rather than writing raw regex strings inline. Export them explicitly using `as RegExp` to avoid strict TypeScript inference issues downstream during the declaration file bundling. The only remaining inline regex is the style pattern in `parseStyle` (`src/assFile/assFile.ts`), pending migration. A `magic-regexp` match is typed with its exact group count, so check it with `match == null`, not `match.length === 0`.
- **Agent Instructions**: `CLAUDE.md` only imports this file; keep the instructions here.
- **Platform Compatibility**: The build targets `browser`, `bun`, and `node`. Avoid introducing environment-specific dependencies (like Node's `fs` or `path`) into the core parser logic.
- **Tag Parsing Loop**: `parseTags` (`src/tags/parse.ts`) is an iterative loop over `parseLeadingTag` (`\t` → text → unit tag). Do not reintroduce per-tag recursion; only `\t` subtags recurse, one level deep. A 20k-tag stress test guards against stack overflow.
- **Anchored Leading Regexes**: The loop consumes each match's length from the start of the remaining text, so every regex used there must be anchored at the start: each exported tag regex (`createRegExp(reX.at.lineStart())`), `regexUnknown`, `regexTagT` and `regexText`. An unanchored regex matches further ahead and misaligns the tags. Keep the raw `reX` inputs unanchored, because `unitTags` composes them to delimit `\t(...)`.
- **Tag Registry**: `src/tags/registry.ts` is the single description of each tag. Every entry is a `defineTagParser<TagX>({ name, regex, parse, stringify? })`; `stringify` defaults to `\name` + `value`, so only tags with another shape declare it. `TagName` values are the literal ASS tag names. `src/content/stringify.ts` looks the tag up by name and only handles `\t`, text and unknown itself.
- **Tag Dispatch by Name**: `findTagParserCandidates` groups parsers by first letter and orders them longest name first, so `\fscx` is tried before `\fs` and `\fade` before `\fad`. The parser only runs the regexes whose name is a prefix of the text, then falls back to `TagUnknown`.
- **Adding a Tag**: add its type and `TagName` in `types.ts`, its `reX`/`regexX` in `regex.ts` (and `reX` in `unitTags` so it works inside `\t(...)`), its `defineTagParser` entry, and its `findX`/`setX` wrappers. `registry.test.ts` fails if a `TagName` has no parser, `findX` or `setX`.
- **magic-regexp Groups**: `groupedAs` on a quantified alternation puts the group inside the quantifier (`(?<g>a|b){1,6}` captures one character). Quantify a single `charIn(...)` class instead, and print `regex.source` when in doubt.
- **Colors**: color tags accept 1 to 6 hex digits (`\c&HFF&` is red, as in the specification) and an optional trailing `&`; `colorBGRFromHex` pads with leading zeros. Stringify always writes 6 digits.
- **Unknown Tags Round-Trip**: `reUnknown` also accepts a lone `\`, which becomes a `TagUnknown`. Unrecognized input must survive `parse` → `stringify` unchanged.
- **Finding Tags**: `findX`, `setX` and `removeTag` only work on the first `{...}` effect block (the overrides at the start of the line). Use `findAllTags<T>(items, TagName)` and `removeAllTags(items, TagName)` to work across every block.
- **File Diagnostics**: `tryParseASSFile` collects `ParseDiagnostic`s and keeps parsing; `parseASSFile` returns `null` if any diagnostic is an error. The parser never writes to the console.
- **Format Lines**: styles and events follow the file's `Format:` line through `src/assFile/format.ts`. When the format equals the default the line is passed through untouched; otherwise values are reordered into the default order (missing fields get defaults) before `parseStyle`/`parseLine`, and reordered back on output.
- **BOM Handling**: Write the BOM as the escape `"\uFEFF"`, never as the invisible literal character. Some editing tools turn the escape into the literal character, so check the bytes after editing that line.
- **ASS Specification**: The reference specification is provided locally in `ASS File Format Specification.html`. Always refer to it when interpreting or adding support for new SSA/ASS features to avoid guessing the syntax.

## Zod & Enums
- **Validating String Enums**: For string enums, follow the pattern established in `src/assFile/encoding.ts` and `src/drawing/types.ts`: Define the native enum, create a Zod schema using `z.nativeEnum(YourEnum)`, and export both. Use `.safeParse()` to avoid explicit type assertions (`as Type`) when parsing raw strings.

## Code Style & Documentation
- **Self-Documenting Code**: Avoid JSDoc, function annotations, and inline comments. Use descriptive names for variables and functions.
- **Explicit Logic**: Refactor complex logic into small, focused, and well-named functions. The code itself is the documentation.
- **Maintain Consistency**: Follow the existing patterns in the codebase where logic flow and naming convey intent without prose.
