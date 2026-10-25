import { expect, test } from "bun:test";
import * as asu from "../asu";

test("parse tag be", () => {
    const text = "\\be2";
    const tags: asu.Tags[] = [];
    const result = asu.parseTags(text, tags);
    expect(result).toEqual([
        {
            name: asu.TagName.be,
            value: 2,
        } satisfies asu.TagBe,
    ]);
});

test("parse tag r without style", () => {
    const tags = asu.parseTags("\\r\\fs20", []);
    expect(tags).toEqual([
        {
            name: asu.TagName.r,
            style: "",
        } satisfies asu.TagR,
        {
            name: asu.TagName.fs,
            value: 20,
        } satisfies asu.TagFs,
    ]);
    expect(asu.contentsToString(asu.tagsToItems(tags))).toEqual("{\\r\\fs20}");
});

test("parse many tags without stack overflow", () => {
    const tagCount = 20000;
    const tags = asu.parseTags("\\b1".repeat(tagCount), []);
    expect(tags.length).toEqual(tagCount);
    expect(tags.every((tag) => tag.name === asu.TagName.b)).toBeTrue();
});

test("parse tag t keeps order with surrounding tags and text", () => {
    const tags = asu.parseTags("\\fs20\\t(0,500,\\fs40\\bord2)Kirino\\b1", []);
    expect(tags).toEqual([
        {
            name: asu.TagName.fs,
            value: 20,
        } satisfies asu.TagFs,
        {
            name: asu.TagName.t,
            t1: 0,
            t2: 500,
            accel: null,
            tags: [
                {
                    name: asu.TagName.fs,
                    value: 40,
                } satisfies asu.TagFs,
                {
                    name: asu.TagName.bord,
                    value: 2,
                } satisfies asu.TagBord,
            ],
        } satisfies asu.TagT,
        {
            name: asu.TagName.text,
            value: "Kirino",
        } satisfies asu.TagText,
        {
            name: asu.TagName.b,
            value: 1,
        } satisfies asu.TagB,
    ]);
});

test("parse tags keeps lone backslash as unknown tag", () => {
    const text = "\\\\b1";
    const tags = asu.parseTags(text, []);
    expect(tags).toEqual([
        {
            name: asu.TagName.unknown,
            value: "\\",
        } satisfies asu.TagUnknown,
        {
            name: asu.TagName.b,
            value: 1,
        } satisfies asu.TagB,
    ]);
    expect(asu.contentsToString(asu.tagsToItems(tags))).toEqual(`{${text}}`);
});

test("parse tags keeps trailing lone backslash", () => {
    const text = "\\b1\\";
    const tags = asu.parseTags(text, []);
    expect(tags.at(-1)).toEqual({
        name: asu.TagName.unknown,
        value: "\\",
    } satisfies asu.TagUnknown);
    expect(asu.contentsToString(asu.tagsToItems(tags))).toEqual(`{${text}}`);
});

test("parse tags picks longest matching tag name", () => {
    const cases: [string, asu.TagName][] = [
        ["\\fs20", asu.TagName.fs],
        ["\\fscx120", asu.TagName.fscx],
        ["\\fscy80", asu.TagName.fscy],
        ["\\fsp2", asu.TagName.fsp],
        ["\\fad(1,2)", asu.TagName.fad],
        ["\\fade(255,0,255,0,100,200,300)", asu.TagName.fade],
        ["\\fr10", asu.TagName.fr],
        ["\\frx10", asu.TagName.frx],
        ["\\b1", asu.TagName.b],
        ["\\be1", asu.TagName.be],
        ["\\blur1", asu.TagName.blur],
        ["\\bord1", asu.TagName.bord],
        ["\\p1", asu.TagName.p],
        ["\\pbo2", asu.TagName.pbo],
        ["\\pos(1,2)", asu.TagName.pos],
        ["\\k10", asu.TagName.kLowerCase],
        ["\\kf10", asu.TagName.kf],
        ["\\ko10", asu.TagName.ko],
        ["\\K10", asu.TagName.kUpperCase],
        ["\\i1", asu.TagName.i],
        ["\\iclip(1,2,3,4)", asu.TagName.iclip],
        ["\\c&H00FF00&", asu.TagName.color],
        ["\\clip(1,2,3,4)", asu.TagName.clip],
        ["\\a5", asu.TagName.a],
        ["\\an8", asu.TagName.an],
        ["\\alpha&H00&", asu.TagName.alpha],
        ["\\s1", asu.TagName.s],
        ["\\shad2", asu.TagName.shad],
        ["\\fs", asu.TagName.unknown],
        ["\\fscxabc", asu.TagName.unknown],
        ["\\zzz", asu.TagName.unknown],
    ];

    for (const [text, expectedName] of cases) {
        const tags = asu.parseTags(text, []);
        expect({ text, names: tags.map((tag) => tag.name) }).toEqual({ text, names: [expectedName] });
    }
});

