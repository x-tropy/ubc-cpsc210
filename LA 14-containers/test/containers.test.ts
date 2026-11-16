import { describe, expect, test } from "vitest";
import {
	AluminumCan,
	CardboardBox,
	FoodScrap,
	GlassBottle,
	DepositMachine,
	Recyclable,
	RefillStation,
	Refundable,
	Reusable,
	SortingStation,
	Stream,
} from "../src/containers";

class StubRefundable implements Refundable {
	private readonly cents: number;
	public constructor(cents: number) {
		this.cents = cents;
	}
	public depositCents(): number {
		return this.cents;
	}
}

class StubRecyclable implements Recyclable {
	private readonly stream: Stream;
	public constructor(stream: Stream) {
		this.stream = stream;
	}
	public recyclingStream(): Stream {
		return this.stream;
	}
}

class RecordingReusable implements Reusable {
	public refills = 0;
	private remaining: number;
	public constructor(remaining: number) {
		this.remaining = remaining;
	}
	public refill(): void {
		this.refills += 1;
		this.remaining -= 1;
	}
	public usesRemaining(): number {
		return this.remaining;
	}
}

describe("CardboardBox", () => {
	test("is paper and composts by surface area", () => {
		const box = new CardboardBox(30, 20, 10);
		expect(box.recyclingStream()).to.equal("paper");
		expect(box.compostGrams()).to.equal(220);
	});
});

describe("given containers", () => {
	test("GlassBottle deposit depends on size and refill needs an empty bottle", () => {
		expect(new GlassBottle(500).depositCents()).to.equal(10);
		expect(new GlassBottle(1000).depositCents()).to.equal(25);
		const bottle = new GlassBottle(500, 1);
		bottle.refill();
		expect(bottle.contents()).to.equal(500);
		expect(() => bottle.refill()).to.throw();
	});

	test("AluminumCan and FoodScrap", () => {
		expect(new AluminumCan().depositCents()).to.equal(5);
		expect(new AluminumCan().recyclingStream()).to.equal("metal");
		expect(new FoodScrap("apple cores", 500).compostGrams()).to.equal(500);
	});
});

describe("DepositMachine", () => {
	test("totalRefund adds every deposit", () => {
		const machine = new DepositMachine();
		expect(machine.totalRefund([])).to.equal(0);
		expect(machine.totalRefund([new StubRefundable(5), new StubRefundable(7)])).to.equal(12);
	});
});

describe("RefillStation", () => {
	test("refillAll refills each container with uses remaining exactly once", () => {
		const none = new RecordingReusable(0);
		const one = new RecordingReusable(1);
		const several = new RecordingReusable(4);
		new RefillStation().refillAll([none, one, several]);
		expect([none.refills, one.refills, several.refills]).to.deep.equal([0, 1, 1]);
	});
});

describe("SortingStation", () => {
	test("countByStream counts a mix of containers", () => {
		const counts = new SortingStation().countByStream([
			new GlassBottle(500),
			new AluminumCan(),
			new CardboardBox(1, 1, 1),
			new GlassBottle(1000),
		]);
		expect(counts).to.deep.equal({ paper: 1, plastic: 0, metal: 1, glass: 2 });
	});

	test("countByStream gives zeros for an empty list", () => {
		expect(new SortingStation().countByStream([])).to.deep.equal({ paper: 0, plastic: 0, metal: 0, glass: 0 });
	});

	test("countByStream counts plastic through a stub", () => {
		const counts = new SortingStation().countByStream([new StubRecyclable("plastic"), new StubRecyclable("plastic")]);
		expect(counts.plastic).to.equal(2);
	});
});
