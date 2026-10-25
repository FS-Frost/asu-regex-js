import * as regex from "./regex";

export function hexToNumber(s: string): number {
    return parseInt(s, 16);
}

export function numberToHex(n: number): string {
    const int = Math.floor(n);
    return int.toString(16).padStart(2, "0").toUpperCase();
}

export function interpolate(min: number, max: number, intervals: number): number[] {
    const reverse = min > max;
    let actualMax = max;
    let actualMin = min;
    if (reverse) {
        actualMax = min;
        actualMin = max;
    }

    const range = actualMax - actualMin;
    const step = range / intervals;
    let sum = actualMin;

    // Enforce min as first value
    const interpolations: number[] = [actualMin];

    for (let i = 1; i < intervals; i++) {
        sum += step;
        interpolations.push(sum);
    }

    // Enforce max as last value
    interpolations[intervals - 1] = actualMax;

    if (reverse) {
        interpolations.reverse();
    }

    return interpolations;
}

export function truncate(n: number, decimals: number): number {
    if (!Number.isFinite(n) || decimals === Infinity) {
        return n;
    }

    const keptDecimals = Number.isNaN(decimals) ? 0 : Math.max(0, Math.floor(decimals));
    const [integerPart, fractionPart = ""] = numberToPlainDecimalString(n).split(".");
    const keptFraction = fractionPart.substring(0, keptDecimals);
    if (keptFraction.length === 0) {
        return Number(integerPart);
    }

    return Number(`${integerPart}.${keptFraction}`);
}

function numberToPlainDecimalString(n: number): string {
    const text = n.toString();
    const exponentMatch = text.match(regex.regexExponentNumber);
    if (exponentMatch?.groups == null) {
        return text;
    }

    const { sign, lead, rest = "", exponent } = exponentMatch.groups;
    const digits = lead + rest;
    const pointPosition = 1 + Number(exponent);
    if (pointPosition <= 0) {
        return `${sign}0.${"0".repeat(-pointPosition)}${digits}`;
    }

    if (pointPosition >= digits.length) {
        return `${sign}${digits}${"0".repeat(pointPosition - digits.length)}`;
    }

    return `${sign}${digits.substring(0, pointPosition)}.${digits.substring(pointPosition)}`;
}
