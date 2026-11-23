import { describe, expect, test } from "vitest";
import { Crate, type Song, sameSong } from "../src/crate";

const songA: Song = { title: "Aubade", artist: "Dawn Quartet", durationSeconds: 180 };

// A worked example of the shape: build a value, drive it, assert one thing.
test("a new crate holds no song", () => {
	const crate = new Crate<Song>(sameSong);
	expect(crate.has(songA)).to.be.false;
});

// Add a test as you fix each rule (README, "Rules"). Build two separate Song
// objects for the same song to test value equality.

describe("TASK 1: sameSong", () => {
	test.todo("two separately built songs with the same title and artist are the same");
	test.todo("two recordings of one song with different durations are the same");
	test.todo("songs with a different title or artist are different");
});

describe("TASK 2: the crate uses its equality", () => {
	test.todo("adding the same song twice, as two objects, leaves one member"); // TASK 1.5
	test.todo("has finds a song equal to one already inside");
	test.todo("remove removes a song equal to the one passed in");
});

describe("TASK 3: equals", () => {
	test.todo("two crates with the same songs in a different order are equal");
	test.todo("a crate is not equal to one holding its songs plus another");
});

describe("TASK 4: immutability", () => {
	test.todo("add returns a new crate, leaving the original unchanged");
	test.todo("remove returns a new crate, leaving the original unchanged");
});
