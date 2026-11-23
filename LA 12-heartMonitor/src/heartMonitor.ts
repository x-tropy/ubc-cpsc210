// 正常读数范围 [20, 250]
export const MIN_BPM = 20;
export const MAX_BPM = 250;
export const HIGH_BPM = 120;      // 高读数的要求
export const SUSTAINED_COUNT = 3; // 同一窗口内出现 3 条，不要求连续 3 条

export type Reading = {
	atMs: number;  // 这条读数是在第几毫秒记录的
	bpm: number;   // beats per minute
};

export class HeartRateMonitor {
	private readonly windowMs: number;
	private readings: Reading[] = [];

	public constructor(windowMinutes: number) {
		if (windowMinutes <= 0) {
			throw new Error("windowMinutes must be > 0");
		}
		this.windowMs = windowMinutes * 60_000; // 窗口长度，换算成毫秒
	}

	// 新增一条记录：reading
	public record(atMs: number, bpm: number): void {
		if (bpm < MIN_BPM || bpm > MAX_BPM) {
			throw new Error("bpm must be in range");
        }
		// 上一条读数的时间索引：this.readings[this.readings.length - 1].atMs
		if (this.readings.length > 0 && atMs < this.readings[this.readings.length - 1].atMs) {
			throw new Error("atMs precedes the last reading");
		}
		this.readings.push({ atMs: atMs, bpm: bpm });
        const oldestAllowed = atMs - this.windowMs;
        this.readings = this.readings.filter((r) => r.atMs >= oldestAllowed);
		// 优化性能：
        // let drop = 0;
        // while (drop < this.readings.length && this.readings[drop].atMs < oldestAllowed) {
        //     drop++;
        // }
        // if (drop > 0) {
        //     this.readings.splice(0, drop);
        // }
	}

	// 最近记录的一次 reading
	public currentBpm(): number | null {
		if (this.readings.length === 0) {
			return null;
		}
		return this.readings[this.readings.length - 1].bpm;
	}

	public averageBpm(): number | null {
		if (this.readings.length === 0) {
			return null;
		}
		let total = 0;
		for (const r of this.readings) {
			total = total + r.bpm;
        }
		// let total = this.readings.reduce((accum, curr) => accum + curr.bpm, 0)
		return total / this.readings.length;
	}

	public maxBpm(): number | null {
		if (this.readings.length === 0) {
			return null;
		}
		let max = this.readings[0].bpm;
		for (const r of this.readings) {
			if (r.bpm > max) {
				max = r.bpm;
			}
        }
		// return Math.max(...this.readings.map((r) => r.bpm));
		return max;
	}

	// 但凡窗口内有一个正常值都不会报警
	public needsAttention(): boolean {
		return this.readings.length >= SUSTAINED_COUNT && this.readings.every((r) => r.bpm >= HIGH_BPM);
	}

	public recentReadings(): Reading[] {
		return this.readings.map((r) => ({ atMs: r.atMs, bpm: r.bpm }));
	}
}
