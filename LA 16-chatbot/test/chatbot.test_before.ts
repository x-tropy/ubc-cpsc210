import { describe, expect, test } from "vitest";
import { Chatbot } from "../src/chatbot";

// The one thing the bot can do today.
test("the chatbot echoes the prompt", () => {
	expect(new Chatbot().reply("hello")).to.equal("hello");
});

// Add a test as you complete each task (README). Keep this first test passing
// after the refactor: old callers of reply(prompt) must still work.
//
// After the refactor, Chatbot registers only "echo". Each test that needs
// another model registers it first, with register(name, model), because our
// copy of Chatbot knows no other names.
describe("TASK 1: a second model", () => {
	test.todo('reply(prompt, "nextgen") returns the prompt followed by ", anything else?"');
});

describe("TASK 2: after the refactor", () => {
	test.todo("reply routes to a model registered under the name it is given");
	test.todo("reply throws for a name no model is registered under");
});

describe("TASK 3: TranslationModel", () => {
	test.todo("replaces words in its glossary and passes the others through unchanged");
});

describe("TASK 4: SummaryModel", () => {
	test.todo("keeps exactly wordLimit words of a longer prompt");
});
