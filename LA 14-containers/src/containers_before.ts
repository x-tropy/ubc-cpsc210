/**
 * The material streams a recyclable container can be sorted into.
 */
export type Stream = "paper" | "plastic" | "metal" | "glass";

// Capabilities: small interfaces, each for one operation. A container
// implements only the ones it supports. A capability is a slice of a
// container, not the whole of it: each container below also has state and
// behaviour of its own that no interface mentions and no machine can reach.

/**
 * A container that can be sorted into a recycling stream.
 */
export interface Recyclable {
	/**
	 * Reports which recycling stream this container belongs in.
	 *
	 * @returns {Stream} the material stream this container is recycled into
	 */
	recyclingStream(): Stream;
}

/**
 * A container that can be composted.
 */
export interface Compostable {
	/**
	 * Reports how much compost this container produces.
	 *
	 * @returns {number} the grams of compost this container yields
	 */
	compostGrams(): number;
}

/**
 * A container that carries a refundable deposit.
 */
export interface Refundable {
	/**
	 * Reports the deposit paid on this container.
	 *
	 * @returns {number} the deposit, in cents, refunded when this container is returned
	 */
	depositCents(): number;
}

/**
 * A container that can be refilled and used again a limited number of times.
 */
export interface Reusable {
	/**
	 * Refills this container for another use.
	 *
	 * @throws {Error} when usesRemaining() is 0, or when the container cannot be refilled in its current state
	 */
	refill(): void;

	/**
	 * Reports how many refills this container has left.
	 *
	 * @returns {number} how many more times this container can be refilled
	 */
	usesRemaining(): number;
}

// Given containers. Each is a thing in its own right first: it has a size, a
// state, and operations of its own. The capabilities it lists after
// `implements` are the parts of it a machine can use.

/** A bottle holding at least this many millilitres carries the larger deposit. */
export const LARGE_BOTTLE_ML = 1000;

/**
 * A glass bottle of a given volume. It can be filled and poured, is recycled
 * as glass, carries a deposit that depends on its size, and can be refilled a
 * limited number of times, but only when it is empty.
 */
export class GlassBottle implements Recyclable, Refundable, Reusable {
	private readonly volumeMl: number;
	private contentsMl: number;
	private remaining: number;

	/**
	 * Creates an empty bottle.
	 *
	 * @param {number} volumeMl how much the bottle holds when full, in millilitres
	 * @param {number} refills how many refills the bottle starts with
	 * @throws {Error} when volumeMl is not positive
	 */
	public constructor(volumeMl: number, refills = 5) {
		if (volumeMl <= 0) {
			throw new Error("a bottle must hold more than 0 ml");
		}
		this.volumeMl = volumeMl;
		this.contentsMl = 0;
		this.remaining = refills;
	}

	// The bottle's own behaviour. No capability names these, so no machine can call them.

	/**
	 * Pours liquid into the bottle.
	 *
	 * @param {number} ml how much to add, in millilitres
	 * @throws {Error} when the bottle would overflow
	 */
	public fill(ml: number): void {
		if (this.contentsMl + ml > this.volumeMl) {
			throw new Error("the bottle would overflow");
		}
		this.contentsMl += ml;
	}

	/**
	 * Pours liquid out of the bottle.
	 *
	 * @param {number} ml how much to remove, in millilitres
	 * @throws {Error} when the bottle holds less than ml
	 */
	public pour(ml: number): void {
		if (ml > this.contentsMl) {
			throw new Error("the bottle does not hold that much");
		}
		this.contentsMl -= ml;
	}

	/**
	 * Reports how much the bottle currently holds.
	 *
	 * @returns {number} the contents, in millilitres
	 */
	public contents(): number {
		return this.contentsMl;
	}

	/**
	 * Reports whether the bottle holds nothing.
	 *
	 * @returns {boolean} true when the contents are 0 ml
	 */
	public isEmpty(): boolean {
		return this.contentsMl === 0;
	}

	// Capabilities: views onto the state above.

	/**
	 * Reports which recycling stream this bottle belongs in.
	 *
	 * @returns {Stream} always "glass"
	 */
	public recyclingStream(): Stream {
		return "glass";
	}

	/**
	 * Reports the deposit paid on this bottle, which depends on its size.
	 *
	 * @returns {number} 25 cents for a bottle of LARGE_BOTTLE_ML or more, otherwise 10 cents
	 */
	public depositCents(): number {
		if (this.volumeMl >= LARGE_BOTTLE_ML) {
			return 25;
		}
		return 10;
	}

	/**
	 * Refills the bottle to full, using up one of its remaining refills.
	 *
	 * @throws {Error} when no refills remain, or when the bottle is not empty
	 */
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

	/**
	 * Reports how many refills this bottle has left.
	 *
	 * @returns {number} the refills remaining
	 */
	public usesRemaining(): number {
		return this.remaining;
	}
}

/**
 * An aluminum can of a given volume. It can be crushed to take less room,
 * is recycled as metal, and carries a fixed deposit whatever its size.
 */
export class AluminumCan implements Recyclable, Refundable {
	private readonly volumeMl: number;
	private crushed: boolean;

	/**
	 * Creates an uncrushed can.
	 *
	 * @param {number} volumeMl how much the can held, in millilitres
	 */
	public constructor(volumeMl = 355) {
		this.volumeMl = volumeMl;
		this.crushed = false;
	}

	// The can's own behaviour.

	/**
	 * Crushes the can flat. Crushing changes nothing a machine can see.
	 *
	 * @throws {Error} when the can is already crushed
	 */
	public crush(): void {
		if (this.crushed) {
			throw new Error("the can is already crushed");
		}
		this.crushed = true;
	}

