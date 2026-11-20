import { describe, expect, test } from "vitest";
import { IrrigationSystem, WaterBudgetPolicy, Zone } from "../src/irrigation-after";

describe("Zone", () => {
	test("needsWater is true only below the threshold", () => {
		expect(new Zone("a", 30, 50, 5).needsWater()).to.be.true;
		expect(new Zone("a", 50, 50, 5).needsWater()).to.be.false;
	});

	test("minutesToReachThreshold rounds up", () => {
		expect(new Zone("a", 30, 50, 6).minutesToReachThreshold()).to.equal(4);
		expect(new Zone("a", 60, 50, 6).minutesToReachThreshold()).to.equal(0);
	});

	test("applyWater caps moisture at 100 and returns before and after", () => {
		const zone = new Zone("a", 90, 95, 5);
		expect(zone.applyWater(10)).to.deep.equal({ before: 90, after: 100 });
	});

	test("constructor rejects invalid values", () => {
		expect(() => new Zone("", 30, 50, 5)).to.throw();
		expect(() => new Zone("a", 101, 50, 5)).to.throw();
		expect(() => new Zone("a", 30, 50, 0)).to.throw();
	});
});

describe("WaterBudgetPolicy", () => {
	test("allocate respects per-zone max and the remaining budget", () => {
		const policy = new WaterBudgetPolicy(10, 6);
		const zones = [new Zone("a", 0, 50, 5), new Zone("b", 0, 50, 5), new Zone("c", 80, 50, 5)];
		expect(policy.allocate(zones)).to.deep.equal([
			{ zoneName: "a", minutes: 6 },
			{ zoneName: "b", minutes: 4 },
			{ zoneName: "c", minutes: 0 },
		]);
	});
});

describe("IrrigationSystem", () => {
	test("runCycle waters each zone with its allocation", () => {
		const system = new IrrigationSystem(
			[
				{ name: "a", moisture: 30, threshold: 50, absorptionPerMinute: 5 },
				{ name: "b", moisture: 70, threshold: 50, absorptionPerMinute: 5 },
			],
			20,
			10,
		);
		expect(system.runCycle()).to.deep.equal([
			{ zoneName: "a", minutes: 4, moistureBefore: 30, moistureAfter: 50 },
			{ zoneName: "b", minutes: 0, moistureBefore: 70, moistureAfter: 70 },
		]);
	});
});
