const Groq = require("groq-sdk");

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

const answerProjectQuestion = async (question, context) => {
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
- Mention the relevant meeting when useful.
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
        ]
    });

    return response.choices[0].message.content;
};

module.exports = {
    answerProjectQuestion
};