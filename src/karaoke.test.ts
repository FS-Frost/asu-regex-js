import { expect, test } from "bun:test";
import { isRomajiWord, splitSyllabes } from "./karaoke";
import { generateDefaultLine, lineToString } from "./asu";

test("karaoke: word is romaji", () => {
    const text = "tairyoku";
    const result = isRomajiWord(text);
    expect(result).toBeTrue();
});

test("karaoke: word is not romaji", () => {
    const text = "ueh";
    const result = isRomajiWord(text);
    expect(result).toBeFalse();
});

test("karaoke: word with a non-romaji prefix is not romaji", () => {
    expect(isRomajiWord("xka")).toBeFalse();
    expect(isRomajiWord("ka!")).toBeTrue();
});

test("karaoke: split syllabes with a leading space", () => {
    const line = generateDefaultLine();
    line.content = " ka";
    splitSyllabes(line);
    expect(line.content).toEqual("{\\kf500}ka");
});

test("karaoke: split syllabes of empty content keeps the line", () => {
    const line = generateDefaultLine();
    line.content = "";
    splitSyllabes(line);
    expect(line.content).toEqual("");
});

test("karaoke: split syllabes with non-romaji words", () => {
    const expectedText = "Dialogue: 0,0:00:00.00,0:00:05.00,Default,,0,0,0,,{\\kf167}ueh {\\kf167}ta{\\kf166}i";
    const line = generateDefaultLine();
    line.content = "ueh tai";
    splitSyllabes(line);
    expect(lineToString(line)).toEqual(expectedText);
});

test("karaoke: split syllabes evenly", () => {
    const expectedText = "Dialogue: 0,0:00:00.00,0:00:05.00,Default,,0,0,0,,{\\kf100}ko{\\kf100}re {\\kf100}ka{\\kf100}ra {\\kf100}da!";
    const line = generateDefaultLine();
    line.content = "kore kara da!";
    splitSyllabes(line);
    expect(lineToString(line)).toEqual(expectedText);
});

test("karaoke: split syllabes unevenly", () => {
    const expectedText = "Dialogue: 0,0:00:00.00,0:00:05.00,Default,,0,0,0,,{\\kf71}ko{\\kf71}re {\\kf71}ka{\\kf71}ra {\\kf71}da! {\\kf71}t{\\kf74}te";
    const line = generateDefaultLine();
    line.content = "kore kara da! tte";
    splitSyllabes(line);
    expect(lineToString(line)).toEqual(expectedText);
});

test("karaoke: tsudzuki", () => {
    const expectedText = "Dialogue: 0,0:00:00.00,0:00:05.00,Default,,0,0,0,,{\\kf71}tsu{\\kf71}dzu{\\kf71}ki {\\kf71}ko{\\kf71}re {\\kf71}da {\\kf74}wa";
    const line = generateDefaultLine();
    line.content = "tsudzuki kore da wa";
    splitSyllabes(line);
    expect(lineToString(line)).toEqual(expectedText);
});
