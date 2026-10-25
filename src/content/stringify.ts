import { TagName, Tags, TagT } from "../tags/types";
import { findTagParserByName } from "../tags/registry";
import { drawingCommandsToString } from "../drawing/stringify";
import { ContentEffect, ContentItem } from "./types";

export function contentEffectToString(item: ContentEffect): string {
    let s = "";
    for (const tag of item.tags) {
        s += tagInEffectToString(tag);
    }

    return s;
}

function tagInEffectToString(tag: Tags): string {
    switch (tag.name) {
        case TagName.t:
            return transformTagToString(tag);

        case TagName.text:
        case TagName.unknown:
            return tag.value;

        default:
            return findTagParserByName(tag.name)?.stringify(tag) ?? "";
    }
}

function transformTagToString(tag: TagT): string {
    const subcontent = contentEffectToString({
        name: "effect",
        tags: tag.tags,
    });

    if (tag.t1 !== null && tag.t2 !== null && tag.accel !== null) {
        return `\\t(${tag.t1},${tag.t2},${tag.accel},${subcontent})`;
    }

    if (tag.t1 !== null && tag.t2 !== null) {
        return `\\t(${tag.t1},${tag.t2},${subcontent})`;
    }

    if (tag.accel !== null) {
        return `\\t(${tag.accel},${subcontent})`;
    }

    return `\\t(${subcontent})`;
}

export function tagToString(tag: Tags): string {
    return contentEffectToString({
        name: "effect",
        tags: [tag],
    });
}

export function contentsToString(items: ContentItem[]): string {
    let s = "";

    for (const item of items) {
        if (item.name === "text") {
            s += item.value;
            continue;
        }

        if (item.name === "drawing") {
            s += drawingCommandsToString(item.commands);
            continue;
        }

        s += "{" + contentEffectToString(item satisfies ContentEffect) + "}";
    }

    return s;
}
