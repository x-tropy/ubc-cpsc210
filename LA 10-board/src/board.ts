export type Status = "backlog" | "todo" | "doing" | "done";

export type TaskSnapshot = {
	title: string;
	assignee: string;
	estimatedHours: number;
	workedHours: number;
	status: Status;
};

export type ProjectSnapshot = {
	tasks: TaskSnapshot[];
};

export class Task {
	title: string;
	assignee: string;
	estimatedHours: number;
	workedHours: number = 0; // 默认值
	status: Status = "backlog";

	// 构造函数
	constructor(title: string, assignee: string, estimatedHours: number) {
		if (estimatedHours <= 0) {
			throw new Error("estimatedHours must be > 0");
		}
		this.title = title;
		this.assignee = assignee;
		this.estimatedHours = estimatedHours;
	}

	increaseWorkedHours(hours: number): number {
		if (hours <= 0) {
			throw new Error("hours must be > 0");
		}
		this.workedHours = this.workedHours + hours;
		return this.workedHours;
	}

	setStatus(to: Status): Status {
		const previous = this.status;
		this.status = to;
		return previous;
	}

	snapshot(): TaskSnapshot {
		return {
			title: this.title,
			assignee: this.assignee,
			estimatedHours: this.estimatedHours,
			workedHours: this.workedHours,
			status: this.status,
		};
	}
}

export class ProjectBoard {
	tasks: Task[] = [];

	addTask(task: Task): void {
		this.tasks.push(task);
	}

	setTaskStatus(title: string, to: Status): Status {
		const task = this.tasks.find((t) => t.title === title);
		if (task === undefined) {
			throw new Error(`no task with title '${title}'`);
		}
		return task.setStatus(to);
	}

	getTasksForAssignee(name: string): Task[] {
		return this.tasks.filter((t) => t.assignee === name);
	}

	// 生成所有 task 的副本
	snapshotProject(): ProjectSnapshot {
		return { tasks: this.tasks.map((t) => t.snapshot()) };
	}

	// 计算自快照以来记录的工时差值
	diffHoursWorked(snapshot: ProjectSnapshot): number {
		let before = 0;
		for (const t of snapshot.tasks) {
			before = before + t.workedHours;
		}
		let now = 0;
		for (const t of this.tasks) {
			now = now + t.workedHours;
		}
		return now - before;
	}
}
