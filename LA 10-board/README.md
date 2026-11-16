Activity Tasks: Re-expressing the Board with Classes
This activity starts from working code rather than stubs. src/board.ts is a current implementation of the project board from LA06, written with the closure pattern from Part 1, and test/board.test.ts is a passing test suite for it.

Our user story is as follows:

As a developer maintaining the project board, I want it re-expressed with classes and constructors while keeping every rule it enforces today, so that it fits the object-oriented style of the rest of the codebase without changing how it behaves.

Your goal is to refactor the code to express Task and ProjectBoard as classes, and update the tests to match.

The logic of the functions should not change between the two implementations. The biggest changes are:

instead of closure state (and getters), we will use plain class fields
instead of reporting failures with Result, we will throw errors. (This is because of the constructor: new Task(...) always produces a Task and cannot return a Result.)
Files:

src/board.ts: the closure-based board you will refactor.
test/board.test.ts: the passing baseline tests you update as you go.
Workflow
Change one piece of the closure version at a time: fields, constructor, one method at a time.
Update the tests that piece affects, and run them before moving on.
Keep your final code in src/board.ts and test/board.test.ts. If you draft in another file, remove it before you finish.
TASK 1: Read and run the baseline
Run the tests as they are and read board.ts. Find where each invariant is established, where it is preserved, and where state is changed.

Done when: the baseline tests pass and you can name one method that mutates state and one that only reads it.

TASK 2: Translate Task to a class
Map the closure onto the class the way the reading does: the variables makeTask closes over become fields, makeTask becomes the constructor, and each mutating operation becomes a method that reaches state through this.

The grader runs your tests against our class version, so the class Task must follow this shape:

constructor(title, assignee, estimatedHours) throws when estimatedHours <= 0.
Fields title, assignee, estimatedHours, workedHours (starts at 0), and status (starts at "backlog").
increaseWorkedHours(hours): number adds hours and returns the new total. It throws when hours <= 0, leaving workedHours unchanged.
setStatus(to): Status applies the new status and returns the previous one.
snapshot(): TaskSnapshot returns a plain copy of the task's state.
the getters in the closure version (title(), workedHours()) should be replaced by plain fields (Note: this means we lose the protection of the closure version---we'll get back to this concern in Lecture 12.)
Hints:

You will need to update your test imports when moving from type-based to class-based design.
In the tests, ok(makeTask(...)) becomes new Task(...), a check of .ok being false becomes expect(() => ...).to.throw(), and task.workedHours() becomes task.workedHours. Throw the same error message as was used in the "ok: false, message: ...".
Done when: your tests show that a valid estimate constructs a task, an invalid one throws, increaseWorkedHours mutates the task and returns the total, and setStatus returns the previous status.

TASK 3: Translate ProjectBoard to a class
Translate makeProjectBoard the same way. Again, the grader runs your tests against our class version, so the class ProjectBoard must follow this shape:

the closed-over tasks array becomes the tasks field.
addTask(task): void.
setTaskStatus(title, to): Status moves the task with that title and returns its previous status. It throws when no task has that title.
getTasksForAssignee(dev): Task[] returns the same task objects the board holds, not copies.
snapshotProject(): ProjectSnapshot copies every task's state, so later changes do not alter the snapshot.
diffHoursWorked(snapshot): number returns the hours logged since snapshot was taken.
Hints:

You will need to update your test imports when moving from type-based to class-based design.
When converting from Result to throws, throw the same error message as was used in the "ok: false, message: ...".
Done when: your tests show that adding, filtering, snapshotting, and diffing behave as before, that a move returns the previous status, and that moving an unknown title throws.

STRETCH: A stateful regression test and a cleanup
This task is not graded.

Add one test that performs a sequence of operations and then checks the end state. For example, move a task, log work on it, and check both its status and its hours. Or take a snapshot, change the board, and check both the diff and the unchanged snapshot. Your test should fail if a method updated the wrong state or updated it in the wrong order.

Then, without changing behaviour, do one of:

Extract a repeated conditional into a helper method.
Add a query method, such as remainingHours() on Task, and test it. Our copy does not have it, so keep those tests in a separate file that you delete before you submit.
Write two or three sentences comparing how readable the closure and class versions are.