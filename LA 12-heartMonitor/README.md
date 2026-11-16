Activity Tasks: Encapsulating a Heart-Rate Monitor
As the wearer of a heart-rate monitor, I want it to raise an alarm only when my heart rate has stayed elevated for too long, so that help is called when I need it and never when I do not.

src/heartMonitor.ts holds a working but leaky HeartRateMonitor. It keeps a rolling window of readings and decides in needsAttention() whether to raise an alarm. Its invariant is documented at the top of the file, but nothing enforces it: any code holding a monitor can reach in and break it.

In this exercise, you will use private to encapsulate the class. This ensures the compiler and the class's own methods enforce the invariant instead.

Files:

src/heartMonitor.ts: the monitor whose data you will enxapsulate.
test/heartMonitor.test.ts: your tests.
Rules
Do not modify the public methods' signatures. They should behave as follows when you are done this activity:

new HeartRateMonitor(windowMinutes) throws when windowMinutes <= 0.
record(atMs, bpm) throws when bpm is outside [MIN_BPM, MAX_BPM] or atMs is earlier than the last reading's time (an equal time is allowed). It should drop every reading more than one window older (i.e., atMs - windowMs) than the reading just recorded. A reading exactly one window should remain in the recordings.
currentBpm(), averageBpm(), and maxBpm() describe the readings in the window, or return null when it is empty.
needsAttention() is true when the window holds at least SUSTAINED_COUNT readings and every one of them is at or above HIGH_BPM bpm. A single spike never raises an alarm.
recentReadings() returns a copy of the window, so changing the returned array cannot change the monitor.
MIN_BPM, MAX_BPM, HIGH_BPM, and SUSTAINED_COUNT are defined at the top of src/heartMonitor.ts.

TASK 1: Break the invariant first
Show that the invariant is only a promise. Write client code that makes needsAttention() return true for a wearer who is fine, using only the monitor's public fields (windowMs, readings) and methods (record, currentBpm, averageBpm, maxBpm, needsAttention, recentReadings). We call this code an "exploit" because it is bypassing our security intentions.

Find at least two ways to do this.

Hints
Put this code in a test file of its own, such as test/exploits.test.ts.

Done when: you have two exploits that compile and make the monitor raise a false alarm.

TASK 2: Hide the representation
Make the fields private, and readonly where the value never changes after construction. Re-run your exploits.

Done when: the exploits that reach the fields directly no longer compile.

TASK 2.5: Delete the breaking tests.
Delete your exploits test file (which you may have called test/exploits.test.ts), because it no longer compiles.

Done when: the project compiles and you can press Save & Grade without a grader error.

TASK 3: Establish and preserve the invariant
Make the constructor and record enforce the rules above.

Hints:

Check the arguments before changing anything, so a rejected call leaves the monitor as it was.
To test the window, record readings spread over more than one window and check recentReadings().length, or test the boundary by recording one exactly one window after another.
Done when: no sequence of public calls can leave the monitor holding an out-of-range, out-of-order, or stale reading, and your tests cover each rule.

TASK 4: Stop the escape and fix the decision
Two leaks remain:

recentReadings() returns the internal array, so a caller can still change the monitor through it. What should you do instead? The participation question from lecture may be of use.
needsAttention() fires on a single spike---make it follow the rule abov instead.
Done when: (1) pushing onto the array recentReadings() returns does not change the monitor; (2) a lone spike does not raise an alarm; but (3) three elevated readings raise an alarm.

Reflection (ungraded): one exploit survives
After Task 4, try this:

const readings = monitor.recentReadings();
readings[0].bpm = 250; // edit a reading through the copy

The copy stops a caller from changing which readings the monitor holds, but not from editing one of them, because the copy holds the same reading objects. Why does copying the array not close this hole, and what would? We'll revisit this question in Chapter 13, when we discuss immutability.

STRETCH: Change the Representation Behind the Interface
This task is not graded.

This task has mostly motivated information hiding from a safety perspective. But if you read Chapter 12, we also motivate information hiding as important to allowing us to change implementations down the line.

Without changing any method's signature, change how the monitor stores its data. For example, keep a running total so averageBpm() does not loop. Because the representation is private, your tests should not need to change.