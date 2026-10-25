import { expect, test } from "bun:test";
import { parseASSFile } from "./assFile";
import { Alignments } from "./alignment";
import { Encodings } from "./encoding";

test("assFile: parse ass file", async () => {
    const text = await Bun.file("test/parseFile.ass").text();
    const assFile = parseASSFile(text);
    expect(assFile).not.toBeNull();
    if (assFile == null) {
        throw "null ass file";
    }

    // await Bun.write("temp/file.json", JSON.stringify(assFile));
    // await Bun.write("temp/file.ass", ASSFileToString(assFile));

    expect(assFile.scriptInfo.comments.length).toEqual(2);
    expect(assFile.scriptInfo.properties.size).toEqual(14);

    expect(assFile.aegisubProjectGarbage.comments.length).toEqual(0);
    expect(assFile.aegisubProjectGarbage.properties.size).toEqual(6);

    expect(assFile.styles.styles.length).toEqual(1);

    expect(assFile.styles.styles[0]).toEqual({
        name: "Default",
        fontName: "Arial",
        fontSize: 20,
        primaryAlpha: "00",
        primaryColor: "FFFFFF",
        secondaryAlpha: "00",
        secondaryColor: "0000FF",
        outlineAlpha: "00",
        outlineColor: "000000",
        backAlpha: "00",
        backColor: "000000",
        bold: 0,
        italic: 0,
        underline: 0,
        strikeOut: 0,
        scaleX: 100,
        scaleY: 100,
        spacing: 0,
        angle: 0,
        borderStyle: 1,
        outline: 2,
        shadow: 2,
        alignment: Alignments.DOWN_CENTER,
        marginLeft: 10,
        marginRight: 10,
        marginVertical: 10,
        encoding: Encodings.DEFAULT,
    });

    expect(assFile.fonts.files.length).toEqual(3);
    expect(assFile.graphics.files.length).toEqual(2);
    expect(assFile.events.lines.length).toEqual(5);
    expect(assFile.extraData.data.length).toEqual(1);
});

test("assFile: parse karaoke file", async () => {
    const text = await Bun.file("test/karaoke.ass").text();
    const assFile = parseASSFile(text);
    expect(assFile).not.toBeNull();
    if (assFile == null) {
        throw "null ass file";
    }

    expect(assFile.scriptInfo.comments.length).toEqual(3);
    expect(assFile.scriptInfo.properties.size).toEqual(11);

    expect(assFile.aegisubProjectGarbage.comments.length).toEqual(0);
    expect(assFile.aegisubProjectGarbage.properties.size).toEqual(0);

    expect(assFile.styles.styles.length).toEqual(4);
    expect(assFile.fonts.files.length).toEqual(0);
    expect(assFile.graphics.files.length).toEqual(0);
    expect(assFile.events.lines.length).toEqual(62);
    expect(assFile.extraData.data.length).toEqual(0);
});

test("assFile: parse mix file", async () => {
    const text = await Bun.file("test/mix.ass").text();
    const assFile = parseASSFile(text);
    expect(assFile).not.toBeNull();
    if (assFile == null) {
        throw "null ass file";
    }

    expect(assFile.scriptInfo.comments.length).toEqual(3);
    expect(assFile.scriptInfo.properties.size).toEqual(15);

    expect(assFile.aegisubProjectGarbage.comments.length).toEqual(0);
    expect(assFile.aegisubProjectGarbage.properties.size).toEqual(0);

    expect(assFile.styles.styles.length).toEqual(7);
    expect(assFile.fonts.files.length).toEqual(0);
    expect(assFile.graphics.files.length).toEqual(0);
    expect(assFile.events.lines.length).toEqual(88);
    expect(assFile.extraData.data.length).toEqual(0);
});

