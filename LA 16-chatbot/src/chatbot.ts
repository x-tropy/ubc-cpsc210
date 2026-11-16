export interface LanguageModel {
	complete(prompt: string): string;
}

export class EchoModel implements LanguageModel {
	public complete(prompt: string): string {
		return prompt;
	}
}

export class NextGenModel implements LanguageModel {
	public complete(prompt: string): string {
		return prompt + ", anything else?";
	}
}

export class Chatbot {
	private readonly models: Map<string, LanguageModel>;

	public constructor() {
		this.models = new Map();
		this.register("echo", new EchoModel());
	}

	public register(name: string, model: LanguageModel): void {
		this.models.set(name, model);
	}

	public reply(prompt: string, modelName = "echo"): string {
		const model = this.models.get(modelName);
		if (model === undefined) {
			throw new Error(`no model registered under '${modelName}'`);
		}
		return model.complete(prompt);
	}
}

export class TranslationModel implements LanguageModel {
	private readonly glossary: Record<string, string>;

	public constructor(glossary: Record<string, string>) {
		this.glossary = { ...glossary };
	}

	public complete(prompt: string): string {
		return prompt
			.split(" ")
			.map((w) => (Object.prototype.hasOwnProperty.call(this.glossary, w) ? this.glossary[w] : w))
			.join(" ");
	}
}

export class SummaryModel implements LanguageModel {
	private readonly wordLimit: number;

	public constructor(wordLimit: number) {
		this.wordLimit = wordLimit;
	}

	public complete(prompt: string): string {
		return prompt.split(" ").slice(0, this.wordLimit).join(" ");
	}
}
