/** A song, as modelled since Part 1. */
export type Song = { title: string; artist: string; durationSeconds: number };

/**
 * Value equality for songs. Two songs are the same when they denote the same
 * song: the same title and artist. `durationSeconds` is metadata about a
 * particular recording, not part of which song it is.
 *
 * @param {Song} a one song
 * @param {Song} b another song
 * @returns {boolean} true when the two denote the same song
 */
export function sameSong(a: Song, b: Song): boolean {
	return a === b;
}

/**
 * A collection that holds each member at most once.
 *
 * Abstract value: the set of members it contains. Neither the order of the
 * members nor how they are stored is part of the abstract value.
 *
 * Class invariant: no two members are the same, judged by the supplied `same`.
 *
 * The collection is given a `same` at construction because a generic class
 * cannot know how to compare its members. This draft ignores it in places.
 */
export class Crate<T> {
	private members: T[];
	private readonly same: (a: T, b: T) => boolean;

	/**
	 * @param {(a: T, b: T) => boolean} same reports whether two members are the same member
	 * @param {T[]} members initial members, no two of which are the same
	 */
	public constructor(same: (a: T, b: T) => boolean, members: T[] = []) {
		this.same = same;
		this.members = members.slice();
	}

	/**
	 * @param {T} candidate the member to look for
	 * @returns {boolean} true when a member the same as `candidate` (per `same`) is present
	 */
	public has(candidate: T): boolean {
		return this.members.includes(candidate);
	}

	/** @returns {number} the number of members held */
	public size(): number {
		return this.members.length;
	}

	/**
	 * Adding a member already present (per `same`) returns an equal crate.
	 * The crate this is called on is unchanged.
	 *
	 * @param {T} member the member to add
	 * @returns {Crate<T>} a new crate with `member` added
	 */
	public add(member: T): Crate<T> {
		if (this.has(member)) {
			return this;
		}
		this.members.push(member);
		return this;
	}

	/**
	 * The crate this is called on is unchanged.
	 *
	 * @param {T} member the member to remove
	 * @returns {Crate<T>} a new crate with every member the same as `member` removed
	 */
	public remove(member: T): Crate<T> {
		this.members = this.members.filter((m) => m !== member);
		return this;
	}

	/**
	 * @param {Crate<T>} other the crate to compare with
	 * @returns {boolean} true when the two crates hold the same members, in any order
	 */
	public equals(other: Crate<T>): boolean {
		if (this.members.length !== other.members.length) {
			return false;
		}
		for (let i = 0; i < this.members.length; i++) {
			if (this.members[i] !== other.members[i]) {
				return false;
			}
		}
		return true;
	}

	/** @returns {T[]} the members as a fresh array */
	public toArray(): T[] {
		return this.members.slice();
	}
}
