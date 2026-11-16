import { describe, expect, test } from "vitest";
import { HIGH_BPM, HeartRateMonitor } from "../src/heartMonitor";

describe("HeartRateMonitor", () => {
	test("constructor rejects a non-positive window", () => {
		expect(() => new HeartRateMonitor(0)).to.throw();
	});

	test("record rejects bpm out of range and accepts the boundaries", () => {
		const m = new HeartRateMonitor(1);
		expect(() => m.record(0, 19)).to.throw();
		expect(() => m.record(0, 251)).to.throw();
		m.record(0, 20);
		m.record(0, 250);
		expect(m.recentReadings().length).to.equal(2);
	});

	test("record rejects a time before the last reading", () => {
		const m = new HeartRateMonitor(1);
		m.record(1000, 80);
		expect(() => m.record(999, 80)).to.throw();
		expect(m.recentReadings().length).to.equal(1);
	});

	test("readings exactly one window old are kept, older ones dropped", () => {
		const m = new HeartRateMonitor(1);
		m.record(0, 80);
		m.record(60_000, 90);
		expect(m.recentReadings().length).to.equal(2);
		m.record(60_001, 90);
		expect(m.recentReadings().length).to.equal(2);
	});

	test("needsAttention needs SUSTAINED_COUNT high readings", () => {
		const m = new HeartRateMonitor(1);
		expect(m.needsAttention()).to.be.false;
		m.record(0, HIGH_BPM);
		m.record(1, HIGH_BPM);
		expect(m.needsAttention()).to.be.false;
		m.record(2, HIGH_BPM);
		expect(m.needsAttention()).to.be.true;
		m.record(3, HIGH_BPM - 1);
		expect(m.needsAttention()).to.be.false;
	});

	test("recentReadings returns a copy", () => {
		const m = new HeartRateMonitor(1);
		m.record(0, 80);
		m.recentReadings().push({ atMs: 1, bpm: 200 });
		m.recentReadings()[0].bpm = 200;
		expect(m.recentReadings()).to.deep.equal([{ atMs: 0, bpm: 80 }]);
	});
});

describe("summaries", () => {
	test("return null when the window is empty", () => {
		const m = new HeartRateMonitor(1);
		expect(m.currentBpm()).to.equal(null);
		expect(m.averageBpm()).to.equal(null);
		expect(m.maxBpm()).to.equal(null);
	});

	test("describe the readings in the window", () => {
		const m = new HeartRateMonitor(1);
		m.record(0, 60);
		m.record(1, 100);
		m.record(2, 80);
		expect(m.currentBpm()).to.equal(80);
		expect(m.averageBpm()).to.equal(80);
		expect(m.maxBpm()).to.equal(100);
	});
});
