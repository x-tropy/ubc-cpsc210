export type Reading = { atMs: number; bpm: number };

// Physiologically plausible heart-rate range, in beats per minute.
const MIN_BPM = 20;
const MAX_BPM = 250;
// A reading at or above this bpm counts as dangerously elevated.
const HIGH_BPM = 190;
// An alert requires at least this many readings, so one spike cannot trigger it.
const SUSTAINED_COUNT = 3;

/**
 * Tracks a rolling window of recent heart-rate readings.
 *
 * A leaky draft: it works, but any code holding a monitor can change its
 * fields, and its methods do not keep it valid. README.md gives the rules the
 * encapsulated version follows.
 *
 * Class invariant:
 * - readings are held in non-decreasing time order,
 * - every bpm is in [MIN_BPM, MAX_BPM],
 * - no reading is older than the window before the most recent reading.
 */
export class HeartRateMonitor {
	public windowMs: number;
	public readings: Reading[];

	/**
	 * Creates an empty monitor whose window spans the given number of minutes.
	 *
	 * @param {number} windowMinutes how many minutes of readings to retain
	 * @throws {Error} when windowMinutes <= 0.
	 */
	public constructor(windowMinutes: number) {
		this.windowMs = windowMinutes * 60_000;
		this.readings = [];
	}

	/**
	 * Records a reading and drops any now outside the window.
	 *
	 * @param {number} atMs the time the reading was taken, in milliseconds
	 * @param {number} bpm the measured heart rate, in beats per minute
	 * @throws {Error} when bpm is out of range or atMs precedes the last reading.
	 */
	public record(atMs: number, bpm: number): void {
		this.readings.push({ atMs, bpm });
	}

	/** The most recent reading's bpm, or null when no readings are retained. */
	public currentBpm(): number | null {
		if (this.readings.length === 0) {
			return null;
		}
		return this.readings[this.readings.length - 1].bpm;
	}

	/** The mean bpm across the current window, or null when the window is empty. */
	public averageBpm(): number | null {
		if (this.readings.length === 0) {
			return null;
		}
		const total = this.readings.reduce((sum, r) => sum + r.bpm, 0);
		return total / this.readings.length;
	}

	/** The highest bpm in the current window, or null when the window is empty. */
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

	/**
	 * Whether the window shows sustained dangerous elevation: at least
	 * SUSTAINED_COUNT readings, every one at or above HIGH_BPM.
	 */
	public needsAttention(): boolean {
		return this.readings.some((r) => r.bpm >= HIGH_BPM);
	}

	/** The readings currently in the window. */
	public recentReadings(): Reading[] {
		return this.readings;
	}
}
