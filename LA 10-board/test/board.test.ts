import { describe, expect, test } from "vitest";
import { ProjectBoard, Task } from "../src/board";

describe("Task", () => {
	test("constructor rejects non-positive estimatedHours", () => {
		expect(() => new Task("a", "b", 0)).to.throw();
		expect(() => new Task("a", "b", -1)).to.throw();
	});

	test("increaseWorkedHours adds and returns the total", () => {
		const task = new Task("a", "b", 5);
		expect(task.increaseWorkedHours(2)).to.equal(2);
		expect(task.increaseWorkedHours(3)).to.equal(5);
	});

	test("increaseWorkedHours rejects non-positive hours and leaves workedHours unchanged", () => {
		const task = new Task("a", "b", 5);
		expect(() => task.increaseWorkedHours(0)).to.throw();
		expect(task.workedHours).to.equal(0);
	});

	test("setStatus returns the previous status", () => {
		const task = new Task("a", "b", 5);
		expect(task.setStatus("doing")).to.equal("backlog");
		expect(task.setStatus("done")).to.equal("doing");
		expect(task.status).to.equal("done");
	});
});

describe("ProjectBoard", () => {
	test("setTaskStatus changes the named task", () => {
		const board = new ProjectBoard();
		const task = new Task("write", "amy", 3);
		board.addTask(task);
		expect(board.setTaskStatus("write", "doing")).to.equal("backlog");
		expect(task.status).to.equal("doing");
	});

	test("setTaskStatus throws for an unknown title", () => {
		const board = new ProjectBoard();
		expect(() => board.setTaskStatus("ghost", "done")).to.throw();
	});

	test("getTasksForAssignee returns only that person's tasks", () => {
		const board = new ProjectBoard();
		const a = new Task("one", "amy", 1);
		const b = new Task("two", "bob", 1);
		const c = new Task("three", "amy", 1);
		board.addTask(a);
		board.addTask(b);
		board.addTask(c);
		const result = board.getTasksForAssignee("amy");
		expect(result.length).to.equal(2);
		expect(result[0]).to.equal(a);
		expect(result[1]).to.equal(c);
	});
});

describe("snapshots", () => {
	test("snapshot copies the task's state", () => {
		const task = new Task("a", "amy", 3);
		const snap = task.snapshot();
		task.increaseWorkedHours(2);
		expect(snap).to.deep.equal({ title: "a", assignee: "amy", estimatedHours: 3, workedHours: 0, status: "backlog" });
	});

	test("diffHoursWorked reports hours since the snapshot, and the snapshot keeps the old hours", () => {
		const board = new ProjectBoard();
		const alpha = new Task("Alpha", "Casey", 2);
		const beta = new Task("Beta", "Casey", 4);
		board.addTask(alpha);
		board.addTask(beta);
		alpha.increaseWorkedHours(1);
		const morning = board.snapshotProject();
		alpha.increaseWorkedHours(3);
		beta.increaseWorkedHours(2);
		expect(board.diffHoursWorked(morning)).to.equal(5);
		expect([morning.tasks[0].workedHours, morning.tasks[1].workedHours]).to.deep.equal([1, 0]);
	});
});
