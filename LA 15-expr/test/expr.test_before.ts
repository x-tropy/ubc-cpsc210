import { describe, expect, test } from "vitest";
import { Add, Literal } from "../src/expr";

// A worked example: build a small tree and check both operations on it.
test("addition evaluates its subtree and renders it", () => {
	const tree = new Add(new Literal(2), new Literal(3));
	expect(tree.evaluate()).to.equal(5);
	expect(tree.toString()).to.equal("(2 + 3)");
});

// Add a test as you finish each node. A test earns marks when it fails on a
// plausible wrong version, such as one that adds instead of multiplying,
// subtracts in the wrong order, forgets to negate, or prints the wrong sign.
describe("TASK 1: Multiply", () => {
	test.todo("evaluates to the product");
	test.todo("renders with *");
});

describe("TASK 2: Subtract", () => {
	test.todo("evaluates left minus right");
	test.todo("renders with -");
});

describe("TASK 3: Negate", () => {
	test.todo("flips the sign of its operand");
	test.todo("renders with a leading -");
});

describe("TASK 4: a composed tree", () => {
	test.todo("a tree three levels deep evaluates and renders through the Expression type");
});

describe("TASK 5: height", () => {
	test.todo("a Literal has height 1, and (2 + 3) has height 2");
	test.todo("an operator whose right side is taller than its left");
	test.todo("a Negate is one taller than its operand");
});
