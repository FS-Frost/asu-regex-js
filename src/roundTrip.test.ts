import { expect, test } from "bun:test";
import fc from "fast-check";
import * as asu from "./asu";
import { defaultStylesFormat } from "./assFile/format";

const decimal = fc.integer({ min: -100000, max: 100000 }).map((value) => value / 100);
const positiveDecimal = fc.integer({ min: 0, max: 100000 }).map((value) => value / 100);
const colorChannel = fc.integer({ min: 0, max: 255 });
const hexByte = colorChannel.map((value) => value.toString(16).padStart(2, "0").toUpperCase());
const fontName = fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ]{0,15}$/);
const styleName = fc.stringMatching(/^[A-Za-z0-9 ]{0,15}$/);

const singleValueTagNames = [
    asu.TagName.a, asu.TagName.an, asu.TagName.b, asu.TagName.be, asu.TagName.blur, asu.TagName.bord,
    asu.TagName.xbord, asu.TagName.ybord, asu.TagName.shad, asu.TagName.xshad, asu.TagName.yshad,
    asu.TagName.fax, asu.TagName.fay, asu.TagName.fr, asu.TagName.frx, asu.TagName.fry, asu.TagName.frz,
    asu.TagName.fs, asu.TagName.fscx, asu.TagName.fscy, asu.TagName.fsp, asu.TagName.kLowerCase,
    asu.TagName.kUpperCase, asu.TagName.kf, asu.TagName.ko, asu.TagName.p, asu.TagName.pbo, asu.TagName.q,
    asu.TagName.s, asu.TagName.u,
];

const colorTagNames = [asu.TagName.color, asu.TagName.color1, asu.TagName.color2, asu.TagName.color3, asu.TagName.color4];

const alphaTagNames = [asu.TagName.alpha, asu.TagName.alpha1, asu.TagName.alpha2, asu.TagName.alpha3, asu.TagName.alpha4];

const singleValueTag = fc.record({
    name: fc.constantFrom(...singleValueTagNames),
    value: decimal,
}) as fc.Arbitrary<asu.Tags>;

const italicTag = fc.record({
    name: fc.constant(asu.TagName.i),
    value: fc.constantFrom(0, 1),
}) as fc.Arbitrary<asu.Tags>;

const colorTag = fc.record({
    name: fc.constantFrom(...colorTagNames),
    blue: colorChannel,
    green: colorChannel,
    red: colorChannel,
}) as fc.Arbitrary<asu.Tags>;

const alphaTag = fc.record({
    name: fc.constantFrom(...alphaTagNames),
    value: hexByte.map((hex) => `&H${hex}&`),
}) as fc.Arbitrary<asu.Tags>;

const pointTag = fc.record({
    name: fc.constantFrom(asu.TagName.pos, asu.TagName.org),
    x: decimal,
    y: decimal,
}) as fc.Arbitrary<asu.Tags>;

const moveTag = fc.oneof(
    fc.record({ x1: decimal, y1: decimal, x2: decimal, y2: decimal, t1: fc.constant(null), t2: fc.constant(null) }),
    fc.record({ x1: decimal, y1: decimal, x2: decimal, y2: decimal, t1: positiveDecimal, t2: positiveDecimal }),
).map((move): asu.TagMove => ({ name: asu.TagName.move, ...move }));

const fadTag = fc.record({ in: positiveDecimal, out: positiveDecimal })
    .map((fad): asu.TagFad => ({ name: asu.TagName.fad, ...fad }));

const fadeTag = fc.record({
    alpha1: colorChannel, alpha2: colorChannel, alpha3: colorChannel,
    t1: positiveDecimal, t2: positiveDecimal, t3: positiveDecimal, t4: positiveDecimal,
}).map((fade): asu.TagFade => ({ name: asu.TagName.fade, ...fade }));

const clipRectTag = fc.record({
    name: fc.constantFrom(asu.TagName.clip, asu.TagName.iclip),
    type: fc.constant("rect"),
    x1: decimal, y1: decimal, x2: decimal, y2: decimal,
}) as fc.Arbitrary<asu.Tags>;

const drawingCommands = fc.tuple(fc.nat(500), fc.nat(500), fc.nat(500), fc.nat(500))
    .map(([x1, y1, x2, y2]) => `m ${x1} ${y1} l ${x2} ${y2}`);

