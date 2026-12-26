const neo4jDriver = require("../config/neo4j");

const createMeetingGraph = async (
    projectId,
    meetingId,
    title,
    extractedData
) => {
    const session = neo4jDriver.session();

    try {
        await session.run(
            `
            MERGE (p:Project {id: $projectId})
            MERGE (m:Meeting {id: $meetingId})
            SET m.title = $title
            MERGE (p)-[:HAS_MEETING]->(m)

            WITH m

            UNWIND $decisions AS decision
            MERGE (d:Decision {
                text: decision.text,
                meetingId: $meetingId
            })
            SET d.status = decision.status,
                d.sourceText = decision.sourceText
            MERGE (m)-[:MADE]->(d)

            WITH m

            UNWIND $actionItems AS action
            MERGE (a:ActionItem {
                task: action.task,
                meetingId: $meetingId
            })
            SET a.owner = action.owner,
                a.deadline = action.deadline,
                a.status = action.status,
                a.sourceText = action.sourceText
            MERGE (m)-[:HAS_TASK]->(a)

            WITH m

            UNWIND $topics AS topic
            MERGE (t:Topic {
                name: topic
            })
            MERGE (m)-[:DISCUSSED]->(t)

            WITH m

            UNWIND $changes AS change
            MERGE (c:Change {
                item: change.item,
                from: change.from,
                to: change.to,
                meetingId: $meetingId
            })
            SET c.reason = change.reason,
                c.sourceText = change.sourceText
            MERGE (m)-[:CHANGED]->(c)

            WITH m

            UNWIND $conflicts AS conflict
            MERGE (c:Conflict {
                topic: conflict.topic,
                meetingId: $meetingId
            })
            SET c.values = conflict.values,
                c.resolved = conflict.resolved,
                c.resolution = conflict.resolution,
                c.sourceText = conflict.sourceText
            MERGE (m)-[:HAS_CONFLICT]->(c)
            `,
            {
                projectId,
                meetingId,
                title,

                decisions: extractedData.decisions || [],
                actionItems: extractedData.actionItems || [],
                topics: extractedData.topics || [],
                changes: extractedData.changes || [],
                conflicts: extractedData.conflicts || []
            }
        );
    } finally {
        await session.close();
    }
};

module.exports = {
    createMeetingGraph
};