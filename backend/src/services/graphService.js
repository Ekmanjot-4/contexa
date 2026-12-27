const neo4jDriver = require("../config/neo4j");

const createMeetingGraph = async (
    projectId,
    meetingId,
    title,
    extractedData
) => {
    const session = neo4jDriver.session();

    try {
        // 1. Create Project + Meeting
        await session.run(
            `
            MERGE (p:Project {id: $projectId})
            MERGE (m:Meeting {id: $meetingId})
            SET m.title = $title
            MERGE (p)-[:HAS_MEETING]->(m)
            `,
            {
                projectId,
                meetingId,
                title
            }
        );

        // 2. Decisions
        await session.run(
            `
            MATCH (m:Meeting {id: $meetingId})
            UNWIND $decisions AS decision
            MERGE (d:Decision {
                text: decision.text,
                meetingId: $meetingId
            })
            SET d.status = decision.status,
                d.sourceText = decision.sourceText
            MERGE (m)-[:MADE]->(d)
            `,
            {
                meetingId,
                decisions: extractedData.decisions || []
            }
        );

        // 3. Action Items
        await session.run(
            `
            MATCH (m:Meeting {id: $meetingId})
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
            `,
            {
                meetingId,
                actionItems: extractedData.actionItems || []
            }
        );

        // 4. Topics
        await session.run(
            `
            MATCH (m:Meeting {id: $meetingId})
            UNWIND $topics AS topic
            MERGE (t:Topic {
                name: topic
            })
            MERGE (m)-[:DISCUSSED]->(t)
            `,
            {
                meetingId,
                topics: extractedData.topics || []
            }
        );

        // 5. Changes
        await session.run(
            `
            MATCH (m:Meeting {id: $meetingId})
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
            `,
            {
                meetingId,
                changes: extractedData.changes || []
            }
        );

        // 6. Conflicts
        await session.run(
            `
            MATCH (m:Meeting {id: $meetingId})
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
                meetingId,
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