test("parse color tags with short hex and optional trailing ampersand", () => {
    const cases: [string, asu.Tags][] = [
        ["\\c&HFF&", { name: asu.TagName.color, blue: 0, green: 0, red: 255 }],
        ["\\c&HA0A0A&", { name: asu.TagName.color, blue: 10, green: 10, red: 10 }],
        ["\\1c&HFF0000", { name: asu.TagName.color1, blue: 255, green: 0, red: 0 }],
        ["\\2c&HFF00", { name: asu.TagName.color2, blue: 0, green: 255, red: 0 }],
        ["\\3c&HFF&", { name: asu.TagName.color3, blue: 0, green: 0, red: 255 }],
        ["\\4c&H112233&", { name: asu.TagName.color4, blue: 17, green: 34, red: 51 }],
    ];

    for (const [text, expectedTag] of cases) {
        expect({ text, tags: asu.parseTags(text, []) }).toEqual({ text, tags: [expectedTag] });
    }
});

test("parse color with more than six hex digits as unknown", () => {
    const tags = asu.parseTags("\\1c&H1234567&", []);
    expect(tags.map((tag) => tag.name)).toEqual([asu.TagName.unknown]);
    expect(asu.contentsToString(asu.tagsToItems(tags))).toEqual("{\\1c&H1234567&}");
});

test("parse tag t wrapper parses the transform and the rest", () => {
    const text = "\\t(0,500,\\fs40)\\b1";
    const matchTagT = text.match(/^\\t\((?<arg1>[^,]+),(?<arg2>[^,]+),(?<tags>\\fs40)\)/);
    if (matchTagT == null) {
        throw new Error("transform not matched");
    }

    const tags = asu.parseTagT(text, [], "t(0,500,\\fs40)\\b1", matchTagT);
    expect(tags.map((tag) => tag.name)).toEqual([asu.TagName.t, asu.TagName.b]);
});

test("parse tag t wrapper skips non transform sources", () => {
    const text = "\\t(\\fs40)\\b1";
    const matchTagT = text.match(/^\\t\((?<tags>\\fs40)\)/);
    if (matchTagT == null) {
        throw new Error("transform not matched");
    }

    const tags = asu.parseTagT(text, [], "b1", matchTagT);
    expect(tags.map((tag) => tag.name)).toEqual([asu.TagName.b]);
});

test("tag to string", () => {
    type Case = {
        tag: asu.Tags,
        extectedText: string,
    };

    const cases: Case[] = [
        {
            tag: {
                name: asu.TagName.fs,
                value: 12,
            } satisfies asu.TagFs,
            extectedText: "\\fs12",
        },
        {
            tag: {
                name: asu.TagName.move,
                x1: 1,
                y1: 2,
                x2: 3,
                y2: 4,
                t1: 10,
                t2: 20
            } satisfies asu.TagMove,
            extectedText: "\\move(1,2,3,4,10,20)",
        },
    ];

    for (const testCase of cases) {
        const actualText = asu.tagToString(testCase.tag);
        expect(actualText).toEqual(testCase.extectedText);
    }
});