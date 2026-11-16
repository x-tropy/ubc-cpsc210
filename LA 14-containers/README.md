Activity Tasks: Depending on Capabilities, Not Classes
As the operator of a waste depot, my machines must be able to refund, recycle, compost, or reuse any container with that capability, so that a new kind of container works with the existing machines without changing them.

A depot's machines need a capability, not a particular class: "can be refunded", "can be refilled". Each capability is a small interface, and each machine depends only on the capability it uses. It then works with any container that provides that capability, including a test double, a small class written for a test that lets you check a machine without real containers.

A capability is a slice of a container, not the whole of it. A glass bottle has a volume, holds something, can be filled and poured, and must be empty before it is refilled. None of that is in any interface, and no machine can reach it. The Refundable the deposit machine sees is one method of that bottle.

src/containers.ts provides the capability interfaces and four containers. You give the fourth its capabilities, implement three machines, and test the machines through doubles.

Files:

src/containers.ts: the capabilities, containers, and machines.
test/containers.test.ts: your tests.
Why write fake containers in test/
A machine's job is to act on the containers it is given, so a good test of a machine controls exactly what the containers are. The containers we've implemented in containers.ts make it hard to write good tests. A GlassBottle reports 10 or 25 cents depending on its size, so a sum of real bottles can only ever check a few totals. None of the containers in containers.ts are plastic at all, so the plastic stream is untestable. (In this small repository, you could write a new plastic container yourself, but what if you do not control all the code you test?)

A test double you write yourself can report any deposit, any stream, or an exact number of uses left (or how it was invoked by the machine). Test doubles belong in test/ rather than src/ because they are not part of the depot: src/ holds what the program needs to run, and a fake bottle shipped there could be constructed by real code by mistake. Keeping each double beside the tests that use it also makes the test self-contained, which is why the grader can run your test/ files against the reference src/.

A double is also much smaller than the container it stands in for. For instance, while GlassBottle has 9 methods, StubRefundable has only one, because the machine under test needs only that one.

The containers
Each container is a thing in its own right first, with state and operations of its own. The capabilities it lists after implements are the parts of it a machine can use.

Container	Its own behaviour (no interface)	Recyclable	Compostable	Refundable	Reusable
GlassBottle(volumeMl, refills = 5) (given)	fill(ml), pour(ml), contents(), isEmpty()	glass	no	10¢, or 25¢ from 1000 ml	refill() fills it, and throws unless it is empty
AluminumCan(volumeMl = 355) (given)	crush(), isCrushed(), spaceMl()	metal	no	5¢	no
FoodScrap(kind, grams) (given)	describe()	no	its weight	no	no
CardboardBox(widthCm, heightCm, depthCm) (given; capabilities are yours)	volumeLitres(), surfaceAreaCm2(), flatten(), isFlattened()	paper	one gram per 10 cm² of surface area	no	no
The given containers' own behaviour is tested too, in test/containers.test.ts and in our tests, even though nothing asks you to change it.

Workflow
Give the cardboard box its capabilities, then implement each machine.
Write a double for the capability that each depends on.
Test each through the double, then run pnpm test.
TASK 1: Give a container its capabilities
CardboardBox is a complete box, with dimensions, a volume, a surface area, and flattening, but no machine can do anything with it yet. Read GlassBottle, AluminumCan, and FoodScrap first: each one lists the capabilities it provides after implements, and each one's capability methods are views onto its own state.

Which capabilities should CardboardBox have? Add these, and implement (and document) the methods for those capabilities.

Hints
Done when: CardboardBox compiles with both capabilities, reports the paper stream, and a 30 by 20 by 10 cm box composts to 220 grams.

TASK 2: Write a machine against a capability
Implement DepositMachine.totalRefund. Its parameter is a list of Refundable, not of any particular container, so the machine works with a glass bottle, an aluminum can, or any refundable container written later.

Rule: totalRefund(containers) returns the sum of every container's depositCents(). An empty list refunds 0.

Done when: the machine follows the rule.

TASK 3: Test the machine through a double
Because totalRefund depends only on Refundable, you can test it without real containers. Write StubRefundable, a class that implements Refundable and returns a deposit you pass to its constructor. Give the machine a few with different deposits and check the total, then check an empty list.

Hint
Done when: your tests drive the machine through StubRefundable alone.

TASK 4: A second machine, a second double
Implement RefillStation.refillAll. Test it with RecordingReusable, the double already in the test file: it counts each refill() and reports the usesRemaining() you give it. Give the station containers with 0, 1, and several uses left, and check which ones were refilled.

Rule: refillAll(containers) calls refill() once on every container whose usesRemaining() is greater than 0, including one with only 1 left, and does not touch the others.

Done when: your test shows, through the recording double, that exactly the containers with uses left were refilled once each.

TASK 5: A machine for a stream no container uses
Implement SortingStation.countByStream. Its parameter is a list of Recyclable, and it returns a Record<Stream, number>, an object with one count per stream.

Rule: countByStream(containers) returns how many containers go to each stream, as { paper, plastic, metal, glass }. Every stream is present, with 0 when no container goes to it.

Hint
None of the given containers recycles into plastic, so real containers cannot test that stream. Write StubRecyclable, a class that implements Recyclable and returns a stream you pass to its constructor, and use it to test a plastic container. It goes in test/containers.test.ts with your other doubles and has the same shape as StubRefundable.

Done when: your tests check the counts for a mix of containers, for an empty list, and for a plastic container through StubRecyclable.

Reflection (ungraded)
The same GlassBottle can go to the DepositMachine, which sees a Refundable, and to the RefillStation, which sees a Reusable. The bottle has nine methods. Which of them can each machine call, and how did that let you test each machine with a double of one or two methods?
In LA13, Crate<T> had to be given a same function because it could not require its members to compare themselves. An interface is the other approach: constrain T extends SameAs, so every member brings its own equality. Which would you choose here, and why?
STRETCH: Interface segregation
This task is not graded.

Some containers must carry a hazard warning. Compare two designs: adding a hazardWarning() method to an existing capability such as Recyclable, or defining a separate Hazardous interface that only the containers that need it implement. Implement both, and note what each one costs the containers that are not hazardous.