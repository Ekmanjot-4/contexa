const neo4jDriver = require("../config/neo4j");

const getProjectContext = async (projectId) => {
    const session = neo4jDriver.session();

    try {
        const result = await session.run(
            `
            MATCH (p:Project {id: $projectId})
                  -[:HAS_MEETING]->(m:Meeting)
            OPTIONAL MATCH (m)-[r]->(n)

            RETURN m.title AS meeting,
                   type(r) AS relationship,
                   labels(n) AS type,
                   properties(n) AS data
            ORDER BY m.meetingDate
            `,
            { projectId }
        );

        return result.records.map(record => ({
            meeting: record.get("meeting"),
            relationship: record.get("relationship"),
            type: record.get("type"),
            data: record.get("data")
        }));

    } finally {
        await session.close();
    }
};

module.exports = {
    getProjectContext
};