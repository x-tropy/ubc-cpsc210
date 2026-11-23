Activity Tasks: A Crate That Holds Each Song Once
As a DJ organizing my music, I want a crate that holds each song at most once, no matter how many times or in which copy I add it, so that my collection never has duplicates and two crates with the same songs compare as equal.

src/crate.ts holds Crate<T>, a generic collection that should hold each member at most once, used here for Songs. Its documentation gives its abstract value (a set of members) and its invariant (no duplicates), but the code follows neither: it compares members with ===, its equals compares the stored arrays position by position, and add and remove change the crate in place. You make the code do what the documentation says.

A Crate is given a same function when it is constructed, because a generic class does not know how to compare members of a type it has never seen.

Files:

src/crate.ts: the crate and sameSong. Do not change any of the function signatures.
test/crate.test.ts: your tests.
TASK 1: Decide what makes two songs the same
Implement sameSong by the following rule (If you were writing your own software system, you may disagree that durationSeconds is not part of the equality, but use the rule above for this exercise.):

sameSong(a, b) is true when the two songs have the same title and artist. durationSeconds describes one recording, so it is not part of which song it is.
Finish the todo tests for sameSong.

Done when: sameSong follows the rule, and you have tested that it does so.

TASK 1.5: Show the crate is broken
Complete the first Task 2 test, named "adding the same song twice, as two objects, leaves one member".

Make the test build two separate Song objects for the same song and add both to a crate. The crate as it is currently implemented will hold two songs, because has compares with === instead of sameSong.

Hints:

when constructing a Crate<Song>, what function can you use as the argument same?
Task 4 will be easier if you use the return value of add as the crate to add the next song to.
Done when: the test fails, showing two elements in the crate instead of 1.

TASK 2: Use the supplied equality
Change has and remove to compare with this.same. add uses has, so it should work correctly once has is fixed.

You do not yet need to implement the other part of the remove specification ("The crate this is called on is unchanged.")---that's for Task 4.

Finish the Task 2 tests:

check that has can find a song that's expected to be in the crate.
check that remove removes a song with the given name/title.
Hints:

Task 4 will be easier if you use the return value of remove as the crate to check the size of
Done when: your Task 1.5 test, and the two new tests for has and remove, pass.

TASK 3: Equality of the abstract value
Rewrite equals so it compares the sets the crates represent, not the arrays they happen to store. The current version gets {A, B} and {B, A} wrong, and it reaches into another crate's stored array. Use only size() and has(), which every crate provides, and do not use toArray().

Finish the Task 3 tests:

"two crates with the same songs in a different order are equal"
"a crate is not equal to one holding its songs plus another"
Hint:

two sets are equal when each have exactly the same elements. There are a few different ways to check this; Chapter 13 may be of use.
Done when: two crates with the same songs in any order are equal, and a crate is not equal to one holding those songs plus another.

TASK 4: Immutability
The chapter closes with immutability. You're familiar with immutability; all of the operations on objects we did from Chapter 2 through 5 viewed objects as immutable.

Make add and remove build and return a new crate instead of changing members. An immutable crate establishes its invariant in the constructor and never changes afterwards. Code that holds one can share it, or use it as a lookup key, and no other code can change it.

Finish the Task 4 tests:

"add returns a new crate, leaving the original unchanged"
"remove returns a new crate, leaving the original unchanged"
Hints:

You may have to refactor your Part 1-3 tests to use the return values of crate.add(song).
Done when: crate.add(song) and crate.remove(song) each return a new crate, and crate is unchanged.

Reflection (ungraded)
In LA12, an exploit survived the defensive copy: recentReadings()[0].bpm = 250. Song is never changed here, and an immutable Crate cannot be changed either. Would a method that returns a Song or a Crate need a defensive copy? Why or why not?
Making Crate generic means it can hold songs, numbers, or seats. What does a caller of Crate<T> have to understand and supply that a caller of a song-only crate would not?
STRETCH: Require the equality instead of passing it
This task is not graded.

Passing same in works, but a caller can pass one that disagrees with a member's own idea of equality. The reading's other approach is to restrict T to types that have their own equals, so the crate calls member.equals(candidate). That needs a way to name "any type with these operations" as a type, which Chapter 14 introduces. Sketch Crate<T> written that way, and say what it requires of T.
