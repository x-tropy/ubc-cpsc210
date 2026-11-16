export type Stream = "paper" | "plastic" | "metal" | "glass";

export interface Recyclable {
		recyclingStream(): Stream;
}

export interface Compostable {
		compostGrams(): number;
}

export interface Refundable {
		depositCents(): number;
}

export interface Reusable {
		refill(): void;

		usesRemaining(): number;
}

export const LARGE_BOTTLE_ML = 1000;

export class GlassBottle implements Recyclable, Refundable, Reusable {
	private readonly volumeMl: number;
	private contentsMl: number;
	private remaining: number;

		public constructor(volumeMl: number, refills = 5) {
		if (volumeMl <= 0) {
			throw new Error("a bottle must hold more than 0 ml");
		}
		this.volumeMl = volumeMl;
		this.contentsMl = 0;
		this.remaining = refills;
	}

		public fill(ml: number): void {
		if (this.contentsMl + ml > this.volumeMl) {
			throw new Error("the bottle would overflow");
		}
		this.contentsMl += ml;
	}

		public pour(ml: number): void {
		if (ml > this.contentsMl) {
			throw new Error("the bottle does not hold that much");
		}
		this.contentsMl -= ml;
	}

		public contents(): number {
		return this.contentsMl;
	}

		public isEmpty(): boolean {
		return this.contentsMl === 0;
	}

		public recyclingStream(): Stream {
		return "glass";
	}

		public depositCents(): number {
		if (this.volumeMl >= LARGE_BOTTLE_ML) {
			return 25;
		}
		return 10;
	}

		public refill(): void {
		if (this.remaining <= 0) {
			throw new Error("no refills remaining");
		}
		if (this.isEmpty() === false) {
			throw new Error("the bottle must be empty before it is refilled");
		}
		this.contentsMl = this.volumeMl;
		this.remaining -= 1;
	}

		public usesRemaining(): number {
		return this.remaining;
	}
}

export class AluminumCan implements Recyclable, Refundable {
	private readonly volumeMl: number;
	private crushed: boolean;

		public constructor(volumeMl = 355) {
		this.volumeMl = volumeMl;
		this.crushed = false;
	}

		public crush(): void {
		if (this.crushed) {
			throw new Error("the can is already crushed");
		}
		this.crushed = true;
	}

		public isCrushed(): boolean {
		return this.crushed;
	}

		public spaceMl(): number {
		if (this.crushed) {
			return this.volumeMl / 10;
		}
		return this.volumeMl;
	}

		public recyclingStream(): Stream {
		return "metal";
	}

		public depositCents(): number {
		return 5;
	}
}

export class FoodScrap implements Compostable {
	private readonly kind: string;
	private readonly grams: number;

		public constructor(kind: string, grams: number) {
		if (grams <= 0) {
			throw new Error("a scrap must weigh more than 0 g");
		}
		this.kind = kind;
		this.grams = grams;
	}

		public describe(): string {
		return `${this.grams} g of ${this.kind}`;
	}

		public compostGrams(): number {
		return this.grams;
	}
}

export const CARDBOARD_CM2_PER_GRAM = 10;

export class CardboardBox implements Recyclable, Compostable {
	private readonly widthCm: number;
	private readonly heightCm: number;
	private readonly depthCm: number;
	private flattened: boolean;

		public constructor(widthCm: number, heightCm: number, depthCm: number) {
		this.widthCm = widthCm;
		this.heightCm = heightCm;
		this.depthCm = depthCm;
		this.flattened = false;
	}

		public volumeLitres(): number {
		return (this.widthCm * this.heightCm * this.depthCm) / 1000;
	}

		public surfaceAreaCm2(): number {
		const front = this.widthCm * this.heightCm;
		const side = this.heightCm * this.depthCm;
		const top = this.widthCm * this.depthCm;
		return 2 * (front + side + top);
	}

		public flatten(): void {
		if (this.flattened) {
			throw new Error("the box is already flattened");
		}
		this.flattened = true;
	}

		public isFlattened(): boolean {
		return this.flattened;
	}

	public recyclingStream(): Stream {
		return "paper";
	}

	public compostGrams(): number {
		return this.surfaceAreaCm2() / CARDBOARD_CM2_PER_GRAM;
	}
}

export class DepositMachine {
		public totalRefund(containers: Refundable[]): number {
		let total = 0;
		for (const c of containers) {
			total = total + c.depositCents();
		}
		return total;
	}
}

export class RefillStation {
		public refillAll(containers: Reusable[]): void {
		for (const c of containers) {
			if (c.usesRemaining() > 0) {
				c.refill();
			}
		}
	}
}

export class SortingStation {
		public countByStream(containers: Recyclable[]): Record<Stream, number> {
		const counts: Record<Stream, number> = { paper: 0, plastic: 0, metal: 0, glass: 0 };
		for (const c of containers) {
			counts[c.recyclingStream()] += 1;
		}
		return counts;
	}
}
