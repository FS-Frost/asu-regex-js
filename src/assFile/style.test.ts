import { expect, test } from "bun:test";
import { parseStyle, styleToString } from "../asu";

test("style: convert to string", async () => {
    const expectedText = "Style: Asu,Arial,20,&H00000000,&H00000000,&H80FF0015,&H00000000,-1,0,-1,0,100,100,0,0,1,2,2,2,10,10,10,1";
    const [style, error] = parseStyle(expectedText);
    expect(error).toEqual("");
    expect(style).not.toBeUndefined();

    if (style == null) {
        throw "null style";
    }

    const actualText = styleToString(style);
    expect(actualText).toEqual(expectedText);
});

test("style: parse negative spacing", () => {
    const text = "Style: Asu,Arial,20,&H00000000,&H00000000,&H80FF0015,&H00000000,-1,0,-1,0,100,100,-1.5,0,1,2,2,2,10,10,10,1";
    const [style, error] = parseStyle(text);
    expect(error).toEqual("");
    expect(style?.spacing).toEqual(-1.5);
});

test("style: name and font name do not include commas", () => {
    const text = "Style: Default ,Arial,20,&H00FFFFFF,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,10,10,10,1";
    const [style] = parseStyle(text);
    expect(style?.name).toEqual("Default ");
    expect(style?.fontName).toEqual("Arial");
});
