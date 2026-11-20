import { describe, expect, test } from "vitest";
import { IrrigationSystem } from "../src/irrigation-after";

test("runCycle waters eligible zones in input order under limited budget", () => {
	const system = new IrrigationSystem(
		[
			{ name: "Front", moisture: 30, threshold: 40, absorptionPerMinute: 5 },
			{ name: "Back", moisture: 10, threshold: 40, absorptionPerMinute: 5 },
			{ name: "Side", moisture: 20, threshold: 40, absorptionPerMinute: 5 },
		],
		4,
		4,
	);
	const decisions = system.runCycle();
	expect(decisions.map((decision) => ({ zoneName: decision.zoneName, minutes: decision.minutes }))).to.deep.equal([
		{ zoneName: "Front", minutes: 2 },
		{ zoneName: "Back", minutes: 2 },
		{ zoneName: "Side", minutes: 0 },
	]);
});

describe("runCycle respects maxMinutesPerZone", () => {
	test("caps Front at 3", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 0, threshold: 60, absorptionPerMinute: 10 },
				{ name: "Back", moisture: 0, threshold: 60, absorptionPerMinute: 10 },
			],
			10,
			3,
		);
		expect(system.runCycle()[0].minutes).to.equal(3);
	});
	test("caps Back at 3", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 0, threshold: 60, absorptionPerMinute: 10 },
				{ name: "Back", moisture: 0, threshold: 60, absorptionPerMinute: 10 },
			],
			10,
			3,
		);
		expect(system.runCycle()[1].minutes).to.equal(3);
	});
});

describe("runCycle does not water zones already above threshold", () => {
	test("keeps Front dry", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 45, threshold: 40, absorptionPerMinute: 5 },
				{ name: "Back", moisture: 39, threshold: 40, absorptionPerMinute: 5 },
			],
			2,
			2,
		);
		expect(system.runCycle()[0].minutes).to.equal(0);
	});
	test("waters Back for one minute", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 45, threshold: 40, absorptionPerMinute: 5 },
				{ name: "Back", moisture: 39, threshold: 40, absorptionPerMinute: 5 },
			],
			2,
			2,
		);
		expect(system.runCycle()[1].minutes).to.equal(1);
	});
});

describe("moisture is capped at 100 after watering", () => {
	test("decision reports capped moisture", () => {
		const system = new IrrigationSystem([{ name: "Front", moisture: 98, threshold: 99, absorptionPerMinute: 5 }], 5, 5);
		expect(system.runCycle()[0].moistureAfter).to.equal(100);
	});
	test("snapshot shows capped moisture", () => {
		const system = new IrrigationSystem([{ name: "Front", moisture: 98, threshold: 99, absorptionPerMinute: 5 }], 5, 5);
		system.runCycle();
		expect(system.moistureSnapshot()).to.deep.equal([{ name: "Front", moisture: 100 }]);
	});
});

describe("TASK 1: tests the baseline is missing", () => {
	test.todo("two cycles leave each zone at the expected moisture");
});

describe("TASK 2: Zone", () => {
	test.todo("a zone below its threshold needs water and one at or above it does not");
	test.todo("minutesToReachThreshold rounds up");
	test.todo("applyWater caps moisture at 100");
	test.todo("applyWater throws for negative minutes");
});

describe("TASK 3: WaterBudgetPolicy", () => {
	test.todo("allocate serves zones in input order until the budget runs out");
	test.todo("allocate caps each zone at maxMinutesPerZone");
});

describe("baseline: one cycle", () => {
	test("first zone increases after one cycle", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 20, threshold: 40, absorptionPerMinute: 5 },
				{ name: "Back", moisture: 20, threshold: 40, absorptionPerMinute: 5 },
			],
			3,
			3,
		);
		system.runCycle();
		expect(system.moistureSnapshot()[0].moisture).to.equal(35);
	});
	test("second zone remains unchanged after one cycle", () => {
		const system = new IrrigationSystem(
			[
				{ name: "Front", moisture: 20, threshold: 40, absorptionPerMinute: 5 },
				{ name: "Back", moisture: 20, threshold: 40, absorptionPerMinute: 5 },
			],
			3,
			3,
		);
		system.runCycle();
		expect(system.moistureSnapshot()[1].moisture).to.equal(20);
	});
});
