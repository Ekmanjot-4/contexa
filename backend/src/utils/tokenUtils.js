const crypto = require("crypto");

const generateToken = () => {
    const rawToken = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto
        .createHash("sha256")
        .update(rawToken)
        .digest("hex");

    return {
        // rawtoken sent to users email inside reset/verification link
        rawToken,
        // we do not store raw token cus if db leaked then attacker could take stored token and get token value directly
        hashedToken // we store only sha 256 hash in mongo for token
    };
};

module.exports = {
    generateToken
};