import * as asu from "../asu";
test("assFile: ASSFileToString and full parse", () => {
    const defaultAss = asu.generateDefaultASSFile();
    defaultAss.aegisubProjectGarbage.comments.push("Project garbage comment");
    defaultAss.aegisubProjectGarbage.properties.set("Automation Scripts", "1");
    defaultAss.scriptInfo.comments.push("Script info comment");
    defaultAss.fonts.files.push({ name: "font.ttf", data: ["fontdata1", "fontdata2"] });
    defaultAss.fonts.files.push({ name: "font2.ttf", data: ["fontdata3"] });
    defaultAss.graphics.files.push({ name: "graphic.png", data: ["graphicdata1"] });
    defaultAss.graphics.files.push({ name: "graphic2.png", data: ["graphicdata2"] });
    defaultAss.extraData.data.push("extradata1");

    const text = asu.ASSFileToString(defaultAss);
    expect(text).toContain("Script info comment");
    expect(text).toContain("Project garbage comment");
    expect(text).toContain("font.ttf");

    const parsed = asu.parseASSFile(text);
    expect(parsed).not.toBeNull();
    expect(parsed?.aegisubProjectGarbage.comments).toContain("Project garbage comment");
    expect(parsed?.scriptInfo.comments).toContain("Script info comment");
    expect(parsed?.fonts.files[0]?.name).toBe("font.ttf");
    expect(parsed?.fonts.files[0]?.data).toContain("fontdata1");
    expect(parsed?.graphics.files[0]?.name).toBe("graphic.png");
    expect(parsed?.extraData.data).toContain("extradata1");
});

test("assFile: remove UTF-8 BOM", () => {
    const assFile = asu.parseASSFile("\uFEFF[Script Info]\nTitle: x");
    expect(assFile?.scriptInfo.properties.get("Title")).toBe("x");
});

test("assFile: key-value pairs split at the first colon", () => {
    const assFile = asu.parseASSFile("[Script Info]\nTitle: a: b");
    expect(assFile?.scriptInfo.properties.get("Title")).toBe("a: b");
});

test("assFile: format lines keep only the field list", () => {
    const assFile = asu.parseASSFile("[V4+ Styles]\nFormat: Name, Fontname\n\n[Events]\nFormat:  Layer, Start ");
    expect(assFile?.styles.format).toBe("Name, Fontname");
    expect(assFile?.events.format).toBe("Layer, Start");
    expect(asu.sectionEventsToString(assFile!.events)).toBe("[Events]\nFormat: Layer, Start");
});

test("assFile: diagnostics show the invalid line", () => {
    const events = asu.tryParseASSFile("[Events]\nInvalidEvent");
    expect(events.diagnostics).toEqual([
        {
            lineNumber: 2,
            severity: "error",
            message: "not a event (dialogue / comment): InvalidEvent",
            text: "InvalidEvent",
        },
    ]);

    const garbage = asu.tryParseASSFile("[Aegisub Project Garbage]\nInvalidGarbage");
    expect(garbage.diagnostics[0]?.message).toContain("failed to parse project garbage line");
});

test("assFile: try parse keeps valid lines and reports invalid ones", () => {
    const text = [
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Broken",
        "Style: Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,10,10,10,1",
        "",
        "[Events]",
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
        "Dialogue: 0,0:00:01.00,0:00:02.00,Default,,0,0,0,,Hola",
        "NotAnEvent",
        "Dialogue: 0,0:00:03.00,0:00:04.00,Default,,0,0,0,,Mundo",
    ].join("\n");

    const { file, diagnostics } = asu.tryParseASSFile(text);
    expect(file.styles.styles.map((style) => style.name)).toEqual(["Default"]);
    expect(file.events.lines.map((line) => line.content)).toEqual(["Hola", "Mundo"]);
    expect(diagnostics.map((diagnostic) => [diagnostic.lineNumber, diagnostic.severity])).toEqual([
        [3, "error"],
        [9, "error"],
    ]);
    expect(asu.parseASSFile(text)).toBeNull();
});

test("assFile: unknown sections and lines outside a section are warnings", () => {
    const { diagnostics } = asu.tryParseASSFile("Orphan\n[Unknown Section]\nLine\nOther line");
    expect(diagnostics).toEqual([
        {
            lineNumber: 1,
            severity: "warning",
            message: "line outside a known section",
            text: "Orphan",
        },
        {
            lineNumber: 2,
            severity: "warning",
            message: "unknown section",
            text: "[Unknown Section]",
        },
    ]);
    expect(asu.parseASSFile("[Unknown Section]\nLine")).not.toBeNull();
});

test("assFile: ssa v4 styles header is a styles section", () => {
    const text = "[V4 Styles]\nStyle: Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,10,10,10,1";
    const { file, diagnostics } = asu.tryParseASSFile(text);
    expect(diagnostics).toEqual([]);
    expect(file.styles.styles.map((style) => style.name)).toEqual(["Default"]);
});

test("assFile: parsing does not write to the console", () => {
    const originalConsoleError = console.error;
    let consoleErrorCalls = 0;
    console.error = () => consoleErrorCalls++;
    asu.parseASSFile("[Events]\nInvalidEvent\n[Unknown]\nLine");
    console.error = originalConsoleError;
    expect(consoleErrorCalls).toEqual(0);
});

