import { colorBGRFromHex } from "../color";
import { numberToHex } from "../math";
import * as regex from "../regex";
import {
    Tag1a,
    Tag1c,
    Tag2a,
    Tag2c,
    Tag3a,
    Tag3c,
    Tag4a,
    Tag4c,
    TagA,
    TagAlpha,
    TagAn,
    TagB,
    TagBe,
    TagBlur,
    TagBord,
    TagC,
    TagClip,
    TagFad,
    TagFade,
    TagFax,
    TagFay,
    TagFe,
    TagFn,
    TagFr,
    TagFrx,
    TagFry,
    TagFrz,
    TagFs,
    TagFscx,
    TagFscy,
    TagFsp,
    TagI,
    TagIclip,
    TagKf,
    TagKLowerCase,
    TagKo,
    TagKUpperCase,
    TagMove,
    TagName,
    TagOrg,
    TagP,
    TagPbo,
    TagPos,
    TagQ,
    TagR,
    TagS,
    Tags,
    TagShad,
    TagU,
    TagXbord,
    TagXshad,
    TagYbord,
    TagYshad,
} from "./types";

export interface TagParser {
    name: TagName;
    regex: RegExp;
    parse: (groups: Record<string, string>) => Tags;
    stringify: (tag: Tags) => string;
}

interface TagDefinition<T extends Tags> {
    name: TagName;
    regex: RegExp;
    parse: (groups: Record<string, string>) => T;
    stringify?: (tag: T) => string;
}

function defineTagParser<T extends Tags>(definition: TagDefinition<T>): TagParser {
    const stringify = definition.stringify ?? singleValueTagToString;
    return {
        name: definition.name,
        regex: definition.regex,
        parse: definition.parse,
        stringify: (tag) => stringify(tag as T),
    };
}

function singleValueTagToString(tag: Tags): string {
    const value = "value" in tag ? tag.value : "";
    return `\\${tag.name}${value}`;
}

function colorTagToString(tag: TagC | Tag1c | Tag2c | Tag3c | Tag4c): string {
    const hexBlue = numberToHex(tag.blue);
    const hexGreen = numberToHex(tag.green);
    const hexRed = numberToHex(tag.red);
    return `\\${tag.name}&H${hexBlue}${hexGreen}${hexRed}&`;
}

function pointTagToString(tag: TagPos | TagOrg): string {
    return `\\${tag.name}(${tag.x},${tag.y})`;
}

function clipTagToString(tag: TagClip | TagIclip): string {
    if (tag.type === "rect") {
        return `\\${tag.name}(${tag.x1},${tag.y1},${tag.x2},${tag.y2})`;
    }

    const scaleText = tag.scale !== null ? `${tag.scale},` : "";
    return `\\${tag.name}(${scaleText}${tag.commands})`;
}

function fadTagToString(tag: TagFad): string {
    return `\\fad(${tag.in},${tag.out})`;
}

function fadeTagToString(tag: TagFade): string {
    return `\\fade(${tag.alpha1},${tag.alpha2},${tag.alpha3},${tag.t1},${tag.t2},${tag.t3},${tag.t4})`;
}

function fontEncodingTagToString(tag: TagFe): string {
    return `\\fe${tag.encodingId}`;
}

function fontNameTagToString(tag: TagFn): string {
    return `\\fn${tag.font}`;
}

function resetTagToString(tag: TagR): string {
    return `\\r${tag.style}`;
}

function moveTagToString(tag: TagMove): string {
    const timeText = tag.t1 != null && tag.t2 != null ? `,${tag.t1},${tag.t2}` : "";
    return `\\move(${tag.x1},${tag.y1},${tag.x2},${tag.y2}${timeText})`;
}

