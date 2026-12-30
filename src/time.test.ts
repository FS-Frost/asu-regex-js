import { expect, test } from "bun:test";
import { Time, parseTime, secondsToTime, subtractTimes, sumTimes, timeToSeconds, timeToString } from "./time";

test("time: parse time", () => {
    const text = "1:23:45.67";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(text);
});

test("time: parse invalid time", () => {
    const text = "invalid:time";
    const time = parseTime(text);
    expect(time).toBeNull();
});

test("time: split exact minute boundaries without rounding fractional seconds", () => {
    expect(secondsToTime(3660)).toEqual({ hours: 1, minutes: 1, seconds: 0 });
    expect(secondsToTime(3660.125)).toEqual({ hours: 1, minutes: 1, seconds: 0.125 });
});

test("time: carry rounded hundredths into minutes and hours", () => {
    expect(timeToString(secondsToTime(59.994))).toBe("0:00:59.99");
    expect(timeToString(secondsToTime(59.995))).toBe("0:01:00.00");
    expect(timeToString(secondsToTime(59.996))).toBe("0:01:00.00");
    expect(timeToString(secondsToTime(1079.995))).toBe("0:18:00.00");
    expect(timeToString(secondsToTime(3599.995))).toBe("1:00:00.00");
    expect(timeToString(secondsToTime(32399.996))).toBe("9:00:00.00");
    expect(timeToString(secondsToTime(32945.25))).toBe("9:09:05.25");
    expect(timeToString(secondsToTime(35999.996))).toBe("9:59:59.99");
});

test("time: a minute obtained by subtraction never prints 60 seconds", () => {
    const end = parseTime("0:02:00.10");
    const start = parseTime("0:01:00.10");
    if (end == null || start == null) {
        throw new Error("Expected valid timestamps");
    }

    expect(timeToString(subtractTimes(end, start))).toBe("0:01:00.00");
});

test("time: adjust hours overplus", () => {
    const text = "10:23:45.67";
    const expectedText = "9:59:59.99";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(expectedText);
});

test("time: adjust minutes overplus", () => {
    const text = "1:62:45.67";
    const expectedText = "2:02:45.67";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(expectedText);
});

test("time: adjust seconds overplus", () => {
    const text = "1:52:65.67";
    const expectedText = "1:53:05.67";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(expectedText);
});

test("time: adjust overplus chain", () => {
    const text = "1:59:65.67";
    const expectedText = "2:00:05.67";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(expectedText);
});

test("time: adjust overplus chain overflow", () => {
    const text = "9:59:65.67";
    const expectedText = "9:59:59.99";
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToString(time)).toEqual(expectedText);
});

test("time: time to seconds", () => {
    const text = "1:01:12.02";
    const hoursInSeconds = 3600;
    const minutesInSeconds = 60;
    const expectedSeconds = hoursInSeconds + minutesInSeconds + 12.02;
    const time = parseTime(text);
    expect(time).not.toBeNull();
    if (time == null) {
        throw "null time";
    }

    expect(timeToSeconds(time)).toEqual(expectedSeconds);
});

test("time: sum times", () => {
    const t1: Time = {
        hours: 1,
        minutes: 24,
        seconds: 36,
    };

    const t2: Time = {
        hours: 4,
        minutes: 57,
        seconds: 67.89,
    };

    const t3 = sumTimes(t1, t2);
    const actualText = timeToString(t3);
    const expectedText = "6:22:43.89";

    expect(actualText).toEqual(expectedText);
});

test("time: adjust overplus of several minutes", () => {
    const time: Time = { hours: 0, minutes: 0, seconds: 130.5 };
    expect(timeToString(time)).toEqual("0:02:10.50");
});

test("time: adjust negative times to zero", () => {
    const time: Time = { hours: 0, minutes: 0, seconds: -5 };
    expect(timeToString(time)).toEqual("0:00:00.00");
});

test("time: borrow minutes for negative seconds", () => {
    const time: Time = { hours: 0, minutes: 2, seconds: -5 };
    expect(timeToString(time)).toEqual("0:01:55.00");
});

test("time: subtract times", () => {
    const t1: Time = {
        hours: 1,
        minutes: 24,
        seconds: 36,
    };

    const t2: Time = {
        hours: 4,
        minutes: 57,
        seconds: 67.89,
    };

    const t3 = subtractTimes(t2, t1);
    const actualText = timeToString(t3);
    const expectedText = "3:33:31.89";

    expect(actualText).toEqual(expectedText);
});
