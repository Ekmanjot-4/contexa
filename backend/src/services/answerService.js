const Groq = require("groq-sdk");
const { logLLMCall } = require("./llmLogService");
const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const answerProjectQuestion = async (question, context) => {
    const startTime = Date.now();
    try{
    const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-20b",

        messages: [
            {
                role: "system",
                content: `
You are Contexa, a project-context assistant.

Answer the user's question using ONLY the provided project context.

Rules:
- Do not invent information.
- Prefer the latest clearly established information when decisions changed over time.
- If information is conflicting or unclear, explicitly say so.
- Every answer must include the meeting(s) and source evidence supporting the answer.
- Only include sources that actually support the answer.
- If the information is unclear, say so and cite the conflicting evidence.
- Keep the answer concise and practical.
`
            },
            {
                role: "user",
                content: `
PROJECT CONTEXT:
${JSON.stringify(context, null, 2)}

USER QUESTION:
${question}
`
            }
        ],

        response_format: {
            type: "json_schema",
            json_schema: {
                name: "project_answer",
                strict: true,
                schema: {
                    type: "object",
                    properties: {
                        answer: {
                            type: "string"
                        },
                        sources: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    meeting: {
                                        type: "string"
                                    },
                                    evidence: {
                                        type: "string"
                                    }
                                },
                                required: [
                                    "meeting",
                                    "evidence"
                                ],
                                additionalProperties: false
                            }
                        }
                    },
                    required: [
                        "answer",
                        "sources"
                    ],
                    additionalProperties: false
                }
            }
        }
    });
    const latencyMs = Date.now() - startTime;

        await logLLMCall({
            operation: "question_answering",
            model: "openai/gpt-oss-20b",
            latencyMs,
            usage: response.usage,
            success: true
        });


    return JSON.parse(response.choices[0].message.content);
}catch(error){
    const latencyMs = Date.now() - startTime;

        await logLLMCall({
            operation: "question_answering",
            model: "openai/gpt-oss-20b",
            latencyMs,
            success: false,
            errorMessage: error.message
        });

        throw error;
}
};

module.exports = {
    answerProjectQuestion
};