Activity Tasks: Extending an Expression Tree
As the author of a calculator, I want expressions built from numbers, addition, subtraction, multiplication, and negation to evaluate and print themselves, so that adding a new operator never means editing the ones that already work.

An expression tree has numbers at its leaves and operators at its branches. 2 + 3 is an Add over two numbers, and -((2 + 3) * 4) is a Negate over a Multiply over an Add. Every node is an Expression and has two methods: evaluate() returns a number and toString() returns text. The work differs from node to node, but the call is the same, so one evaluate() on the root recurses through a mixed tree and each node does its own part. This is polymorphism. Which method runs is decided at run time by the object's actual class.

src/expr.ts gives you the base class Expression, the leaf Literal, the abstract BinaryOperator, one operator, Add, and the shell of Negate. You add two operators as new classes, finish Negate, and then add a new operation that every node supports.

Files:

src/expr.ts: the node classes. This is the file you edit.
test/expr.test.ts: your tests.
The nodes
Node	Kind	evaluate()	toString()
Literal (given)	leaf	its value	5
Add (given)	binary	left + right	(2 + 3)
Multiply (you)	binary	left * right	(3 * 4)
Subtract (you)	binary	left - right	(10 - 3)
Negate (you)	unary	-operand	-5, or -(2 + 3) over a binary node
Read BinaryOperator first. It writes evaluate and toString once. Evaluating means evaluating both sides and combining the results, and rendering means writing (left OP right). It leaves two methods abstract for each operator to supply, combine(left, right) and symbol(). Add supplies those two and inherits the rest. Multiply and Subtract follow the same pattern.

Workflow
Implement one node.
Build a small tree with it, then check both its value and its text.
Write the test that would fail if the node were wrong, then run pnpm test.
Your tests are graded against wrong versions of each node, so step 3 is the one that counts.

TASK 1: Extend BinaryOperator with Multiply
Read Add, then write Multiply the same way, as a new exported class that extends BinaryOperator: supply combine and symbol, and inherit evaluate and toString. Nothing already in the file changes. Test both its value and its text, with operands whose product differs from their sum.

Rule: a Multiply evaluates to left * right and renders as (left * right).

Done when: new Multiply(new Literal(3), new Literal(4)) evaluates to 12 and renders (3 * 4).

TASK 2: Extend BinaryOperator with Subtract
A second new class, the same shape as Multiply, except that subtraction is not commutative. Test with two different operands, so a version with the order flipped fails, and test its text.

Rule: a Subtract evaluates to left - right and renders as (left - right).

Done when: new Subtract(new Literal(10), new Literal(3)) evaluates to 7, not -7, and renders (10 - 3).

TASK 3: Extend Expression with Negate
Negation has one sub-expression, so BinaryOperator does not fit. Negate extends Expression directly. Because that shape is new, its constructor and field are written for you. You write evaluate and toString.

Rule: a Negate evaluates to -operand and renders as - followed by its operand's text. That gives -5 over a number, and -(2 + 3) over an Add, whose text already has its parentheses.

Done when: new Negate(new Literal(5)) evaluates to -5 and renders -5.

TASK 4: Compose them
This task adds nothing to src/expr.ts. The nodes from Tasks 1 to 3 already do the work, so what you write here is one test. Build a tree at least three levels deep that mixes Literal, Add, Multiply, Subtract, and Negate, hold it in a variable of type Expression, and check both evaluate() and toString(). One call on the root reaches every node.

Rule: each node applies its own rule to what its children return. A Negate over a Multiply over an Add renders as -((2 + 3) * 4) and evaluates to -20.

Done when: your mixed tree evaluates and renders correctly through the Expression type alone.

TASK 5: Add an operation to every node
Tasks 1 to 3 each added a node. Now add an operation: height(), how tall a tree is.

Rule: a Literal has height 1, and an operator is 1 more than the taller of its sub-expressions. So (2 + 3) has height 2, and -((2 + 3) * 4) has height 4.

Add public abstract height(): number; to Expression first. The compiler then reports every class that does not implement it yet. Implement it where it fits. Add, Multiply, and Subtract can share one implementation. Count how many existing classes you edited.

Hint: Math.max(a, b) returns the larger of two numbers. Test a tree whose two sides have different heights, with the taller side on the right.

Done when: height() follows the rule for a number, a negation, and an operator whose sides have different heights, and your tests call it through the Expression type.

Reflection (ungraded)
BinaryOperator.evaluate() calls this.left.evaluate() and this.right.evaluate(), but each child could be any node. Which evaluate runs for each child, and when is that decided?
The other way to evaluate a tree is one function that checks what kind of node it has: if (kind === "add") ... else if (kind === "multiply") .... Adding Power there means editing that function. Here, adding Power is a new class and no existing code changes, which is what you did in Tasks 1 and 2. Where did the if go?
Multiply is a BinaryOperator. That is inheritance, because it is a kind of binary operator and shares its code. A BinaryOperator has two Expression children. That is composition, because a node holds other nodes. Why does each relationship fit where it is used?
STRETCH: Adding a node versus adding an operation
This task is not graded.

Add a Power node, base raised to exponent, by extending BinaryOperator. How many existing classes did you change? Compare that with the number you changed for height() in Task 5.

In the design that checks the kind of node in one function, which of those two changes would be cheap, and which would touch more code? The next chapter is about extending a design without editing the code that already works.

Our copy of the activity has no Power, so tests that import it fail against ours. Keep them in a separate file that you delete before you submit.