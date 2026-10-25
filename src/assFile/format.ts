export const defaultStylesFormat = "Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding";

export const defaultEventsFormat = "Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text";

const entrySeparator = ": ";

const fieldAliases: Record<string, string> = {
    tertiarycolour: "outlinecolour",
};

const styleFieldDefaults: Record<string, string> = {
    name: "Default",
    fontname: "Arial",
    fontsize: "20",
    primarycolour: "&H00FFFFFF",
    secondarycolour: "&H000000FF",
    outlinecolour: "&H00000000",
    backcolour: "&H00000000",
    bold: "0",
    italic: "0",
    underline: "0",
    strikeout: "0",
    scalex: "100",
    scaley: "100",
    spacing: "0",
    angle: "0",
    borderstyle: "1",
    outline: "2",
    shadow: "2",
    alignment: "2",
    marginl: "10",
    marginr: "10",
    marginv: "10",
    alphalevel: "0",
    encoding: "1",
};

const eventFieldDefaults: Record<string, string> = {
    marked: "Marked=0",
    layer: "0",
    start: "0:00:00.00",
    end: "0:00:00.00",
    style: "Default",
    name: "",
    marginl: "0",
    marginr: "0",
    marginv: "0",
    effect: "",
    text: "",
};

export function reorderStyleToDefaultFormat(text: string, fileFormat: string): string | null {
    return reorderEntryFields(text, fileFormat, defaultStylesFormat, styleFieldDefaults);
}

export function reorderStyleToFileFormat(text: string, fileFormat: string): string {
    return reorderEntryFields(text, defaultStylesFormat, fileFormat, styleFieldDefaults) ?? text;
}

export function reorderEventToDefaultFormat(text: string, fileFormat: string): string | null {
    return reorderEntryFields(text, fileFormat, defaultEventsFormat, eventFieldDefaults);
}

export function reorderEventToFileFormat(text: string, fileFormat: string): string {
    return reorderEntryFields(text, defaultEventsFormat, fileFormat, eventFieldDefaults) ?? text;
}

function parseFormatFields(format: string): string[] {
    return format.split(",").map(normalizeFieldName);
}

function normalizeFieldName(field: string): string {
    const name = field.trim().toLowerCase();
    return fieldAliases[name] ?? name;
}

function reorderEntryFields(
    text: string,
    fromFormat: string,
    toFormat: string,
    fieldDefaults: Record<string, string>,
): string | null {
    const fromFields = parseFormatFields(fromFormat);
    const toFields = parseFormatFields(toFormat);
    if (haveSameFields(fromFields, toFields)) {
        return text;
    }

    const separatorIndex = text.indexOf(entrySeparator);
    if (separatorIndex < 0) {
        return null;
    }

    const entryType = text.substring(0, separatorIndex);
    const values = splitFieldValues(text.substring(separatorIndex + entrySeparator.length), fromFields.length);
    if (values.length < fromFields.length) {
        return null;
    }

    const valueByField = new Map(fromFields.map((field, index) => [field, values[index] ?? ""]));
    const reorderedValues = toFields.map((field) => valueByField.get(field) ?? fieldDefaults[field] ?? "");
    return `${entryType}${entrySeparator}${reorderedValues.join(",")}`;
}

function haveSameFields(fromFields: string[], toFields: string[]): boolean {
    return fromFields.length === toFields.length
        && fromFields.every((field, index) => field === toFields[index]);
}

function splitFieldValues(text: string, fieldCount: number): string[] {
    const values = text.split(",");
    if (values.length < fieldCount) {
        return values;
    }

    const lastFieldIndex = fieldCount - 1;
    return [...values.slice(0, lastFieldIndex), values.slice(lastFieldIndex).join(",")];
}
