# asu-regex-js

![jsr](https://jsr.io/badges/@fs-frost/asu)
![main](https://github.com/FS-Frost/asu-regex-js/actions/workflows/main.yml/badge.svg)

Parser to work with SubStation Alpha Subtitles (SSA/ASS) in TypeScript and JavaScript.

[Read the documentation](https://fs-frost.github.io/asu-regex-js/docs)

[Try the interactive playground](https://fs-frost.github.io/asu-regex-js)

## Installation

### Install using JSR (JavaScript Registry)

```sh
bunx jsr add @fs-frost/asu
```

For NPM, Yarn, etc., check out https://jsr.io/@fs-frost/asu.

### Install nightly bundles

Nightly bundles for Bun, Node and browser are available on [Bundles](https://fs-frost.github.io/asu-regex-js/bundles/).

## Examples

Check out the [tests](https://github.com/FS-Frost/asu-regex-js/blob/main/src/asu.test.ts) or the [playground](https://fs-frost.github.io/asu-regex-js) for more examples.

### Parse a dialogue

```ts
import * as asu from "@fs-frost/asu";

// Update font size from 32 to 16
const text = "Dialogue: 0,1:23:45.67,2:34:56.78,Chitanda,actor,12,23,34,fx,{\\pos(182,421)}LINE 1";

const line = asu.parseLine(text);
if (line == null) {
    console.error("invalid line");
    return;
}

line.style = "Oreki";
line.content = "Some {\\i1}other{\\i0} text";

console.log(asu.lineToString(line));
// Dialogue: 0,1:23:45.67,2:34:56.78,Oreki,actor,12,23,34,fx,Some {\i1}other{\i0} text
```

### Parse a file

`parseASSFile` returns `null` if any line is invalid. `tryParseASSFile` keeps the valid lines and reports the invalid ones:

```ts
import * as asu from "@fs-frost/asu";

const { file, diagnostics } = asu.tryParseASSFile(text);
for (const diagnostic of diagnostics) {
    console.warn(`line ${diagnostic.lineNumber} (${diagnostic.severity}): ${diagnostic.message}`);
}

console.log(file.events.lines.length);
```

Styles and events follow the `Format:` line of the file, so columns in another order (or SSA v4 `[V4 Styles]`) are read and written back in their original order.

### Set tag

```ts
import * as asu from "@fs-frost/asu";

// Update font size from 32 to 16
const text = "{\\be2\\fs32}Kirino-san";
const items = asu.parseContent(text);
asu.setFs(items, 16);

console.log(asu.contentsToString(items));
// {\be2\fs16}Kirino-san
```
### Find tag

```ts
import * as asu from "@fs-frost/asu";

// find blur
const text = "{\\blur2\\fs32}Kirino-san";
const items = asu.parseContent(text);
const tagBlur = asu.findBlur(items);
if (tagBlur == null) {
    console.error("blur not found");
    return;
}

tagBlur.value = 4;
console.log(asu.contentsToString(items));
// {\blur4\fs32}Kirino-san
```

`findX` helpers only search the first `{...}` block. To collect a tag from every block, use `findAllTags`:

```ts
import * as asu from "@fs-frost/asu";

const text = "{\\i1}Kirino{\\fnArial}-san{\\fnComic Sans}!";
const items = asu.parseContent(text);
const fonts = asu.findAllTags<asu.TagFn>(items, asu.TagName.fn);

console.log(fonts.map((tag) => tag.font));
// ["Arial", "Comic Sans"]

asu.removeAllTags(items, asu.TagName.fn);
console.log(asu.contentsToString(items));
// {\i1}Kirino{}-san{}!
```

### Create tag

```ts
import * as asu from "@fs-frost/asu";

// Create pos
const text = "{\\be2\\fs32}Kirino-san";
const items = asu.parseContent(text);
asu.setPos(items, -20, 67.9);

console.log(asu.contentsToString(items));
// {\be2\fs32\pos(-20,67.9)}Kirino-san
```

## Development

### Requirements

- [Bun (JavaScript runtime)](https://bun.sh/)

### Install JS dependencies
```sh
bun install
```

### Run checks

```sh
bun run check         # tests with coverage (95% per file), eslint and tsc
bun run bench         # parser performance
bun run bundle
bun run test:publish  # JSR dry-run
```

### Release

Bump the version in `jsr.json` and push to `main`. If CI passes, the new version is published to JSR and a `vX.Y.Z` tag with a GitHub release is created. Pushes without a new version publish nothing.

# Applications using Asu

- [Asu for SyncRajo Fansub](https://github.com/FS-Frost/asu-web)
- [Asu Playground](https://fs-frost.github.io/asu-regex-js)
