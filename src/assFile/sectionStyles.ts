import { Alignments } from "./alignment";
import { Encodings } from "./encoding";
import { defaultStylesFormat, reorderStyleToFileFormat } from "./format";
import { Style, styleToString } from "./style";

export type SectionStyles = {
    format: string;
    styles: Style[];
};

export function newSectionStyles(): SectionStyles {
    return {
        format: defaultStylesFormat,
        styles: [],
    };
}

export function generateDefaultSectionStyles(): SectionStyles {
    return {
        format: defaultStylesFormat,
        styles: [
            generateDefaultStyle(),
        ],
    };
}

export function sectionStylesToString(info: SectionStyles): string {
    let s = "[V4+ Styles]";
    s += `\nFormat: ${info.format}`;
    for (const style of info.styles) {
        s += `\n${reorderStyleToFileFormat(styleToString(style), info.format)}`;
    }

    return s;
}

export function generateDefaultStyle(): Style {
    return {
        name: "Default",
        fontName: "Arial",
        fontSize: 20,
        primaryAlpha: "00",
        primaryColor: "0000FF",
        secondaryAlpha: "00",
        secondaryColor: "000000",
        outlineAlpha: "",
        outlineColor: "",
        backAlpha: "",
        backColor: "",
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
    };
}
