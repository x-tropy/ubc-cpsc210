Activity Tasks: Decomposing an Irrigation System
As a gardener with several irrigation zones, I want each cycle to water the zones that need it within a shared water budget, so that no zone is over-watered and the budget is never exceeded.

This activity starts from working code. src/irrigation.ts holds IrrigationSystem, a god class that validates zones, validates the budget, decides how many minutes each zone gets, and waters the zones, all in one place. test/irrigation.test.ts holds a passing suite for it. Your goal is to split it into cohesive classes without changing what it does.

In the pre-activity you considered several ways to split this system. As the reading says, there is rarely one right decomposition. We ask you to follow a specific decomposition so every submission can be graded the same way.

Files:

src/irrigation.ts: the god class to decompose.
test/irrigation.test.ts: the baseline tests (plus any additional ones you write).
Domain rules
Zone invariants:

name is not empty,
moisture and threshold are in [0, 100], and
absorptionPerMinute > 0.
Budget invariants:

totalBudgetMinutes >= 0,
maxMinutesPerZone >= 0, and
maxMinutesPerZone <= totalBudgetMinutes.
Cycle rules:

A zone needs water when moisture < threshold.
Zones are considered in input order. A zone that needs water gets the fewest minutes that would bring it to its threshold, ceil((threshold - moisture) / absorptionPerMinute), but no more than maxMinutesPerZone and no more than the budget left.
Watering raises moisture by minutes * absorptionPerMinute, capped at 100.
Error-handling:

The instructions specify to throw when an error state is reached. You can use assert to achieve this (as the starter code does).
How does allocation work?
Details tab below contains a detailed example of how water allocation works, if you'd like a run-through.

An Example of Water Allocation
Workflow
Add one class, or move one responsibility into a class you have added.
Run pnpm test. The baseline tests must keep passing.
Add tests for the new class, then repeat.
TASK 1: Read and run the baseline
Run the tests and read IrrigationSystem. Find where it validates zones, validates the budget, allocates minutes, and changes moisture.

Then add a test the baseline is missing: that two cycles in a row leave each zone at the expected moisture. This test should pass on the code you were given.

Done when: the baseline tests (and your new test) pass, and you can name two responsibilities IrrigationSystem handles.

TASK 2: Extract Zone
Task 2.1
Move the zone invariants, the needs-water check, the minutes calculation, and the watering into Zone. Write members without visibility modifiers (private or public); we will get to those in LA12.

The grader runs your tests against our version, so your class must have exactly this shape:

Fields: name, moisture, threshold, absorptionPerMinute.
constructor(name, moisture, threshold, absorptionPerMinute): throws when any zone invariant fails.
Methods:
needsWater(): boolean.
minutesToReachThreshold(): number is 0 when the zone does not need water, otherwise the rounded-up minutes as specified in the cycle rules in Domain Rules.
applyWater(minutes): { before: number; after: number } waters the zone and returns its moisture before and after. It throws when minutes < 0.
Hints:

Math.ceil gives the rounded-up minutes. A zone at moisture 39, threshold 40, absorption 5 needs one minute, not zero.
Task 2.2
Test Zone on its own: a zone that needs water and one that does not, a minutes calculation that rounds up, the cap at 100, and applyWater(-1) throwing. You can add more tests if you like.

Done when: your tests cover each Zone method.

Task 2.3
Finish the Zone extraction by making IrrigationSystem hold Zone objects instead of ZoneRecords, so it can delegate these tasks to the relevant zone. Do not change the constructor signature: the constructor should still take in ZoneRecords!

Hints (try to figure out what needs to change in `IrrigationSystem` before checking these!)
Done when: no zone arithmetic is left in IrrigationSystem, and the full test suite still passes.

TASK 3: Extract WaterBudgetPolicy
Task 3.1
Make a WaterBudgetPolicy class. Its goal is to contain the cycle allocation logic, separately from running the cycle. Write members without visibility modifiers (private or public); we will get to those in LA12.

The grader runs your tests against our version, so your class must have exactly this shape:

constructor(totalBudgetMinutes, maxMinutesPerZone): throws when any budget invariant fails.
Fields: totalBudgetMinutes, maxMinutesPerZone.
Methods:
allocate(zones: Zone[]): Allocation[] returns one { zoneName, minutes } per zone, in input order, following the cycle rules in Domain Rules. It does not change any zone.
Task 3.2
Test allocate directly with zones you build, checking input order, the per-zone cap, and the budget running out part-way through.

Done when: your tests cover the three cycle rules in Domain Rules.

Task 3.3
Make IrrigationSystem have a WaterBudgetPolicy collaborator, and replace the allocation logic in IrrigiationSystem with a call to allocate.

Hints (try to figure out what needs to change in `IrrigationSystem` before checking these!)
Done when: allocation lives only in WaterBudgetPolicy, and the full test suite still passes unchanged.

Reflection
This task is not graded.

The original IrrigationSystem code is kept below. Compare your new IrrigationSystem with this code. Are the constructor and runCycle easier to read?

Click to see original code
STRETCH: Compose with IrrigationController
This task is not graded.

IrrigationSystem still does two jobs: it builds the system, and it runs the cycle. Move the cycle into a third class with this shape:

IrrigationController has constructor(zones: Zone[], policy: WaterBudgetPolicy), with fields zones and policy.
runCycle(): CycleDecision[] asks the policy for one allocation, applies each zone's minutes with applyWater, and returns one decision per zone.
Then reduce IrrigationSystem.runCycle() to a call to the controller. IrrigationSystem should have an IrrigationController, which has a WaterBudgetPolicy and Zones, and each one should delegate to the next collaborator of reaching inside it.

Is the extra class worth it in a system this size? The pre-activity asked the same question about WaterBudgetPolicy.