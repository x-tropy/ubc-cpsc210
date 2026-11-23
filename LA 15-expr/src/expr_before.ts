// An expression tree has numbers at the leaves and operators at the branches.
// Every node is an `Expression`, so a whole tree can be handled through the one
// base type, and each node supplies its own behaviour.

/**
 * A node in an expression tree. Every node can evaluate itself to a number and
 * render itself as text. What that takes differs from node to node.
 */
export abstract class Expression {
	/**
	 * Computes the value of this expression.
	 *
	 * @returns {number} the numeric value of this expression
	 */
	public abstract evaluate(): number;

	/**
	 * Renders this expression as text.
	 *
	 * @returns {string} this expression rendered as text, such as `(2 + 3)`
	 */
	public abstract toString(): string;
}

/**
 * A literal number: a leaf of the tree.
 */
export class Literal extends Expression {
	private readonly value: number;

	/**
	 * Creates a leaf holding one number.
	 *
	 * @param {number} value the number this leaf holds
	 */
	public constructor(value: number) {
		super();
		this.value = value;
	}

	/**
	 * Computes the value of this leaf.
	 *
	 * @returns {number} the number this leaf holds
	 */
	public evaluate(): number {
		return this.value;
	}

	/**
	 * Renders this leaf as text.
	 *
	 * @returns {string} the number as text, such as `5`
	 */
	public toString(): string {
		return String(this.value);
	}
}

/**
 * A binary operator: a branch holding a left and a right sub-expression. The
 * shared work lives here. Evaluating means evaluating both sides and combining
 * the results, and rendering means writing `(left OP right)`. Each concrete
 * operator supplies only the two steps that vary: how to combine two numbers,
 * and which symbol to print.
 */
export abstract class BinaryOperator extends Expression {
	protected readonly left: Expression;
	protected readonly right: Expression;

	/**
	 * Creates a branch over two sub-expressions.
	 *
	 * @param {Expression} left the left sub-expression
	 * @param {Expression} right the right sub-expression
	 */
	public constructor(left: Expression, right: Expression) {
		super();
		this.left = left;
		this.right = right;
	}

	/**
	 * Evaluates both sides, then combines the two values with this operator.
	 *
	 * @returns {number} the result of combining the two sides' values
	 */
	public evaluate(): number {
		return this.combine(this.left.evaluate(), this.right.evaluate());
	}

	/**
	 * Renders both sides with this operator's symbol between them.
	 *
	 * @returns {string} the text `(left OP right)`
	 */
	public toString(): string {
		return `(${this.left.toString()} ${this.symbol()} ${this.right.toString()})`;
	}

	/**
	 * Combines the values of the two sides. Each operator supplies this.
	 *
	 * @param {number} left the value of the left sub-expression
	 * @param {number} right the value of the right sub-expression
	 * @returns {number} this operator's result for the two values
	 */
	protected abstract combine(left: number, right: number): number;

	/**
	 * Names the operator in rendered text. Each operator supplies this.
	 *
	 * @returns {string} the symbol printed between the two sub-expressions
	 */
	protected abstract symbol(): string;
}

/**
 * Addition, a worked example of extending `BinaryOperator`. It supplies only
 * the two varying steps and inherits `evaluate` and `toString`.
 */
export class Add extends BinaryOperator {
	/**
	 * Adds the two values.
	 *
	 * @param {number} left the value of the left sub-expression
	 * @param {number} right the value of the right sub-expression
	 * @returns {number} the sum `left + right`
	 */
	protected combine(left: number, right: number): number {
		return left + right;
	}

	/**
	 * Names the operator in rendered text.
	 *
	 * @returns {string} always `+`
	 */
	protected symbol(): string {
		return "+";
	}
}

// TASK 1 and TASK 2: add Multiply and Subtract here, as new classes that
// extend BinaryOperator the way Add does. Export each one. Nothing above this
// line changes.

/**
 * Negation, a unary operator with a single sub-expression. `BinaryOperator`
 * does not fit, so it extends `Expression` directly and supplies both methods
 * itself.
 */
export class Negate extends Expression {
	private readonly operand: Expression;

	/**
	 * Creates a negation of one sub-expression.
	 *
	 * @param {Expression} operand the sub-expression being negated
	 */
	public constructor(operand: Expression) {
		super();
		this.operand = operand;
	}

	/**
	 * Computes the negated value of the operand.
	 *
	 * @returns {number} the operand's value with its sign flipped
	 */
	public evaluate(): number {
		throw new Error("not implemented");
	}

	/**
	 * Renders the operand with a leading minus sign.
	 *
	 * @returns {string} the text `-` followed by the operand's text, such as `-5` or `-(2 + 3)`
	 */
	public toString(): string {
		throw new Error("not implemented");
	}
}