	/**
	 * Reports whether the can has been crushed.
	 *
	 * @returns {boolean} true once crush() has been called
	 */
	public isCrushed(): boolean {
		return this.crushed;
	}

	/**
	 * Reports how much room the can takes.
	 *
	 * @returns {number} its volume in millilitres, or a tenth of that once crushed
	 */
	public spaceMl(): number {
		if (this.crushed) {
			return this.volumeMl / 10;
		}
		return this.volumeMl;
	}

	// Capabilities.

	/**
	 * Reports which recycling stream this can belongs in.
	 *
	 * @returns {Stream} always "metal"
	 */
	public recyclingStream(): Stream {
		return "metal";
	}

	/**
	 * Reports the deposit paid on this can.
	 *
	 * @returns {number} always 5 cents
	 */
	public depositCents(): number {
		return 5;
	}
}

/**
 * Some food waste of a given kind and weight. It can be described, and it
 * composts to its own weight.
 */
export class FoodScrap implements Compostable {
	private readonly kind: string;
	private readonly grams: number;

	/**
	 * Creates a scrap.
	 *
	 * @param {string} kind what the scrap is, such as "apple cores"
	 * @param {number} grams how much it weighs
	 * @throws {Error} when grams is not positive
	 */
	public constructor(kind: string, grams: number) {
		if (grams <= 0) {
			throw new Error("a scrap must weigh more than 0 g");
		}
		this.kind = kind;
		this.grams = grams;
	}

	// The scrap's own behaviour.

	/**
	 * Describes the scrap for a label.
	 *
	 * @returns {string} the weight and kind, such as "500 g of apple cores"
	 */
	public describe(): string {
		return `${this.grams} g of ${this.kind}`;
	}

	// Capability.

	/**
	 * Reports how much compost this scrap produces.
	 *
	 * @returns {number} its weight in grams
	 */
	public compostGrams(): number {
		return this.grams;
	}
}

/** Cardboard composts to one gram for every this many square centimetres of it. */
export const CARDBOARD_CM2_PER_GRAM = 10;

// You implement: make the cardboard box Recyclable and Compostable. Its own
// behaviour, the dimensions, the volume, the surface area, and flattening, is
// provided. Add the two capabilities after `implements`, and the compiler will
// tell you which methods the box then has to provide.

/**
 * A cardboard box with given dimensions. It can be flattened. Once you have
 * done TASK 1 it is also recycled as paper and composts in proportion to how
 * much cardboard it is made of.
 */
export class CardboardBox {
	private readonly widthCm: number;
	private readonly heightCm: number;
	private readonly depthCm: number;
	private flattened: boolean;

	/**
	 * Creates an unflattened box.
	 *
	 * @param {number} widthCm the width, in centimetres
	 * @param {number} heightCm the height, in centimetres
	 * @param {number} depthCm the depth, in centimetres
	 */
	public constructor(widthCm: number, heightCm: number, depthCm: number) {
		this.widthCm = widthCm;
		this.heightCm = heightCm;
		this.depthCm = depthCm;
		this.flattened = false;
	}

	// The box's own behaviour.

	/**
	 * Reports how much the box holds.
	 *
	 * @returns {number} its volume in litres
	 */
	public volumeLitres(): number {
		return (this.widthCm * this.heightCm * this.depthCm) / 1000;
	}

	/**
	 * Reports how much cardboard the box is made of.
	 *
	 * @returns {number} the area of its six faces, in square centimetres
	 */
	public surfaceAreaCm2(): number {
		const front = this.widthCm * this.heightCm;
		const side = this.heightCm * this.depthCm;
		const top = this.widthCm * this.depthCm;
		return 2 * (front + side + top);
	}

	/**
	 * Flattens the box for storage.
	 *
	 * @throws {Error} when the box is already flattened
	 */
	public flatten(): void {
		if (this.flattened) {
			throw new Error("the box is already flattened");
		}
		this.flattened = true;
	}

	/**
	 * Reports whether the box has been flattened.
	 *
	 * @returns {boolean} true once flatten() has been called
	 */
	public isFlattened(): boolean {
		return this.flattened;
	}

	// TASK 1: the capabilities go here. The box recycles as paper, and composts
	// to one gram per CARDBOARD_CM2_PER_GRAM square centimetres of its surface
	// area. Document each method the way the other containers do.
}

// You implement: the machines. Each depends only on the capability it needs,
// so it works with any container that provides it, including a test double.

/**
 * A machine that refunds deposits. It works with any Refundable container.
 */
export class DepositMachine {
	/**
	 * Adds up the deposits on the given containers.
	 *
	 * @param {Refundable[]} containers the containers being returned
	 * @returns {number} the total deposit, in cents, across the given containers, or 0 for an empty list
	 */
	public totalRefund(containers: Refundable[]): number {
		throw new Error("not implemented");
	}
}

/**
 * A station that refills containers. It works with any Reusable container.
 */
export class RefillStation {
	/**
	 * Refills every container that still has uses remaining, once each, and
	 * leaves the others untouched.
	 *
	 * @param {Reusable[]} containers the containers to refill
	 */
	public refillAll(containers: Reusable[]): void {
		throw new Error("not implemented");
	}
}

/**
 * A station that sorts containers into recycling streams. It works with any
 * Recyclable container.
 */
export class SortingStation {
	/**
	 * Counts how many of the given containers go to each stream.
	 *
	 * @param {Recyclable[]} containers the containers to sort
	 * @returns {Record<Stream, number>} one count per stream, with 0 for a stream no container goes to
	 */
	public countByStream(containers: Recyclable[]): Record<Stream, number> {
		throw new Error("not implemented");
	}
}
