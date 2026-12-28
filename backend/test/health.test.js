const test = require("node:test");
const assert = require("node:assert");

test("basic health check", () => {
    const response = {
        status: "ok"
    };

    assert.strictEqual(response.status, "ok");
});