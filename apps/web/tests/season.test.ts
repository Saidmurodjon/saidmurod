// Bezak o'z vaqtida yo'qolishi shart: chegaraviy kunlar tekshiriladi.
import { expect, test } from "bun:test";
import { holidayPhase, isWinter } from "../src/lib/season";

test("tabrik 15-dekabrdan 14-yanvargacha", () => {
  expect(holidayPhase(new Date(2026, 11, 14))).toBeNull();
  expect(holidayPhase(new Date(2026, 11, 31, 23, 59))).toBe("eve");
  expect(holidayPhase(new Date(2027, 0, 1))).toBe("newYear");
  expect(holidayPhase(new Date(2027, 0, 14, 23, 59))).toBe("newYear");
  expect(holidayPhase(new Date(2027, 0, 15))).toBeNull();
});

test("qor fevral oxirida to'xtaydi", () => {
  expect(isWinter(new Date(2027, 1, 28, 23, 59))).toBe(true);
  expect(isWinter(new Date(2027, 2, 1))).toBe(false);
});
