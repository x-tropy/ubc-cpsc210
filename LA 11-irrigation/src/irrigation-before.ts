import assert from "node:assert/strict";

// 每个 zone 的固定属性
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

// 给某个区域分配多少分钟
export type Allocation = {
	zoneName: string;
	minutes: number;
};

/**
 * Runs irrigation cycles over a garden's zones. A god class: it validates the
 * zones, validates the budget, decides each zone's minutes, and waters the
 * zones, all in one place.
 */

// 1. 校验 zone
// 2. 校验 budget
// 3. 分配策略（每个 zone 分配多少分钟）
// 4. 给水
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

		this.zones = zones.map((zone) => ({ ...zone })); // object 展开语法，也是在复制值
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
				// 不足的部分需要通过浇水若干分钟补充
                const minutesNeeded = Math.ceil(deficit / zone.absorptionPerMinute);
				// 由最小值决定浇水分钟数
                minutes = Math.min(minutesNeeded, this.maxMinutesPerZone, remaining);
				// 用掉的分钟数从预算中减去
				remaining = remaining - minutes;
			}

			const before = zone.moisture;
            const increase = minutes * zone.absorptionPerMinute;
			// 浇水后的新湿度
			zone.moisture = Math.min(100, zone.moisture + increase);

			// 把对某个 zone 的浇水详情记录在 decisions 里面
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