export const tagParsers: TagParser[] = [
    defineTagParser({
        name: TagName.move,
        regex: regex.regexMove,
        parse: (groups): TagMove => ({
            name: TagName.move,
            x1: Number(groups.move_x1 ?? "0"),
            y1: Number(groups.move_y1 ?? "0"),
            x2: Number(groups.move_x2 ?? "0"),
            y2: Number(groups.move_y2 ?? "0"),
            t1: groups.move_t1 ? Number(groups.move_t1) : null,
            t2: groups.move_t2 ? Number(groups.move_t2) : null,
        }),
        stringify: moveTagToString,
    }),
    defineTagParser({
        name: TagName.alpha,
        regex: regex.regexAlpha,
        parse: (groups): TagAlpha => ({
            name: TagName.alpha,
            value: groups.alpha_value ?? "",
        }),
    }),
    defineTagParser({
        name: TagName.xbord,
        regex: regex.regexXbord,
        parse: (groups): TagXbord => {
            const value = Number(groups.xbord_value ?? "0");
            return {
                name: TagName.xbord,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.ybord,
        regex: regex.regexYbord,
        parse: (groups): TagYbord => {
            const value = Number(groups.ybord_value ?? "0");
            return {
                name: TagName.ybord,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.xshad,
        regex: regex.regexXshad,
        parse: (groups): TagXshad => {
            const value = Number(groups.xshad_value ?? "0");
            return {
                name: TagName.xshad,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.yshad,
        regex: regex.regexYshad,
        parse: (groups): TagYshad => {
            const value = Number(groups.yshad_value ?? "0");
            return {
                name: TagName.yshad,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.iclip,
        regex: regex.regexIclip,
        parse: (groups): TagIclip => {
            if (groups.iclip_rect_x1 !== undefined) {
                return {
                    name: TagName.iclip,
                    type: "rect",
                    x1: Number(groups.iclip_rect_x1),
                    y1: Number(groups.iclip_rect_y1),
                    x2: Number(groups.iclip_rect_x2),
                    y2: Number(groups.iclip_rect_y2),
                };
            }
            return {
                name: TagName.iclip,
                type: "vector",
                scale: groups.iclip_vector_scale ? Number(groups.iclip_vector_scale.replace(",", "")) : null,
                commands: groups.iclip_vector_commands ?? "",
            };
        },
        stringify: clipTagToString,
    }),
    defineTagParser({
        name: TagName.blur,
        regex: regex.regexBlur,
        parse: (groups): TagBlur => {
            const value = Number(groups.blur_value ?? "0");
            return {
                name: TagName.blur,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.bord,
        regex: regex.regexBord,
        parse: (groups): TagBord => {
            const value = Number(groups.bord_value ?? "0");
            return {
                name: TagName.bord,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.shad,
        regex: regex.regexShad,
        parse: (groups): TagShad => {
            const value = Number(groups.shad_value ?? "0");
            return {
                name: TagName.shad,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fscx,
        regex: regex.regexFscx,
        parse: (groups): TagFscx => {
            const value = Number(groups.fscx_value ?? "0");
            return {
                name: TagName.fscx,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fscy,
        regex: regex.regexFscy,
        parse: (groups): TagFscy => {
            const value = Number(groups.fscy_value ?? "0");
            return {
                name: TagName.fscy,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fade,
        regex: regex.regexFade,
        parse: (groups): TagFade => ({
            name: TagName.fade,
            alpha1: Number(groups.fade_alpha1 ?? "0"),
            alpha2: Number(groups.fade_alpha2 ?? "0"),
            alpha3: Number(groups.fade_alpha3 ?? "0"),
            t1: Number(groups.fade_t1 ?? "0"),
            t2: Number(groups.fade_t2 ?? "0"),
            t3: Number(groups.fade_t3 ?? "0"),
            t4: Number(groups.fade_t4 ?? "0"),
        }),
        stringify: fadeTagToString,
    }),
    defineTagParser({
        name: TagName.clip,
        regex: regex.regexClip,
        parse: (groups): TagClip => {
            if (groups.clip_rect_x1 !== undefined) {
                return {
                    name: TagName.clip,
                    type: "rect",
                    x1: Number(groups.clip_rect_x1),
                    y1: Number(groups.clip_rect_y1),
                    x2: Number(groups.clip_rect_x2),
                    y2: Number(groups.clip_rect_y2),
                };
            }
            return {
                name: TagName.clip,
                type: "vector",
                scale: groups.clip_vector_scale ? Number(groups.clip_vector_scale.replace(",", "")) : null,
                commands: groups.clip_vector_commands ?? "",
            };
        },
        stringify: clipTagToString,
    }),
    defineTagParser({
        name: TagName.fsp,
        regex: regex.regexFsp,
        parse: (groups): TagFsp => {
            const value = Number(groups.fsp_value ?? "0");
            return {
                name: TagName.fsp,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.pos,
        regex: regex.regexPos,
        parse: (groups): TagPos => ({
            name: TagName.pos,
            x: Number(groups.pos_x ?? "0"),
            y: Number(groups.pos_y ?? "0"),
        }),
        stringify: pointTagToString,
    }),
    defineTagParser({
        name: TagName.org,
        regex: regex.regexOrg,
        parse: (groups): TagOrg => ({
            name: TagName.org,
            x: Number(groups.org_x ?? "0"),
            y: Number(groups.org_y ?? "0"),
        }),
        stringify: pointTagToString,
    }),
    defineTagParser({
        name: TagName.fad,
        regex: regex.regexFad,
        parse: (groups): TagFad => ({
            name: TagName.fad,
            in: Number(groups.in ?? "0"),
            out: Number(groups.out ?? "0"),
        }),
        stringify: fadTagToString,
    }),
    defineTagParser({
        name: TagName.frx,
        regex: regex.regexFrx,
        parse: (groups): TagFrx => {
            const value = Number(groups.frx_value ?? "0");
            return {
                name: TagName.frx,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fry,
        regex: regex.regexFry,
        parse: (groups): TagFry => {
            const value = Number(groups.fry_value ?? "0");
            return {
                name: TagName.fry,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.frz,
        regex: regex.regexFrz,
        parse: (groups): TagFrz => {
            const value = Number(groups.frz_value ?? "0");
            return {
                name: TagName.frz,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fax,
        regex: regex.regexFax,
        parse: (groups): TagFax => {
            const value = Number(groups.fax_value ?? "0");
            return {
                name: TagName.fax,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fay,
        regex: regex.regexFay,
        parse: (groups): TagFay => {
            const value = Number(groups.fay_value ?? "0");
            return {
                name: TagName.fay,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.pbo,
        regex: regex.regexPbo,
        parse: (groups): TagPbo => {
            const value = Number(groups.pbo_value ?? "0");
            return {
                name: TagName.pbo,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fe,
        regex: regex.regexFe,
        parse: (groups): TagFe => ({
            name: TagName.fe,
            encodingId: Number(groups.fe_value ?? "0"),
        }),
        stringify: fontEncodingTagToString,
    }),
    defineTagParser({
        name: TagName.fn,
        regex: regex.regexFn,
        parse: (groups): TagFn => ({
            name: TagName.fn,
            font: groups.fn_value ?? "",
        }),
        stringify: fontNameTagToString,
    }),
    defineTagParser({
        name: TagName.an,
        regex: regex.regexAn,
        parse: (groups): TagAn => {
            const value = Number(groups.an_value ?? "0");
            return {
                name: TagName.an,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.be,
        regex: regex.regexBe,
        parse: (groups): TagBe => {
            const value = Number(groups.be_value ?? "0");
            return {
                name: TagName.be,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fr,
        regex: regex.regexFr,
        parse: (groups): TagFr => {
            const value = Number(groups.fr_value ?? "0");
            return {
                name: TagName.fr,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.fs,
        regex: regex.regexFs,
        parse: (groups): TagFs => {
            const value = Number(groups.fs_value ?? "0");
            return {
                name: TagName.fs,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.ko,
        regex: regex.regexKo,
        parse: (groups): TagKo => {
            const value = Number(groups.ko_value ?? "0");
            return {
                name: TagName.ko,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.kf,
        regex: regex.regexKf,
        parse: (groups): TagKf => {
            const value = Number(groups.kf_value ?? "0");
            return {
                name: TagName.kf,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.color1,
        regex: regex.regexColor1,
        parse: (groups): Tag1c => ({
            name: TagName.color1,
            ...colorBGRFromHex(groups.color1_hex ?? ""),
        }),
        stringify: colorTagToString,
    }),
    defineTagParser({
        name: TagName.color2,
        regex: regex.regexColor2,
        parse: (groups): Tag2c => ({
            name: TagName.color2,
            ...colorBGRFromHex(groups.color2_hex ?? ""),
        }),
        stringify: colorTagToString,
    }),
    defineTagParser({
        name: TagName.color3,
        regex: regex.regexColor3,
        parse: (groups): Tag3c => ({
            name: TagName.color3,
            ...colorBGRFromHex(groups.color3_hex ?? ""),
        }),
        stringify: colorTagToString,
    }),
    defineTagParser({
        name: TagName.color4,
        regex: regex.regexColor4,
        parse: (groups): Tag4c => ({
            name: TagName.color4,
            ...colorBGRFromHex(groups.color4_hex ?? ""),
        }),
        stringify: colorTagToString,
    }),
    defineTagParser({
        name: TagName.alpha1,
        regex: regex.regexAlpha1,
        parse: (groups): Tag1a => ({
            name: TagName.alpha1,
            value: groups.alpha1_value ?? "",
        }),
    }),
    defineTagParser({
        name: TagName.alpha2,
        regex: regex.regexAlpha2,
        parse: (groups): Tag2a => ({
            name: TagName.alpha2,
            value: groups.alpha2_value ?? "",
        }),
    }),
    defineTagParser({
        name: TagName.alpha3,
        regex: regex.regexAlpha3,
        parse: (groups): Tag3a => ({
            name: TagName.alpha3,
            value: groups.alpha3_value ?? "",
        }),
    }),
    defineTagParser({
        name: TagName.alpha4,
        regex: regex.regexAlpha4,
        parse: (groups): Tag4a => ({
            name: TagName.alpha4,
            value: groups.alpha4_value ?? "",
        }),
    }),
    defineTagParser({
        name: TagName.kLowerCase,
        regex: regex.regexKLowerCase,
        parse: (groups): TagKLowerCase => {
            const value = Number(groups.k_lower_case_value ?? "0");
            return {
                name: TagName.kLowerCase,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.kUpperCase,
        regex: regex.regexKUpperCase,
        parse: (groups): TagKUpperCase => {
            const value = Number(groups.k_upper_case_value ?? "0");
            return {
                name: TagName.kUpperCase,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.q,
        regex: regex.regexQ,
        parse: (groups): TagQ => {
            const value = Number(groups.q_value ?? "0");
            return {
                name: TagName.q,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.s,
        regex: regex.regexS,
        parse: (groups): TagS => {
            const value = Number(groups.s_value ?? "0");
            return {
                name: TagName.s,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.u,
        regex: regex.regexU,
        parse: (groups): TagU => {
            const value = Number(groups.u_value ?? "0");
            return {
                name: TagName.u,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.r,
        regex: regex.regexR,
        parse: (groups): TagR => ({
            name: TagName.r,
            style: groups.r_value ?? "",
        }),
        stringify: resetTagToString,
    }),
    defineTagParser({
        name: TagName.p,
        regex: regex.regexP,
        parse: (groups): TagP => {
            const value = Number(groups.p_value ?? "0");
            return {
                name: TagName.p,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.i,
        regex: regex.regexI,
        parse: (groups): TagI => {
            const value = Number(groups.i_value ?? "0");
            return {
                name: TagName.i,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.color,
        regex: regex.regexColor,
        parse: (groups): TagC => ({
            name: TagName.color,
            ...colorBGRFromHex(groups.color_hex ?? ""),
        }),
        stringify: colorTagToString,
    }),
    defineTagParser({
        name: TagName.b,
        regex: regex.regexB,
        parse: (groups): TagB => {
            const value = Number(groups.b_value ?? "0");
            return {
                name: TagName.b,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
    defineTagParser({
        name: TagName.a,
        regex: regex.regexA,
        parse: (groups): TagA => {
            const value = Number(groups.a_value ?? "0");
            return {
                name: TagName.a,
                value: Number.isNaN(value) ? 0 : value,
            };
        },
    }),
];

const tagParsersByFirstLetter = groupByFirstLetterLongestNameFirst(tagParsers);

const tagParsersByName = new Map(tagParsers.map((parser) => [parser.name, parser]));

export function findTagParserCandidates(firstLetter: string): TagParser[] {
    return tagParsersByFirstLetter.get(firstLetter) ?? [];
}

export function findTagParserByName(name: TagName): TagParser | undefined {
    return tagParsersByName.get(name);
}

function groupByFirstLetterLongestNameFirst(parsers: TagParser[]): Map<string, TagParser[]> {
    const groups = new Map<string, TagParser[]>();
    const longestNameFirst = [...parsers].sort((left, right) => right.name.length - left.name.length);
    for (const parser of longestNameFirst) {
        const firstLetter = parser.name.charAt(0);
        groups.set(firstLetter, [...(groups.get(firstLetter) ?? []), parser]);
    }

    return groups;
}
