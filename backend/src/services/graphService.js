const neo4jDriver = require("../config/neo4j");

const createTestNode = async () => {
    const session = neo4jDriver.session();

    try {
        const result = await session.run(
            "CREATE (n:Test {message: 'Contexa is connected'}) RETURN n"
        );

        return result.records[0].get("n").properties;
    } finally {
        await session.close();
    }
};

module.exports = { createTestNode };
// backend-> neo4j -> create test node -> return it 