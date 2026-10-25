import { hexToNumber } from "./math";
import * as regex from "./regex";
import { ColorBGR } from "./tags/types";

const colorHexLength = 6;

export function parseColorBGR(text: string): ColorBGR | null {
    const match = text.match(regex.regexColorBGR);
    if (match == null) {
        return null;
    }

    return colorBGRFromHex(match.groups?.color_bgr ?? "");
}

export function colorBGRFromHex(hex: string): ColorBGR {
    const paddedHex = hex.padStart(colorHexLength, "0");
    return {
        blue: hexToNumber(paddedHex.substring(0, 2)),
        green: hexToNumber(paddedHex.substring(2, 4)),
        red: hexToNumber(paddedHex.substring(4, 6)),
    };
}
