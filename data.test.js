import test from "node:test";
import assert from "node:assert/strict";
import { sleep, duration, groups } from "./data.js";
test("cross midnight and subtract wakefulness", () => {
  assert.equal(
    duration(sleep({ start: "23:40", end: "07:45", awake: 25 })),
    "7h 40m",
  );
  assert.equal(sleep({ start: "22:00" }), null);
});
test("daytime sleep", () =>
  assert.equal(sleep({ start: "08:00", end: "16:00" }), 8));
test("compare paired observations and exclude missing values", () => {
  const bands = groups(
    [
      { sleep: 8, energy: 9 },
      { sleep: 8.2, energy: 5 },
      { sleep: 8 },
      { sleep: null, energy: 3 },
    ],
    "energy",
  );
  assert.equal(bands[3].value, 7);
  assert.equal(
    bands.reduce((n, b) => n + b.n, 0),
    2,
  );
});
