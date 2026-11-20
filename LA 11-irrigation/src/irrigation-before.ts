import assert from "node:assert/strict";

export type ZoneRecord = {
	name: string;
	moisture: number;
	threshold: number;  // 小于阈值，则需要给水
	absorptionPerMinute: number; // 该区域的吸水速率
};

export type CycleDecision = {
	zoneName: string;
	minutes: number;
	moistureBefore: number;
	moistureAfter: number;
};

export type Allocation = {
	zoneName: string;
	minutes: number;
};

/**
 * Runs irrigation cycles over a garden's zones. A god class: it validates the
 * zones, validates the budget, decides each zone's minutes, and waters the
 * zones, all in one place.
 */
export class IrrigationSystem {
	zones: ZoneRecord[];
	totalBudgetMinutes: number;
	maxMinutesPerZone: number;

	constructor(zones: ZoneRecord[], totalBudgetMinutes: number, maxMinutesPerZone: number) {
		assert(totalBudgetMinutes >= 0, "totalBudgetMinutes must be >= 0");
		assert(maxMinutesPerZone >= 0, "maxMinutesPerZone must be >= 0");
		assert(maxMinutesPerZone <= totalBudgetMinutes, "maxMinutesPerZone must be <= totalBudgetMinutes");

		for (const zone of zones) {
			assert(zone.name.length > 0, "zone name must be non-empty");
			assert(zone.moisture >= 0 && zone.moisture <= 100, "moisture in [0,100]");
			assert(zone.threshold >= 0 && zone.threshold <= 100, "threshold in [0,100]");
			assert(zone.absorptionPerMinute > 0, "absorptionPerMinute must be > 0");
		}

		this.zones = zones.map((zone) => ({ ...zone }));
		this.totalBudgetMinutes = totalBudgetMinutes;
		this.maxMinutesPerZone = maxMinutesPerZone;
	}

	moistureSnapshot(): { name: string; moisture: number }[] {
		return this.zones.map((zone) => ({ name: zone.name, moisture: zone.moisture }));
	}

	runCycle(): CycleDecision[] {
		let remaining = this.totalBudgetMinutes;
		const decisions: CycleDecision[] = [];

		for (const zone of this.zones) {
			let minutes = 0;

			if (zone.moisture < zone.threshold && remaining > 0) {
				const deficit = zone.threshold - zone.moisture;
				const minutesNeeded = Math.ceil(deficit / zone.absorptionPerMinute);
				minutes = Math.min(minutesNeeded, this.maxMinutesPerZone, remaining);
				remaining = remaining - minutes;
			}

			const before = zone.moisture;
			const increase = minutes * zone.absorptionPerMinute;
			zone.moisture = Math.min(100, zone.moisture + increase);

			decisions.push({
				zoneName: zone.name,
				minutes: minutes,
				moistureBefore: before,
				moistureAfter: zone.moisture,
			});
		}

		return decisions;
	}
}

// TASKS 2 to 3: extract logic into Zone and WaterBudgetPolicy,
// keeping IrrigationSystem's methods unchanged. Follow the class shape
// in each Task to ensure your design runs against our tests.

// STRETCH: extract IrrigationController, keeping IrrigationSystem unchanged.