const clipVectorTag = fc.record({
    name: fc.constantFrom(asu.TagName.clip, asu.TagName.iclip),
    type: fc.constant("vector"),
    scale: fc.option(fc.integer({ min: 1, max: 4 }), { nil: null }),
    commands: drawingCommands,
}) as fc.Arbitrary<asu.Tags>;

const textValueTag = fc.oneof(
    fontName.map((font): asu.TagFn => ({ name: asu.TagName.fn, font })),
    styleName.map((style): asu.TagR => ({ name: asu.TagName.r, style })),
    fc.nat(255).map((encodingId): asu.TagFe => ({ name: asu.TagName.fe, encodingId })),
);

const transformableTag = fc.oneof(singleValueTag, italicTag, colorTag, pointTag, clipRectTag);

const transformTag = fc.record({
    timing: fc.constantFrom("none", "accel", "times", "timesAndAccel"),
    t1: fc.nat(10000),
    t2: fc.nat(10000),
    accel: positiveDecimal,
    tags: fc.array(transformableTag, { minLength: 1, maxLength: 4 }),
}).map(({ timing, t1, t2, accel, tags }): asu.TagT => ({
    name: asu.TagName.t,
    t1: timing === "times" || timing === "timesAndAccel" ? t1 : null,
    t2: timing === "times" || timing === "timesAndAccel" ? t2 : null,
    accel: timing === "accel" || timing === "timesAndAccel" ? accel : null,
    tags: tags,
}));

const anyTag = fc.oneof(
    singleValueTag, italicTag, colorTag, alphaTag, pointTag, moveTag, fadTag, fadeTag,
    clipRectTag, clipVectorTag, textValueTag, transformTag,
);

const assLikeText = fc.string({
    unit: fc.constantFrom("{", "}", "\\", "(", ")", ",", "&", "H", "0", "1", "9", "f", "s", "c", "b", "t", "p", "o", "a", "m", " ", "-", "."),
    maxLength: 60,
});

const lineField = fc.stringMatching(/^[ -+\--~]{0,12}$/);
const lineContent = fc.stringMatching(/^[ -~]{0,40}$/);
const time = fc.record({
    hours: fc.integer({ min: 0, max: 8 }),
    minutes: fc.integer({ min: 0, max: 59 }),
    seconds: fc.integer({ min: 0, max: 5999 }).map((value) => value / 100),
});

const line = fc.record({
    type: fc.constantFrom(asu.LINE_TYPE_DIALOGUE, asu.LINE_TYPE_COMMENT),
    layer: fc.nat(100),
    start: time,
    end: time,
    style: lineField,
    actor: lineField,
    marginLeft: fc.nat(999),
    marginRight: fc.nat(999),
    marginVertical: fc.nat(999),
    effect: lineField,
    content: lineContent,
}) as fc.Arbitrary<asu.Line>;

function reparseContent(text: string): string {
    return asu.contentsToString(asu.parseContent(text));
}

test("round trip: generated tags survive stringify and parse", () => {
    fc.assert(fc.property(fc.array(anyTag, { minLength: 1, maxLength: 8 }), (tags) => {
        const text = asu.contentEffectToString({ name: "effect", tags: tags });
        expect(asu.parseTags(text, [])).toEqual(tags);
    }));
});

test("round trip: parsing and stringifying content is idempotent", () => {
    fc.assert(fc.property(assLikeText, (text) => {
        const once = reparseContent(text);
        expect(reparseContent(once)).toEqual(once);
    }));
});

test("round trip: generated lines survive stringify and parse", () => {
    fc.assert(fc.property(line, (generatedLine) => {
        const text = asu.lineToString(structuredClone(generatedLine));
        expect(asu.parseLine(text)).toEqual(generatedLine);
    }));
});

test("round trip: styles in any field order are written back unchanged", () => {
    const defaultFields = defaultStylesFormat.split(", ");
    const values = "Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,-1,0,0,0,100,100,-1.5,0,1,2,2,8,10,10,10,1".split(",");
    const valueByField = new Map(defaultFields.map((field, index) => [field, values[index] ?? ""]));

    fc.assert(fc.property(fc.shuffledSubarray(defaultFields, { minLength: defaultFields.length }), (fields) => {
        const text = [
            "[V4+ Styles]",
            `Format: ${fields.join(", ")}`,
            `Style: ${fields.map((field) => valueByField.get(field)).join(",")}`,
        ].join("\n");

        const { file, diagnostics } = asu.tryParseASSFile(text);
        expect(diagnostics).toEqual([]);
        expect(asu.sectionStylesToString(file.styles)).toEqual(text);
    }));
});
