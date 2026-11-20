export type CoolingStatus = "stable" | "warning" | "emergency";

export type CoolingAssessment = {
	status: CoolingStatus;
	activePumps: number;
	netCoolingPerMinute: number;
	minutesToCritical: number | null;
	shouldScram: boolean;
};

export type ReactorSnapshot = {
	powerMw: number;
	coolantTempC: number; // coolant 指冷却剂，一般是水
	pumpOnline: boolean[];
};

// 定义返回值（冷却系统）的类型

/** The operations a reactor cooling system provides. */
export type ReactorCoolingSystem = {
	/**
	 * Sets reactor output power in megawatts.
	 * @throws {Error} when powerMw is outside [0, 1000].
	 */
	setPowerMw: (powerMw: number) => void;
	/**
	 * Marks a pump as online/offline by index.
	 * @throws {Error} when index is out of range.
	 */
	setPumpOnline(index: number, online: boolean): void;
	/** Returns the number of currently online pumps. */
	activePumpCount: () => number;
	/**
	 * Advances thermal state by the given number of minutes.
	 * @throws {Error} when minutes <= 0.
	 */
	tick(minutes: number): void;
	/** Computes current safety status and SCRAM recommendation. */
	evaluateSafety(): CoolingAssessment;
	/** Forces emergency cooldown (zero power, all pumps online). */
	startEmergencyCooldown(): void;
	/** Returns a defensive snapshot of current reactor state. */
	snapshot(): ReactorSnapshot;
};

// 值出错，则中断代码，直接抛出异常
function assertValidConstruction(pumpCount: number, initialTempC: number, criticalTempC: number): void {
	if (pumpCount <= 0) {
		throw new Error("pumpCount must be positive");
	}
	if (initialTempC < 250) {
		throw new Error("initialTempC must be >= 250");
	}
	if (criticalTempC <= initialTempC) {
		throw new Error("criticalTempC must be greater than initialTempC");
	}
}

function assertPowerInRange(powerMw: number): void {
	if (powerMw < 0 || powerMw > 1000) {
		throw new Error("powerMw must be in [0, 1000]");
	}
}

function assertPumpIndexInRange(index: number, pumpCount: number): void {
	if (index < 0 || index >= pumpCount) {
		throw new Error("pump index out of range");
	}
}

function assertPositiveMinutes(minutes: number): void {
	if (minutes <= 0) {
		throw new Error("minutes must be > 0");
	}
}

function countActivePumps(pumpOnline: boolean[]): number {
	let count = 0;
	for (const online of pumpOnline) {
		if (online) {
			count = count + 1;
		}
	}
	return count;
}

// 反应堆每分钟产生的热，减去泵每分钟带走的热，等于每分钟反应堆留下的热量
// > 0 则 warning，严重时可能出发 emergency
function netHeatPerMinute(powerMw: number, activePumps: number): number {
	return powerMw * 0.12 - activePumps * 18;
}

// 计算经过一定时间后的新温度
// 题干规定了环境温度：温度永远不会低于 250
// coolantTempC 是当前温度
function applyTick(coolantTempC: number, powerMw: number, activePumps: number, minutes: number): number {
	return Math.max(250, coolantTempC + netHeatPerMinute(powerMw, activePumps) * minutes);
}

// 产出一份评估报告
function evaluateCoolingSafety(
	coolantTempC: number,
	criticalTempC: number,
	powerMw: number,
	pumpOnline: boolean[],
): CoolingAssessment {
	const activePumps = countActivePumps(pumpOnline);
	const netHeat = netHeatPerMinute(powerMw, activePumps);
	const netCoolingPerMinute = -netHeat;

	let status: CoolingStatus;
	let shouldScram = false;

	if (coolantTempC >= criticalTempC - 20) {
		status = "emergency";
		shouldScram = true;
	} else if (activePumps === 0 && powerMw > 0) {
		status = "emergency";
		shouldScram = true;
	} else if (netHeat > 0) {
		status = "warning";
	} else {
		status = "stable";
	}

	let minutesToCritical: number | null = null;
	if (netHeat > 0) {
        const gap = criticalTempC - coolantTempC;
		// 这里用了三元操作符
		minutesToCritical = gap <= 0 ? 0 : Math.ceil(gap / netHeat);
	}

	return {
		status: status,
		activePumps: activePumps,
		netCoolingPerMinute: netCoolingPerMinute,
		minutesToCritical: minutesToCritical,
		shouldScram,
	};
}

/**
 * Builds a reactor cooling model used for verification practice. State (power,
 * coolant temperature, pumps) is hidden in the closure; the returned operations
 * are the only way to read or change it.
 *
 * Domain simplifications:
 * - heat added per minute: powerMw * 0.12
 * - heat removed per minute: activePumps * 18
 * - coolant temperature floor: 250C
 *
 * @throws {Error} when pumpCount <= 0, initialTempC < 250, or criticalTempC <= initialTempC.
 */
export function makeReactorCoolingSystem(
	pumpCount: number,
	initialTempC = 300,
	criticalTempC = 650,
): ReactorCoolingSystem {
	assertValidConstruction(pumpCount, initialTempC, criticalTempC);
	let powerMw = 0;
	let coolantTempC = initialTempC;
    let pumpOnline: boolean[] = new Array(pumpCount).fill(true);

    function settingPowerMw(newPowerMw: number): void {
		assertPowerInRange(newPowerMw);
		powerMw = newPowerMw;
    }

	return {
		setPowerMw: settingPowerMw,
		// 设置某个 pump 为 online 状态
		setPumpOnline(index: number, online: boolean): void {
			assertPumpIndexInRange(index, pumpOnline.length);
			pumpOnline[index] = online;
		},
		activePumpCount(): number {
			return countActivePumps(pumpOnline);
        },

        // 模拟时间流逝
		tick(minutes: number): void {
			assertPositiveMinutes(minutes);
			coolantTempC = applyTick(coolantTempC, powerMw, countActivePumps(pumpOnline), minutes);
		},
		evaluateSafety(): CoolingAssessment {
			return evaluateCoolingSafety(coolantTempC, criticalTempC, powerMw, pumpOnline);
		},
		startEmergencyCooldown(): void {
			powerMw = 0;  // 停掉反应堆
			pumpOnline = new Array(pumpOnline.length).fill(true); // 开动所有 pump（都 online）
		},
		snapshot(): ReactorSnapshot {
			return { powerMw, coolantTempC, pumpOnline: [...pumpOnline] };
		},
	};
}
