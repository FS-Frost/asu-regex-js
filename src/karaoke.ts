import { ContentItem, TagKf, TagName, calculateLineDurationInSeconds, contentsToString, type Line } from "./asu";
import { regexRomaji } from "./regex";

export function splitSyllabes(line: Line): void {
    type Syllabe = {
        text: string;
        durationInMs: number;
    };

    const syls: Syllabe[] = [];
    const words = line.content.split(" ");
    for (const [i, word] of words.entries()) {
        if (isRomajiWord(word)) {
            const matches = word.matchAll(regexRomaji);
            for (const match of matches) {
                syls.push({
                    text: match[1] ?? "",
                    durationInMs: 0,
                });
            }
        } else {
            syls.push({
                text: word,
                durationInMs: 0,
            });
        }

        const isLastWord = i == words.length - 1;
        const previousSyllable = syls.at(-1);
        if (!isLastWord && previousSyllable != null) {
            previousSyllable.text += " ";
        }
    }

    const lastSyllable = syls.at(-1);
    if (lastSyllable == null) {
        return;
    }

    const lineDurationInSeconds = calculateLineDurationInSeconds(line);
    const sylDurationInMs = Math.floor(Math.round((lineDurationInSeconds * 100 / syls.length)));
    const karaokeDurationInMs = syls.length * sylDurationInMs;
    for (const syl of syls) {
        syl.durationInMs = sylDurationInMs;
    }

    const karaokeDurationMatchesLineDuration = karaokeDurationInMs === lineDurationInSeconds * 100;
    if (!karaokeDurationMatchesLineDuration) {
        const lineDurationInMs = lineDurationInSeconds * 100;
        const deltaInMs = lineDurationInMs - karaokeDurationInMs;
        lastSyllable.durationInMs += deltaInMs;
    }

    const items: ContentItem[] = [];
    for (const syl of syls) {
        items.push(
            {
                name: "effect",
                tags: [
                    {
                        name: TagName.kf,
                        value: syl.durationInMs,
                    } satisfies TagKf
                ],
            },
            {
                name: "text",
                value: syl.text,
            },
        );
    }

    line.content = contentsToString(items);
}

export function isRomajiWord(word: string): boolean {
    let expectedMatchIndex = 0;
    for (const match of word.matchAll(regexRomaji)) {
        if (match.index !== expectedMatchIndex) {
            return false;
        }

        expectedMatchIndex += match[0].length;
    }

    return expectedMatchIndex === word.length;
}
