export const MIN_BPM = 20;
export const MAX_BPM = 250;
export const HIGH_BPM = 120;
export const SUSTAINED_COUNT = 3;

export type Reading = {
	atMs: number;
	bpm: number;
};

export class HeartRateMonitor {
	private readonly windowMs: number;
	private readings: Reading[] = [];

	public constructor(windowMinutes: number) {
		if (windowMinutes <= 0) {
			throw new Error("windowMinutes must be > 0");
		}
		this.windowMs = windowMinutes * 60_000;
	}

	public record(atMs: number, bpm: number): void {
		if (bpm < MIN_BPM || bpm > MAX_BPM) {
			throw new Error("bpm must be in range");
		}
		if (this.readings.length > 0 && atMs < this.readings[this.readings.length - 1].atMs) {
			throw new Error("atMs precedes the last reading");
		}
		this.readings.push({ atMs: atMs, bpm: bpm });
		const oldestAllowed = atMs - this.windowMs;
		this.readings = this.readings.filter((r) => r.atMs >= oldestAllowed);
	}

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
		return max;
	}

	public needsAttention(): boolean {
		return this.readings.length >= SUSTAINED_COUNT && this.readings.every((r) => r.bpm >= HIGH_BPM);
	}

	public recentReadings(): Reading[] {
		return this.readings.map((r) => ({ atMs: r.atMs, bpm: r.bpm }));
	}
}
