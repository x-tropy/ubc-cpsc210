import assert from "node:assert";

export type ZoneRecord = {
	name: string;
	moisture: number;
	threshold: number;
	absorptionPerMinute: number;
};

export type Allocation = {
	zoneName: string;
	minutes: number;
};

export type CycleDecision = {
	zoneName: string;
	minutes: number;
	moistureBefore: number;
	moistureAfter: number;
};

export class Zone {
	name: string;
	moisture: number;
	threshold: number;
	absorptionPerMinute: number;

	constructor(name: string, moisture: number, threshold: number, absorptionPerMinute: number) {
		assert(name.length > 0, "zone name must be non-empty");
		assert(moisture >= 0 && moisture <= 100, "moisture in [0,100]");
		assert(threshold >= 0 && threshold <= 100, "threshold in [0,100]");
		assert(absorptionPerMinute > 0, "absorptionPerMinute must be > 0");
		this.name = name;
		this.moisture = moisture;
		this.threshold = threshold;
		this.absorptionPerMinute = absorptionPerMinute;
	}

	needsWater(): boolean {
		return this.moisture < this.threshold;
	}

	minutesToReachThreshold(): number {
		if (!this.needsWater()) {
			return 0;
		}
		return Math.ceil((this.threshold - this.moisture) / this.absorptionPerMinute);
	}

	applyWater(minutes: number): { before: number; after: number } {
		assert(minutes >= 0, "minutes must be >= 0");
		const before = this.moisture;
		this.moisture = Math.min(100, this.moisture + minutes * this.absorptionPerMinute);
		return { before: before, after: this.moisture };
	}
}

export class WaterBudgetPolicy {
	totalBudgetMinutes: number;
	maxMinutesPerZone: number;

	constructor(totalBudgetMinutes: number, maxMinutesPerZone: number) {
		assert(totalBudgetMinutes >= 0, "totalBudgetMinutes must be >= 0");
		assert(maxMinutesPerZone >= 0, "maxMinutesPerZone must be >= 0");
		assert(maxMinutesPerZone <= totalBudgetMinutes, "max must be <= total");
		this.totalBudgetMinutes = totalBudgetMinutes;
		this.maxMinutesPerZone = maxMinutesPerZone;
	}

	allocate(zones: Zone[]): Allocation[] {
		let remaining = this.totalBudgetMinutes;
		const allocations: Allocation[] = [];
		for (const zone of zones) {
			let minutes = 0;
			if (zone.needsWater() && remaining > 0) {
				minutes = Math.min(zone.minutesToReachThreshold(), this.maxMinutesPerZone, remaining);
				remaining = remaining - minutes;
			}
			allocations.push({ zoneName: zone.name, minutes: minutes });
		}
		return allocations;
	}
}

export class IrrigationSystem {
	zones: Zone[];
	policy: WaterBudgetPolicy;

	constructor(zones: ZoneRecord[], totalBudgetMinutes: number, maxMinutesPerZone: number) {
		this.zones = zones.map((z) => new Zone(z.name, z.moisture, z.threshold, z.absorptionPerMinute));
		this.policy = new WaterBudgetPolicy(totalBudgetMinutes, maxMinutesPerZone);
	}

	runCycle(): CycleDecision[] {
		const allocations = this.policy.allocate(this.zones);
		const decisions: CycleDecision[] = [];
		let i = 0;
		for (const zone of this.zones) {
			const watered = zone.applyWater(allocations[i].minutes);
			decisions.push({
				zoneName: zone.name,
				minutes: allocations[i].minutes,
				moistureBefore: watered.before,
				moistureAfter: watered.after,
			});
			i = i + 1;
		}
		return decisions;
	}
}
