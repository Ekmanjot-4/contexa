const maskPII = (text) => {
    return text
        .replace(
            /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
            "[EMAIL]"
        )
        .replace(
            /\b\d{10}\b/g,
            "[PHONE]"
        );
};

module.exports = maskPII;
