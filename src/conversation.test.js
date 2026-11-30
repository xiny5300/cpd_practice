import assert from "node:assert/strict";
import test from "node:test";

import {
  createAgentInput,
  MAX_HISTORY_MESSAGES,
  normalizeConversationHistory,
} from "./conversation.js";

test("builds ordered Agent input with the previous user and Ella messages", () => {
  const history = normalizeConversationHistory([
    { role: "user", text: "My dog's name is Cookie." },
    { role: "assistant", text: "I'll remember Cookie." },
  ]);

  assert.deepEqual(createAgentInput(history, "What is my dog's name?"), [
    { role: "user", content: "My dog's name is Cookie." },
    {
      role: "assistant",
      status: "completed",
      content: [{ type: "output_text", text: "I'll remember Cookie." }],
    },
    { role: "user", content: "What is my dog's name?" },
  ]);
});

test("keeps only the latest 15 complete rounds", () => {
  const history = Array.from({ length: 16 }, (_, index) => [
    { role: "user", text: `Question ${index + 1}` },
    { role: "assistant", text: `Answer ${index + 1}` },
  ]).flat();

  const normalizedHistory = normalizeConversationHistory(history);
  const agentInput = createAgentInput(normalizedHistory, "Next question");

  assert.equal(normalizedHistory.length, MAX_HISTORY_MESSAGES);
  assert.equal(normalizedHistory[0].text, "Question 2");
  assert.equal(agentInput.at(-1).content, "Next question");
});

test("rejects incomplete or incorrectly ordered history", () => {
  assert.throws(
    () => normalizeConversationHistory([{ role: "user", text: "Hello" }]),
    /complete conversation rounds/,
  );
  assert.throws(
    () =>
      normalizeConversationHistory([
        { role: "assistant", text: "Hello" },
        { role: "user", text: "Hi" },
      ]),
    /non-empty user message/,
  );
});

test("accepts requests from clients that do not send history", () => {
  assert.deepEqual(normalizeConversationHistory(undefined), []);
  assert.deepEqual(createAgentInput([], "Hello"), [
    { role: "user", content: "Hello" },
  ]);
});
