export type Song = {
	title: string;
	artist: string;
	durationSeconds: number;
};

// 替代原来的 ===，如果这两个属性的值一致，就认为两首歌相同
export function sameSong(a: Song, b: Song): boolean {
	return a.title === b.title && a.artist === b.artist;
}

export class Crate<T> {
	private readonly members: T[];
	private readonly same: (a: T, b: T) => boolean;

	public constructor(same: (a: T, b: T) => boolean, members: T[] = []) {
		this.same = same;
		this.members = members.slice();
	}

	public has(candidate: T): boolean {
		return this.members.some((m) => this.same(m, candidate));
	}

	public size(): number {
		return this.members.length;
	}

	public add(member: T): Crate<T> {
		if (this.has(member)) {
			return this;
		}
		const next = this.members.slice();
		next.push(member);
		return new Crate(this.same, next);
	}

	public remove(member: T): Crate<T> {
		const next = this.members.filter((m) => !this.same(m, member));
		return new Crate(this.same, next);
	}

	public equals(other: Crate<T>): boolean {
		if (other.size() !== this.size()) {
			return false;
		}
		for (const m of this.members) {
			if (other.has(m) === false) {
				return false;
			}
		}
		return true;
	}
}
