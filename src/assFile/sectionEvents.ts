import { generateDefaultLine, Line, lineToString } from "../asu";
import { defaultEventsFormat, reorderEventToFileFormat } from "./format";

export type SectionEvents = {
    format: string;
    lines: Line[];
};

export function newSectionEvents(): SectionEvents {
    return {
        format: defaultEventsFormat,
        lines: [],
    };
}

export function generateDefaultSectionEvents(): SectionEvents {
    return {
        format: defaultEventsFormat,
        lines: [
            generateDefaultLine(),
        ],
    };
}

export function sectionEventsToString(info: SectionEvents): string {
    let s = "[Events]";
    s += `\nFormat: ${info.format}`;
    for (const line of info.lines) {
        s += `\n${reorderEventToFileFormat(lineToString(line), info.format)}`;
    }

    return s;
}
