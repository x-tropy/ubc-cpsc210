import { describe, expect, test } from "vitest";
import { Chatbot, LanguageModel, NextGenModel, SummaryModel, TranslationModel } from "../src/chatbot";

describe("Chatbot", () => {
	test("reply echoes by default", () => {
		expect(new Chatbot().reply("hi")).to.equal("hi");
	});

	test("reply uses a registered nextgen model", () => {
		const bot = new Chatbot();
		bot.register("nextgen", new NextGenModel());
		expect(bot.reply("hi", "nextgen")).to.equal("hi, anything else?");
		expect(bot.reply("hi")).to.equal("hi");
	});

	test("reply throws for an unknown model", () => {
		const bot = new Chatbot();
		expect(() => bot.reply("hi", "ghost")).to.throw();
		expect(() => bot.reply("hi", "nextgen")).to.throw();
	});

	test("any object with complete can be registered", () => {
		const bot = new Chatbot();
		const shout: LanguageModel = { complete: (p: string): string => p.toUpperCase() };
		bot.register("shout", shout);
		expect(bot.reply("hi", "shout")).to.equal("HI");
	});
});

describe("TranslationModel", () => {
	test("replaces glossary words and keeps the others", () => {
		const bot = new Chatbot();
		bot.register("translate", new TranslationModel({ hello: "bonjour", world: "monde" }));
		expect(bot.reply("hello there world", "translate")).to.equal("bonjour there monde");
	});

	test("does not see later changes to the glossary it was given", () => {
		const glossary: Record<string, string> = { hello: "bonjour" };
		const model = new TranslationModel(glossary);
		glossary.hello = "hola";
		expect(model.complete("hello")).to.equal("bonjour");
	});
});

describe("SummaryModel", () => {
	test("keeps exactly wordLimit words of a longer prompt", () => {
		const bot = new Chatbot();
		bot.register("summary", new SummaryModel(2));
		expect(bot.reply("a b c d", "summary")).to.equal("a b");
	});

	test("returns a short prompt whole", () => {
		expect(new SummaryModel(5).complete("a b c")).to.equal("a b c");
		expect(new SummaryModel(2).complete("a b")).to.equal("a b");
	});
});
