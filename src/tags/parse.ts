import * as regex from "../regex";
import { findTagParserCandidates } from "./registry";
import {
    TagName,
    Tags,
    TagT,
    TagText,
    TagUnknown,
} from "./types";

type LeadingTag = {
    tag: Tags;
    length: number;
};

export function parseTags(text: string, tags: Tags[]): Tags[] {
    let remaining = text;
    while (remaining.length > 0) {
        const leading = parseLeadingTag(remaining);
        tags.push(leading.tag);
        remaining = remaining.substring(leading.length);
    }

    return tags;
}

export function parseTagT(
    text: string,
    tags: Tags[],
    tagNameSource: string,
    matchTagT: RegExpMatchArray,
): Tags[] {
    if (tagNameSource.startsWith(TagName.t)) {
        tags.push(tagTFromMatch(matchTagT));
    }

    return parseTags(text.substring(matchTagT[0].length), tags);
}

function parseLeadingTag(text: string): LeadingTag {
    return parseLeadingTagT(text)
        ?? parseLeadingText(text)
        ?? parseLeadingUnitTag(text);
}

function parseLeadingTagT(text: string): LeadingTag | null {
    const matchTagT = text.match(regex.regexTagT);
    if (matchTagT == null) {
        return null;
    }

    return {
        tag: tagTFromMatch(matchTagT),
        length: matchTagT[0].length,
    };
}

function parseLeadingText(text: string): LeadingTag | null {
    const value = text.match(regex.regexText)?.[0];
    if (value == null) {
        return null;
    }

    return {
        tag: {
            name: TagName.text,
            value: value,
        } satisfies TagText,
        length: value.length,
    };
}

function parseLeadingUnitTag(text: string): LeadingTag {
    return parseLeadingKnownTag(text) ?? parseLeadingUnknownTag(text);
}

function parseLeadingKnownTag(text: string): LeadingTag | null {
    const tagNameStart = 1;
    for (const parser of findTagParserCandidates(text.charAt(tagNameStart))) {
        if (!text.startsWith(parser.name, tagNameStart)) {
            continue;
        }

        const match = text.match(parser.regex);
        if (match != null) {
            return {
                tag: parser.parse(match.groups ?? {}),
                length: match[0].length,
            };
        }
    }

    return null;
}

function parseLeadingUnknownTag(text: string): LeadingTag {
    const tagText = text.match(regex.regexUnknown)?.[0] ?? text;
    return {
        tag: {
            name: TagName.unknown,
            value: tagText,
        } satisfies TagUnknown,
        length: tagText.length,
    };
}

function tagTFromMatch(matchTagT: RegExpMatchArray): TagT {
    const match = matchTagT[0].match(regex.regexTagT)?.groups;
    const subtags = parseTags(match?.tags ?? "", []);

    const arg1 = match?.arg1 ? Number(match.arg1) : null;
    const arg2 = match?.arg2 ? Number(match.arg2) : null;
    const arg3 = match?.arg3 ? Number(match.arg3) : null;

    const tag: TagT = {
        name: TagName.t,
        accel: null,
        t1: null,
        t2: null,
        tags: subtags,
    };

    if (arg1 !== null && arg2 !== null && arg3 !== null) {
        tag.t1 = arg1;
        tag.t2 = arg2;
        tag.accel = arg3;
    } else if (arg1 !== null && arg2 !== null && arg3 === null) {
        tag.t1 = arg1;
        tag.t2 = arg2;
        tag.accel = null;
    } else if (arg1 !== null) {
        tag.accel = arg1;
    }

    return tag;
}
