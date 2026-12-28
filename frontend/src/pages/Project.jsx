import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function Project() {
    const navigate = useNavigate();
    const { projectId } = useParams();

    const [meetings, setMeetings] = useState([]);
    const [context, setContext] = useState([]);
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [meetingsResponse, contextResponse] =
                    await Promise.all([
                        api.get(`/projects/${projectId}/meetings`),
                        api.get(`/projects/${projectId}/context`)
                    ]);

                setMeetings(meetingsResponse.data.meetings);
                setContext(contextResponse.data.context);
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();
    }, [projectId]);

    const handleAsk = async (e) => {
        e.preventDefault();

        if (!question.trim()) return;

        setLoading(true);
        setAnswer(null);

        try {
            const response = await api.post(
                `/projects/${projectId}/ask`,
                { question }
            );

            setAnswer(response.data.answer);
        } catch (error) {
            setAnswer({
                answer:
                    error.response?.data?.message ||
                    "Failed to get an answer.",
                sources: []
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="project-page">

            <header className="project-header">
                <button
                    className="back-button"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Projects
                </button>

                <div>
                    <span className="eyebrow">PROJECT MEMORY</span>
                    <h1>Contexa Workspace</h1>
                    <p>All your project context in one place.</p>
                </div>
            </header>

            <main className="project-main">

                <section className="memory-overview">
                    <div>
                        <span className="section-label">
                            MEMORY
                        </span>

                        <h2>Project Memory</h2>

                        <p>
                            Contexa connects meetings, decisions,
                            changes and action items so you can
                            retrieve what actually happened.
                        </p>
                    </div>

                    <div className="memory-stats">
                        <div>
                            <strong>{meetings.length}</strong>
                            <span>Meetings</span>
                        </div>

                        <div>
                            <strong>{context.length}</strong>
                            <span>Context items</span>
                        </div>
                    </div>
                </section>

                <section>
                    <div className="section-heading-row">
                        <div>
                            <span className="section-label">
                                TIMELINE
                            </span>
                            <h2>Meetings</h2>
                        </div>

                        <button
                            onClick={() =>
                                navigate(
                                    `/projects/${projectId}/meetings/new`
                                )
                            }
                        >
                            + Add meeting
                        </button>
                    </div>

                    {meetings.length === 0 ? (
                        <div className="empty-state">
                            <h3>No meetings yet</h3>
                            <p>
                                Add your first meeting to start building
                                project memory.
                            </p>
                        </div>
                    ) : (
                        <div className="meeting-list">
                            {meetings.map((meeting, index) => (
                                <div
                                    className="meeting-card"
                                    key={meeting._id}
                                >
                                    <div className="meeting-number">
                                        {String(index + 1).padStart(2, "0")}
                                    </div>

                                    <div className="meeting-info">
                                        <span>
                                            {meeting.meetingDate ||
                                                "No date"}
                                        </span>

                                        <h3>{meeting.title}</h3>

                                        <p>
                                            {meeting.extractedData
                                                ?.topics
                                                ?.slice(0, 3)
                                                .join(" · ") ||
                                                "Meeting context available"}
                                        </p>
                                    </div>

                                    <button
                                        className="secondary-button"
                                        onClick={() =>
                                            navigate(
                                                `/projects/${projectId}/meetings/${meeting._id}`
                                            )
                                        }
                                    >
                                        View →
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="ask-section">
                    <span className="section-label">
                        CONVERSATION
                    </span>

                    <h2>Ask Contexa</h2>

                    <p>
                        Ask about deadlines, decisions, owners,
                        changes or anything discussed across meetings.
                    </p>

                    <form onSubmit={handleAsk} className="ask-form">
                        <input
                            value={question}
                            onChange={(e) =>
                                setQuestion(e.target.value)
                            }
                            placeholder="What is the current dashboard deadline?"
                        />

                        <button type="submit" disabled={loading}>
                            {loading ? "Thinking..." : "Ask"}
                        </button>
                    </form>

                    {answer && (
                        <div className="answer-card">
                            <span className="section-label">
                                ANSWER
                            </span>

                            <p className="answer-text">
                                {answer.answer}
                            </p>

                            {answer.sources?.length > 0 && (
                                <div className="sources">
                                    <h3>Sources</h3>

                                    {answer.sources.map(
                                        (source, index) => (
                                            <div
                                                className="source-item"
                                                key={index}
                                            >
                                                <strong>
                                                    {source.meeting}
                                                </strong>

                                                <p>
                                                    {source.evidence}
                                                </p>
                                            </div>
                                        )
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default Project;