import * as asu from "../src/asu";

const runs = 7;
const syntheticTagRepetitions = 2000;
const syntheticTags = "\\an8\\pos(10,20)\\fs40\\bord2\\shad0\\1c&H00FF00&\\blur1\\fscx120\\fnArial\\b1\\i0\\a5";

function bestTimeMs(action: () => void): number {
    action();
    let best = Infinity;
    for (let run = 0; run < runs; run++) {
        const start = performance.now();
        action();
        best = Math.min(best, performance.now() - start);
    }

    return best;
}

function benchSyntheticTags(): void {
    const text = syntheticTags.repeat(syntheticTagRepetitions);
    const tagCount = asu.parseTags(text, []).length;
    const ms = bestTimeMs(() => asu.parseTags(text, []));
    const microsecondsPerTag = (ms * 1000) / tagCount;
    console.log(`parseTags synthetic: ${tagCount} tags, ${ms.toFixed(2)} ms, ${microsecondsPerTag.toFixed(2)} µs/tag`);
}

async function benchFileContents(path: string): Promise<void> {
    const file = asu.parseASSFile(await Bun.file(path).text());
    const contents = (file?.events.lines ?? []).map((line) => line.content);
    const ms = bestTimeMs(() => contents.forEach((content) => asu.parseContent(content)));
    console.log(`parseContent ${path}: ${contents.length} lines, ${ms.toFixed(2)} ms`);
}

async function benchFileParse(path: string): Promise<void> {
    const text = await Bun.file(path).text();
    const ms = bestTimeMs(() => asu.parseASSFile(text));
    console.log(`parseASSFile ${path}: ${(text.length / 1024).toFixed(0)} KB, ${ms.toFixed(2)} ms`);
}

benchSyntheticTags();
await benchFileContents("test/karaoke.ass");
await benchFileContents("test/mix.ass");
await benchFileParse("test/parseFile.ass");
