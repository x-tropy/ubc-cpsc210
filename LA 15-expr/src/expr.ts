export abstract class Expression {
	public abstract evaluate(): number;
	public abstract toString(): string;
	public abstract height(): number;
}

export class Literal extends Expression {
	private readonly value: number;

	public constructor(value: number) {
		super();
		this.value = value;
	}

	public evaluate(): number {
		return this.value;
	}

	public toString(): string {
		return String(this.value);
	}

	public height(): number {
		return 1;
	}
}

export abstract class BinaryOperator extends Expression {
	protected readonly left: Expression;
	protected readonly right: Expression;

	public constructor(left: Expression, right: Expression) {
		super();
		this.left = left;
		this.right = right;
	}

	public evaluate(): number {
		return this.combine(this.left.evaluate(), this.right.evaluate());
	}

	public toString(): string {
		return `(${this.left.toString()} ${this.symbol()} ${this.right.toString()})`;
	}

	public height(): number {
		return 1 + Math.max(this.left.height(), this.right.height());
	}

	protected abstract combine(left: number, right: number): number;

	protected abstract symbol(): string;
}

export class Add extends BinaryOperator {
	protected combine(left: number, right: number): number {
		return left + right;
	}

	protected symbol(): string {
		return "+";
	}
}

export class Multiply extends BinaryOperator {
	protected combine(left: number, right: number): number {
		return left * right;
	}

	protected symbol(): string {
		return "*";
	}
}

export class Subtract extends BinaryOperator {
	protected combine(left: number, right: number): number {
		return left - right;
	}

	protected symbol(): string {
		return "-";
	}
}

export class Negate extends Expression {
	private readonly operand: Expression;

	public constructor(operand: Expression) {
		super();
		this.operand = operand;
	}

	public evaluate(): number {
		return -this.operand.evaluate();
	}

	public toString(): string {
		return "-" + this.operand.toString();
	}

	public height(): number {
		return 1 + this.operand.height();
	}
}
