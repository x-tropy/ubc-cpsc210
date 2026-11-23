import { describe, expect, test } from "vitest";
import { Crate, Song, sameSong } from "../src/crate";

const songA: Song = { title: "Aubade", artist: "Dawn Quartet", durationSeconds: 200 };
const songB: Song = { title: "Nocturne", artist: "Night Trio", durationSeconds: 180 };

describe("sameSong", () => {
	test("compares title and artist, not duration", () => {
		expect(sameSong(songA, { title: "Aubade", artist: "Dawn Quartet", durationSeconds: 1 })).to.be.true;
		expect(sameSong(songA, { title: "Aubade", artist: "Other", durationSeconds: 200 })).to.be.false;
	});
});

describe("Crate", () => {
	test("add returns a new crate and leaves the original unchanged", () => {
		const original = new Crate<Song>(sameSong).add(songA);
		const bigger = original.add(songB);
		expect(bigger.size()).to.equal(2);
		expect(original.size()).to.equal(1);
	});

	test("add ignores a member that is already there", () => {
		const crate = new Crate<Song>(sameSong).add(songA).add({ ...songA, durationSeconds: 999 });
		expect(crate.size()).to.equal(1);
    });

	test("adding the same song twice, as two objects, leaves one member", () => {
		const first: Song = { title: "Song A", artist: "Artist X", durationSeconds: 200 };
		const second: Song = { title: "Song A", artist: "Artist X", durationSeconds: 200 };

		const empty = new Crate<Song>(sameSong);
		const afterFirst = empty.add(first);
		const afterSecond = afterFirst.add(second);

		expect(afterSecond.size()).toBe(1);
	});

	test("has uses the supplied sameness, not identity", () => {
		const crate = new Crate<Song>(sameSong).add(songA);
		const copyOfA: Song = { title: "Aubade", artist: "Dawn Quartet", durationSeconds: 999 };
		expect(crate.has(copyOfA)).to.be.true;
		expect(crate.has(songB)).to.be.false;
	});

	test("remove returns a new crate without the member", () => {
		const both = new Crate<Song>(sameSong).add(songA).add(songB);
		const onlyB = both.remove({ ...songA });
		expect(onlyB.has(songA)).to.be.false;
		expect(onlyB.size()).to.equal(1);
		expect(both.size()).to.equal(2);
	});

	test("equals ignores order and is symmetric", () => {
		const ab = new Crate<Song>(sameSong).add(songA).add(songB);
		const ba = new Crate<Song>(sameSong).add(songB).add(songA);
		const a = new Crate<Song>(sameSong).add(songA);
		expect(ab.equals(ba)).to.be.true;
		expect(ba.equals(ab)).to.be.true;
		expect(ab.equals(a)).to.be.false;
		expect(a.equals(ab)).to.be.false;
	});

	test("constructor copies the array it is given", () => {
		const songs: Song[] = [songA];
		const crate = new Crate<Song>(sameSong, songs);
		songs.push(songB);
		expect(crate.size()).to.equal(1);
	});
});
