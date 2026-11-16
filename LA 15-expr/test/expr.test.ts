import { describe, expect, test } from "vitest";
import { Add, Expression, Literal, Multiply, Negate, Subtract } from "../src/expr";

describe("Multiply", () => {
	test("evaluates and renders", () => {
		const e: Expression = new Multiply(new Literal(3), new Literal(4));
		expect(e.evaluate()).to.equal(12);
		expect(e.toString()).to.equal("(3 * 4)");
	});
});

describe("Subtract", () => {
	test("evaluates left minus right and renders", () => {
		const e: Expression = new Subtract(new Literal(10), new Literal(3));
		expect(e.evaluate()).to.equal(7);
		expect(e.toString()).to.equal("(10 - 3)");
	});
});

describe("Negate", () => {
	test("over a number", () => {
		const e: Expression = new Negate(new Literal(5));
		expect(e.evaluate()).to.equal(-5);
		expect(e.toString()).to.equal("-5");
	});

	test("over a binary node", () => {
		const e: Expression = new Negate(new Add(new Literal(2), new Literal(3)));
		expect(e.evaluate()).to.equal(-5);
		expect(e.toString()).to.equal("-(2 + 3)");
	});
});

describe("composed tree", () => {
	test("evaluates and renders through Expression", () => {
		const tree: Expression = new Negate(
			new Multiply(new Add(new Literal(2), new Literal(3)), new Subtract(new Literal(10), new Literal(6))),
		);
		expect(tree.evaluate()).to.equal(-20);
		expect(tree.toString()).to.equal("-((2 + 3) * (10 - 6))");
	});
});

describe("height", () => {
	test("a literal has height 1", () => {
		const e: Expression = new Literal(7);
		expect(e.height()).to.equal(1);
	});

	test("an operator is one more than its taller side, taller side on the right", () => {
		const e: Expression = new Add(new Literal(1), new Multiply(new Literal(2), new Negate(new Literal(3))));
		expect(e.height()).to.equal(4);
	});

	test("a negation is one more than its operand", () => {
		const tree: Expression = new Negate(new Multiply(new Add(new Literal(2), new Literal(3)), new Literal(4)));
		expect(tree.height()).to.equal(4);
	});
});
