const Groq = require("groq-sdk");
const { logLLMCall } = require("./llmLogService");
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const extractMeetingData = async (transcript) => {
    const startTime=Date.now();
    try{
    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",

        messages: [
            {
                role: "system",
                content: `
You are Contexa, a meeting-context extraction system.

Extract information ONLY from the provided meeting transcript.

Do not invent information.
If information is missing, use null or an empty array.

Always return every field defined in the schema.
Never omit a field.
If there are no decisions, changes, action items, or conflicts, return an empty array for that field.

A change means information explicitly changed from one value to another.
A conflict means two pieces of information disagree and the disagreement is not clearly resolved.

Always include the exact source text supporting each extracted decision,
change, action item, or conflict.

Low-confidence handling:
Set needsReview to true when the extracted information is uncertain,
ambiguous, tentative, speculative, or unresolved.
Set needsReview to false when the information is clearly supported by the transcript.

For decisions, set needsReview to true when status is "unclear".
For action items, set needsReview to true when status is "unclear".
For conflicts, set needsReview to true when the conflict is unresolved.
For changes, set needsReview to true when the transcript does not clearly establish
that the change actually happened.
`
            },
            {
                role: "user",
                content: transcript
            }
        ],

        response_format: {
            type: "json_schema",
            json_schema: {
                name: "meeting_extraction",
                strict: true,
                schema: {
                    type: "object",

                    properties: {
                        meetingDate: {
                            // in [] we have the types of values that are allowed to be there, either string or null
                            type: ["string", "null"]
                        },

                        topics: {
                            type: "array",
                            items: {
                                type: "string"
                            }
                        },

                        decisions: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    text: { type: "string" },
                                    status: {
                                        type: "string",
                                        enum: ["active", "superseded", "unclear"]
                                    },
                                    needsReview: { type: "boolean" },
                                    sourceText: { type: "string" }
                                },
                                required: [
                                    "text",
                                    "status",
                                    "needsReview",
                                    "sourceText"
                                ],
                                additionalProperties: false
                            }
                        },

                        changes: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    item: { type: "string" },
                                    from: { type: "string" },
                                    to: { type: "string" },
                                    reason: {
                                        type: ["string", "null"]
                                    },
                                    needsReview: { type: "boolean" },
                                    sourceText: { type: "string" }
                                },
                                required: [
                                    "item",
                                    "from",
                                    "to",
                                    "reason",
                                    "needsReview",
                                    "sourceText"
                                ],
                                additionalProperties: false
                            }
                        },

                        actionItems: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    task: { type: "string" },
                                    owner: {
                                        type: ["string", "null"]
                                    },
                                    deadline: {
                                        type: ["string", "null"]
                                    },
                                    status: {
                                        type: "string",
                                        enum: ["open", "completed", "unclear"]
                                    },
                                    needsReview: { type: "boolean" },
                                    sourceText: { type: "string" }
                                },
                                required: [
                                    "task",
                                    "owner",
                                    "deadline",
                                    "status",
                                    "needsReview",
                                    "sourceText"
                                ],
                                additionalProperties: false
                            }
                        },

                        conflicts: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    topic: { type: "string" },
                                    values: {
                                        type: "array",
                                        items: {
                                            type: "string"
                                        }
                                    },
                                    resolved: { type: "boolean" },
                                    resolution: {
                                        type: ["string", "null"]
                                    },
                                    needsReview: { type: "boolean" },
                                    sourceText: { type: "string" }
                                },
                                required: [
                                    "topic",
                                    "values",
                                    "resolved",
                                    "resolution",
                                    "needsReview",
                                    "sourceText"
                                ],
                                additionalProperties: false
                            }
                        }
                    },

                    required: [
                        "meetingDate",
                        "topics",
                        "decisions",
                        "changes",
                        "actionItems",
                        "conflicts"
                    ],

                    additionalProperties: false
                }
            }
        }
    });
    const latencyMs = Date.now() - startTime;
    await logLLMCall({
            operation: "extraction",
            model: "openai/gpt-oss-20b",
            latencyMs,
            usage: response.usage,
            success: true
        });
    return JSON.parse(response.choices[0].message.content);
}
catch(error){
    const latencyMs = Date.now() - startTime;

        await logLLMCall({
            operation: "extraction",
            model: "openai/gpt-oss-20b",
            latencyMs,
            success: false,
            errorMessage: error.message
        });

        throw error;

}
};

module.exports = {
    extractMeetingData
};
