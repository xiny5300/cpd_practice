export const MAX_HISTORY_ROUNDS = 15;
export const MAX_HISTORY_MESSAGES = MAX_HISTORY_ROUNDS * 2;

export function normalizeConversationHistory(history) {
  if (history === undefined) {
    return [];
  }

  if (!Array.isArray(history)) {
    throw new TypeError("History must be an array of messages.");
  }

  if (history.length % 2 !== 0) {
    throw new TypeError("History must contain complete conversation rounds.");
  }

  const messages = history.map((message, index) => {
    const expectedRole = index % 2 === 0 ? "user" : "assistant";

    if (
      !message ||
      typeof message !== "object" ||
      Array.isArray(message) ||
      message.role !== expectedRole ||
      typeof message.text !== "string" ||
      !message.text.trim()
    ) {
      throw new TypeError(
        `History message ${index + 1} must be a non-empty ${expectedRole} message.`,
      );
    }

    return { role: expectedRole, text: message.text };
  });

  return messages.slice(-MAX_HISTORY_MESSAGES);
}

export function createAgentInput(history, prompt) {
  const previousMessages = history.map(({ role, text }) => {
    if (role === "assistant") {
      return {
        role: "assistant",
        status: "completed",
        content: [{ type: "output_text", text }],
      };
    }

    return { role: "user", content: text };
  });

  return [...previousMessages, { role: "user", content: prompt }];
}
