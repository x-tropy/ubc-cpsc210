// A chatbot backed by a language model. The model here is a deterministic
// stand-in with no real inference, so this is about the design, not machine
// learning. Right now one model is hardcoded. The activity grows it.

/**
 * A chatbot backed by a single, hardcoded language model.
 *
 * Today it can only echo. You will grow it: first by adding a second model the
 * quick way, then by refactoring so that new models can be added without
 * reopening this class.
 */
export class Chatbot {
	/**
	 * Replies to a prompt using the built-in echo model.
	 *
	 * @param {string} prompt the text to reply to
	 * @returns {string} the model's reply
	 */
	public reply(prompt: string): string {
		// The echo model: replies with the prompt unchanged.
		return prompt;
	}
}
