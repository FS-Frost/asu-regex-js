import { expect, test, describe } from "bun:test";
import { parseDrawingCommands } from "./parse";
import { drawingCommandsToString } from "./stringify";
import { DrawingCommandNames, DrawingCommandMove, DrawingCommandLine, DrawingCommandBezier, DrawingCommandSpline, DrawingCommandCloseSpline } from "./types";

describe("Drawing commands", () => {
    describe("parsing edge cases", () => {
        test("should return no commands for empty text", () => {
            expect(parseDrawingCommands("   ")).toEqual([]);
        });

        test("should parse move without close and extend spline commands", () => {
            expect(parseDrawingCommands("n 1 2 p 3 4")).toEqual([
                { name: DrawingCommandNames.moveNoClose, x: 1, y: 2 },
                { name: DrawingCommandNames.extendSpline, x: 3, y: 4 },
            ]);
        });

        test("should skip commands without enough coordinates", () => {
            expect(parseDrawingCommands("m 1")).toEqual([]);
            expect(parseDrawingCommands("n 1")).toEqual([]);
            expect(parseDrawingCommands("l 1")).toEqual([]);
            expect(parseDrawingCommands("p 1")).toEqual([]);
            expect(parseDrawingCommands("b 1 2 3")).toEqual([
                { name: DrawingCommandNames.line, x: 1, y: 2 },
            ]);
        });

        test("should skip tokens that are not commands or coordinate pairs", () => {
            expect(parseDrawingCommands("x 10 20")).toEqual([
                { name: DrawingCommandNames.line, x: 10, y: 20 },
            ]);
            expect(parseDrawingCommands("10")).toEqual([]);
        });
    });

    describe("parsing", () => {
        test("should parse move command", () => {
            const result = parseDrawingCommands("m 10 20");
            expect(result).toEqual([{
                name: DrawingCommandNames.move,
                x: 10,
                y: 20
            } as DrawingCommandMove]);
        });

        test("should parse line command", () => {
            const result = parseDrawingCommands("l 10 20");
            expect(result).toEqual([{
                name: DrawingCommandNames.line,
                x: 10,
                y: 20
            } as DrawingCommandLine]);
        });

        test("should parse implicit line command", () => {
            const result = parseDrawingCommands("10 20");
            expect(result).toEqual([{
                name: DrawingCommandNames.line,
                x: 10,
                y: 20
            } as DrawingCommandLine]);
        });

        test("should parse bezier command", () => {
            const result = parseDrawingCommands("b 10 20 30 40 50 60");
            expect(result).toEqual([{
                name: DrawingCommandNames.bezier,
                x1: 10,
                y1: 20,
                x2: 30,
                y2: 40,
                x3: 50,
                y3: 60
            } as DrawingCommandBezier]);
        });

        test("should parse spline command with variable points", () => {
            const result = parseDrawingCommands("s 10 20 30 40 50 60");
            expect(result).toEqual([{
                name: DrawingCommandNames.spline,
                points: [
                    { x: 10, y: 20 },
                    { x: 30, y: 40 },
                    { x: 50, y: 60 }
                ]
            } as DrawingCommandSpline]);
        });

        test("should parse multiple commands", () => {
            const result = parseDrawingCommands("m 0 0 l 10 10 b 10 20 30 40 50 60 c");
            expect(result).toHaveLength(4);
            expect(result[0]?.name).toBe(DrawingCommandNames.move);
            expect(result[1]?.name).toBe(DrawingCommandNames.line);
            expect(result[2]?.name).toBe(DrawingCommandNames.bezier);
            expect(result[3]?.name).toBe(DrawingCommandNames.closeSpline);
        });

        test("should stop a spline at an upper case command", () => {
            const result = parseDrawingCommands("s 1 2 3 4 L 5 6");
            expect(result).toEqual([
                {
                    name: DrawingCommandNames.spline,
                    points: [{ x: 1, y: 2 }, { x: 3, y: 4 }],
                } as DrawingCommandSpline,
                {
                    name: DrawingCommandNames.line,
                    x: 5,
                    y: 6,
                } as DrawingCommandLine,
            ]);
        });

        test("should handle extra whitespaces", () => {
            const result = parseDrawingCommands("  m   0   0   l 10  10  ");
            expect(result).toHaveLength(2);
            expect(result[0]?.name).toBe(DrawingCommandNames.move);
            expect(result[1]?.name).toBe(DrawingCommandNames.line);
        });
    });

    describe("stringification", () => {
        test("should convert commands back to string", () => {
            const commands = [
                { name: DrawingCommandNames.move, x: 0, y: 0 } as DrawingCommandMove,
                { name: DrawingCommandNames.line, x: 10, y: 10 } as DrawingCommandLine,
                { name: DrawingCommandNames.bezier, x1: 10, y1: 20, x2: 30, y2: 40, x3: 50, y3: 60 } as DrawingCommandBezier,
                { name: DrawingCommandNames.spline, points: [{ x: 10, y: 20 }, { x: 30, y: 40 }] } as DrawingCommandSpline,
                { name: DrawingCommandNames.closeSpline } as DrawingCommandCloseSpline
            ];
            
            const result = drawingCommandsToString(commands);
            expect(result).toBe("m 0 0 l 10 10 b 10 20 30 40 50 60 s 10 20 30 40 c");
        });
    });
});

