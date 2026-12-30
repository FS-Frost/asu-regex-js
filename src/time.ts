import * as regex from "./regex";

export type Time = {
    hours: number;
    minutes: number;
    seconds: number;
};

export function secondsToTime(seconds: number): Time {
    const hours = Math.floor(seconds / 3600);
    const remainingSeconds = seconds - hours * 3600;
    const minutes = Math.floor(remainingSeconds / 60);

    return {
        hours,
        minutes,
        seconds: remainingSeconds - minutes * 60,
    };
}

export function parseTime(text: string): Time | null {
    const match = text.match(regex.regexTimeParts);
    if (match == null) {
        return null;
    }

    const hours = Math.floor(Number(match.groups?.h ?? "0"));
    const minutes = Math.floor(Number(match.groups?.m ?? "0"));
    const seconds = Number(match.groups?.s ?? "0");

    const time: Time = {
        hours,
        minutes,
        seconds,
    };

    adjustTimeOverplus(time);
    return time;
}

export function adjustTimeOverplus(time: Time): void {
    if (Number.isFinite(time.seconds)) {
        const carriedMinutes = Math.floor(time.seconds / 60);
        time.seconds -= carriedMinutes * 60;
        time.minutes += carriedMinutes;
    }

    if (Number.isFinite(time.minutes)) {
        const carriedHours = Math.floor(time.minutes / 60);
        time.minutes -= carriedHours * 60;
        time.hours += carriedHours;
    }

    if (time.hours < 0) {
        time.hours = 0;
        time.minutes = 0;
        time.seconds = 0;
    }

    if (time.hours > 9) {
        time.hours = 9;
        time.minutes = 59;
        time.seconds = 59.99;
    }
}

export function timeToString(time: Time): string {
    const centiseconds = timeToSeconds(time) * 100;
    const roundingTolerance = centiseconds * Number.EPSILON;
    const rounded = secondsToTime(Math.round(centiseconds + roundingTolerance) / 100);
    adjustTimeOverplus(rounded);
    const hours = rounded.hours.toFixed(0);
    const minutes = rounded.minutes.toFixed(0).padStart("00".length, "0");
    const seconds = rounded.seconds.toFixed(2).padStart("00.00".length, "0");
    return `${hours}:${minutes}:${seconds}`;
}

export function timeToSeconds(time: Time): number {
    adjustTimeOverplus(time);
    const seconds = ((time.hours * 3600) + (time.minutes * 60) + time.seconds);
    return seconds;
}

export function sumTimes(t1: Time, t2: Time): Time {
    const seconds1 = timeToSeconds(t1);
    const seconds2 = timeToSeconds(t2);
    const totalSeconds = seconds1 + seconds2;
    return secondsToTime(totalSeconds);
}

export function subtractTimes(minuend: Time, subtracting: Time): Time {
    const minuendSeconds = timeToSeconds(minuend);
    const subtractingSeconds = timeToSeconds(subtracting);
    const deltaSeconds = minuendSeconds - subtractingSeconds;
    return secondsToTime(deltaSeconds);
}
