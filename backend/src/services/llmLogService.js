const LLMLog = require("../models/LLMLog");

const logLLMCall = async ({
    operation,
    model,
    latencyMs,
    usage,
    success,
    errorMessage = null
}) => {
    try {
        const inputTokens = usage?.prompt_tokens || 0;
        const outputTokens = usage?.completion_tokens || 0;

        const estimatedCost =
            (inputTokens / 1_000_000) * 0.17 +
            (outputTokens / 1_000_000) * 0.36;

        await LLMLog.create({
            operation,
            model,
            latencyMs,
            inputTokens,
            outputTokens,
            totalTokens: usage?.total_tokens || 0,
            estimatedCost,
            success,
            errorMessage
        });
    } catch (error) {
        console.error("Failed to save LLM log:", error.message);
    }
};

module.exports = {
    logLLMCall
};