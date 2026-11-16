Activity Tasks: Growing a Chatbot Without Breaking It
As the maintainer of a chatbot, I want to add new language models as they arrive, so that each one can be added without touching, or risking, the models that already work.

You maintain a Chatbot. Today it is backed by one hardcoded model that replies with your exact prompt. The models in this activity are simple deterministic stand-ins: the activity is about the design, not about machine learning.

New models keep arriving, and each one is a chance to break what already works. You first add a model the quick way, by editing reply, and see what that costs. Then you refactor so that every later model is a new class, added without reopening reply.

Files:

src/chatbot.ts: the chatbot and its models. This is the file you edit.
test/chatbot.test.ts: your tests.
Workflow
Implement one piece: a branch, then a class.
Write the test that would fail if that piece were wrong.
After the refactor, check that every earlier test still passes, then run pnpm test after each later change.
Your tests are graded against wrong versions of each piece, so step 2 is the one that counts.

TASK 1: Add a second model the quick way
A NextGenModel has shipped: it returns the prompt followed by ", anything else?". Add it to Chatbot without any new abstraction. Old callers must keep working, so reply(prompt) must still echo: give reply a second parameter that names the model, defaulting to "echo", and branch on it.

public reply(prompt: string, modelName = "echo"): string {
	if (modelName === "nextgen") {
		return /* ... */;
	}
	return prompt; // echo, the default
}

Adding it meant reopening a method that already worked and was tested, rereading the echo path, and re-running its test to check you did not break it.

Done when: reply("hi") returns "hi", and reply("hi", "nextgen") returns "hi, anything else?".

TASK 2: A model that does not fit, so refactor
The next model is a TranslationModel. It rewrites each word using a glossary it is given when it is constructed, and leaves unknown words alone. You could add another branch, but only by storing the glossary on Chatbot. That gives Chatbot a second job, holding one model's configuration, and puts that model's state in a class that should not hold it. The glossary belongs with the model that uses it, so this is the time to refactor.

Introduce an abstraction and make Chatbot depend on it instead of on a branch. Build exactly this shape, because the grader uses these names and signatures:

export interface LanguageModel {
	complete(prompt: string): string;
}

export class EchoModel implements LanguageModel { /* returns the prompt */ }
export class NextGenModel implements LanguageModel { /* appends ", anything else?" */ }

export class Chatbot {
	private readonly models: Map<string, LanguageModel>;

	public constructor() {
		this.models = new Map();
		this.register("echo", new EchoModel()); // so reply(prompt) still echoes
	}

	public register(name: string, model: LanguageModel): void { /* ... */ }
	public reply(prompt: string, modelName = "echo"): string { /* look up and delegate, or throw if unknown */ }
}

Move each branch body from Task 1 into a model class, and replace the if in reply with a lookup in models.

The constructor registers "echo" and nothing else. Our copy of Chatbot does the same, so a test that needs any other model registers it first, in the test:

const bot = new Chatbot();
bot.register("nextgen", new NextGenModel());
expect(bot.reply("hi", "nextgen")).to.equal("hi, anything else?");

If your constructor registered NextGenModel as well, your own code would pass, but a test that relies on it would fail against our copy, where "nextgen" is unknown. The reply(prompt, modelName) signature does not change, so your Task 1 test keeps passing once it registers NextGenModel.

Rule: register(name, model) stores the model under that name. reply(prompt, modelName) passes the prompt to the model registered under modelName and returns its completion. It throws an Error when no model is registered under that name.

Done when: reply has no branch on the model name, reply("hi", "nextgen") works after register("nextgen", new NextGenModel()), and reply("hi", "ghost") throws because no model is registered under "ghost".

TASK 3: Add TranslationModel
Add TranslationModel as a new class that implements LanguageModel, and register it as "translate" in the test that uses it. You do not change Chatbot, reply, EchoModel, NextGenModel, or any of their tests.

Rule: the constructor takes a glossary, a Record<string, string> that maps each word to its replacement. complete(prompt) replaces each word that is in the glossary and leaves every other word as it is. Words are separated by single spaces.

new TranslationModel({ hello: "bonjour", world: "monde" }).complete("hello there world"); // "bonjour there monde"

Done when: a chatbot with a registered "translate" model replaces the words in its glossary and passes the others through unchanged.

TASK 4: Add another model
Add SummaryModel, constructed with a wordLimit, and register it as "summary" in the test that uses it. Count how many existing lines you changed to add it.

Rule: complete(prompt) keeps only the first wordLimit words of the prompt, so new SummaryModel(2).complete("a b c d") is "a b". A prompt with wordLimit words or fewer comes back whole.

Done when: a registered "summary" model keeps exactly wordLimit words of a longer prompt.

Reflection (ungraded)
Task 1 met a new requirement by editing reply. Tasks 3 and 4 met new requirements by adding a class. Which approach risked breaking the models that already worked?
The chatbot is now easy to extend with new models. Would streaming a reply word by word, or sending one prompt to several models and merging the answers, be as easy? What would you have to edit?
The interface, the map, and the extra classes are indirection that Task 1 did not have. When would it not be worth adding? Building extension points for changes that never come is called speculative generality.
STRETCH: Who creates the models?
This task is not graded.

reply names no concrete model, but some code still has to construct NextGenModel, TranslationModel, and SummaryModel and register them. Right now that code is spread across your tests. Write one function, defaultChatbot(): Chatbot, that builds a Chatbot with every model registered, and use it in your tests. The next part of the course starts from this idea: keep the code that names concrete classes in one place.

Our copy of the activity does not have defaultChatbot, so tests that import it will fail against ours. Keep them in a separate file that you delete before you submit.