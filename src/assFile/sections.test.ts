import { expect, test } from "bun:test";
import * as asu from "../asu";

test("sections: fonts to string separates attached files", () => {
    const section = asu.newSectionFonts();
    section.files.push({ name: "a.ttf", data: ["AAA", "BBB"] });
    section.files.push({ name: "b.ttf", data: ["CCC"] });
    expect(asu.sectionFontsToString(section)).toEqual("[Fonts]\nfontname: a.ttf\nAAA\nBBB\n\nfontname: b.ttf\nCCC\n");
});

test("sections: graphics to string separates attached files", () => {
    const section = asu.newSectionGraphics();
    section.files.push({ name: "a.png", data: ["AAA"] });
    section.files.push({ name: "b.png", data: ["BBB"] });
    expect(asu.sectionGraphicsToString(section)).toEqual("[Graphics]\nfilename: a.png\nAAA\n\nfilename: b.png\nBBB");
});

test("sections: project garbage to string writes comments then properties", () => {
    const section = asu.newProjectGarbage();
    section.comments.push("note");
    section.properties.set(asu.ProjectGarbagePropertyVideoFile, "video.mkv");
    expect(asu.sectionProjectGarbageToString(section)).toEqual("[Aegisub Project Garbage]\n; note\nVideo File: video.mkv");
});

test("sections: extra data to string prefixes each datum", () => {
    const section = asu.newSectionExtraData();
    section.data.push("1,a,b", "2,c,d");
    expect(asu.sectionExtraDataToString(section)).toEqual("[Aegisub Extradata]\nData: 1,a,b\nData: 2,c,d");
});

test("sections: default styles and events use the default format", () => {
    const styles = asu.generateDefaultSectionStyles();
    const events = asu.generateDefaultSectionEvents();
    expect(asu.sectionStylesToString(styles).split("\n")[1]).toEqual(`Format: ${asu.newSectionStyles().format}`);
    expect(asu.sectionEventsToString(events)).toEqual(
        "[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\nDialogue: 0,0:00:00.00,0:00:05.00,Default,,0,0,0,,",
    );
});

test("sections: full file round trip keeps file content", async () => {
    for (const path of ["test/karaoke.ass", "test/mix.ass", "test/parseFile.ass"]) {
        const file = asu.parseASSFile(await Bun.file(path).text());
        if (file == null) {
            throw new Error(`${path} not parsed`);
        }

        const reparsed = asu.parseASSFile(asu.ASSFileToString(file));
        expect({ path, file: reparsed }).toEqual({ path, file });
    }
});
