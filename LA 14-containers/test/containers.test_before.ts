import { describe, expect, test } from "vitest";
import { AluminumCan, GlassBottle, type Reusable } from "../src/containers";

// Exemplar tests of the given containers' own behaviour. Nothing in the
// activity asks you to change these containers, but their behaviour beyond
// the capabilities is tested too, so you can see what a whole container is
// before you write the much smaller doubles below.
test("a glass bottle can be filled and poured", () => {
	const bottle = new GlassBottle(750);
	bottle.fill(500);
	bottle.pour(200);
	expect(bottle.contents()).to.equal(300);
	expect(bottle.isEmpty()).to.equal(false);
});

test("a glass bottle must be empty before it is refilled", () => {
	const bottle = new GlassBottle(750);
	bottle.fill(100);
	expect(() => bottle.refill()).to.throw("must be empty");
});

test("crushing a can changes nothing a machine can see", () => {
	const can = new AluminumCan(355);
	can.crush();
	expect(can.isCrushed()).to.equal(true);
	expect(can.depositCents()).to.equal(5);
	expect(can.recyclingStream()).to.equal("metal");
});

// Exemplar test double: a class that implements a capability so a machine can
// be tested without real containers. Compare it with GlassBottle above: one
// capability, two methods, and only the state the machine's test needs. This
// double counts every refill it is asked to do and reports the uses remaining
// you give it. Use it for the RefillStation (README, Task 4). Write your own
// doubles in this file, next to this one: `StubRefundable` for the
// DepositMachine (README, Task 3) and `StubRecyclable` for the SortingStation
// (README, Task 5). Give each this shape: a constructor that stores the value
// your test chooses, and a capability method that returns it.
class RecordingReusable implements Reusable {
	public refills: number; // for easier testing, could be private with a getter
	private remaining: number;

	public constructor(remaining: number) {
		this.refills = 0;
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

// Exemplar test driving a double directly, before any machine exists.
test("a recording double counts its refills", () => {
	const container = new RecordingReusable(2);
	container.refill();
	expect(container.refills).to.equal(1);
	expect(container.usesRemaining()).to.equal(1);
});

describe("TASK 1: CardboardBox", () => {
	test.todo("is Recyclable: recycles into paper");
	test.todo("is Compostable: composts to one gram per 10 square centimetres of its surface area");
});

describe("TASKS 2 and 3: DepositMachine, through StubRefundable", () => {
	test.todo("sums the deposits of containers with different deposits");
	test.todo("refunds 0 for an empty list");
});

describe("TASK 4: RefillStation, through RecordingReusable", () => {
	test.todo("refills containers with 1 or more uses left once each, and leaves one with 0 alone");
});

describe("TASK 5: SortingStation", () => {
	test.todo("counts two containers in the same stream as 2, and every other stream as 0");
	test.todo("an empty list counts 0 for every stream");
	test.todo("a StubRecyclable that recycles into plastic is counted as plastic");
});