test("assFile: styles follow the order of the format line", () => {
    const text = [
        "[V4+ Styles]",
        "Format: Fontname, Name, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
        "Style: Arial,Default,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,-1.5,0,1,2,2,8,10,10,10,1",
    ].join("\n");

    const { file, diagnostics } = asu.tryParseASSFile(text);
    expect(diagnostics).toEqual([]);
    expect(file.styles.styles[0]?.name).toEqual("Default");
    expect(file.styles.styles[0]?.fontName).toEqual("Arial");
    expect(file.styles.styles[0]?.spacing).toEqual(-1.5);
    expect(file.styles.styles[0]?.alignment).toEqual(Alignments.UP_CENTER);
    expect(asu.sectionStylesToString(file.styles)).toEqual(text);
});

test("assFile: ssa v4 styles use tertiary colour as outline and defaults for missing fields", () => {
    const text = [
        "[V4+ Styles]",
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, TertiaryColour, BackColour, Bold, Italic, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, AlphaLevel, Encoding",
        "Style: Old,Tahoma,24,&H00FFFFFF,&H000000FF,&H00112233,&H00000000,-1,0,1,2,0,2,10,10,10,0,1",
    ].join("\n");

    const { file, diagnostics } = asu.tryParseASSFile(text);
    expect(diagnostics).toEqual([]);
    const style = file.styles.styles[0];
    expect(style?.outlineColor).toEqual("112233");
    expect(style?.bold).toEqual(-1);
    expect(style?.underline).toEqual(0);
    expect(style?.scaleX).toEqual(100);
    expect(style?.spacing).toEqual(0);
    expect(asu.sectionStylesToString(file.styles)).toEqual(text);
});

test("assFile: events follow the order of the format line", () => {
    const text = [
        "[Events]",
        "Format: Layer, Start, End, Style, Text",
        "Dialogue: 1,0:00:01.00,0:00:02.00,Default,Hola, mundo",
    ].join("\n");

    const { file, diagnostics } = asu.tryParseASSFile(text);
    expect(diagnostics).toEqual([]);
    const line = file.events.lines[0];
    expect(line?.layer).toEqual(1);
    expect(line?.style).toEqual("Default");
    expect(line?.actor).toEqual("");
    expect(line?.content).toEqual("Hola, mundo");
    expect(asu.sectionEventsToString(file.events)).toEqual(text);
});

test("assFile: style with fewer values than the format is an error", () => {
    const text = "[V4+ Styles]\nFormat: Name, Fontname, Fontsize\nStyle: Default,Arial";
    const { diagnostics } = asu.tryParseASSFile(text);
    expect(diagnostics.map((diagnostic) => diagnostic.severity)).toEqual(["error"]);
});

test("assFile: parsing errors", () => {
    const invalidStyle = "[V4+ Styles]\nStyle: InvalidStyle";
    expect(asu.parseASSFile(invalidStyle)).toBeNull();

    const invalidEvent = "[Events]\nInvalidEvent";
    expect(asu.parseASSFile(invalidEvent)).toBeNull();

    const invalidScriptInfo = "[Script Info]\nInvalidScriptInfo";
    expect(asu.parseASSFile(invalidScriptInfo)).toBeNull();

    const invalidGarbage = "[Aegisub Project Garbage]\nInvalidGarbage";
    expect(asu.parseASSFile(invalidGarbage)).toBeNull();

    expect(asu.parseASSFile("[Unknown Section]\nLine")).not.toBeNull();

    const parsedStyles = asu.parseStyle("Style: Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,1,0,22,10,10,10,1");
    expect(parsedStyles[1].length).toBeGreaterThan(0);

    const parsedStylesInvalidEncoding = asu.parseStyle("Style: Default,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,1,0,2,10,10,10,999");
    expect(parsedStylesInvalidEncoding[1].length).toBeGreaterThan(0);

    const invalidFonts = "[Fonts]\nSome garbage\nfontname: A\nsome data";
    const fontParse = asu.parseASSFile(invalidFonts);
    expect(fontParse).not.toBeNull();

    const invalidGraphics = "[Graphics]\nSome garbage\nfilename: A\nsome data";
    const graphicsParse = asu.parseASSFile(invalidGraphics);
    expect(graphicsParse).not.toBeNull();

    const invalidExtraData = "[Aegisub Extradata]\nSome garbage\nData: A";
    const extraDataParse = asu.parseASSFile(invalidExtraData);
    expect(extraDataParse).not.toBeNull();
    expect(extraDataParse?.extraData.data.length).toBe(1);
});
