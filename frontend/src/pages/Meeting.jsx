import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";

function Meeting() {
    const navigate = useNavigate();
    const { projectId, meetingId } = useParams();

    const isNewMeeting = meetingId === "new";

    const [title, setTitle] = useState("");
    const [meetingDate, setMeetingDate] = useState("");
    const [transcript, setTranscript] = useState("");
    const [extractedData, setExtractedData] = useState(null);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(!isNewMeeting);

    useEffect(() => {
        if (isNewMeeting) return;

        const fetchMeeting = async () => {
            try {
                const response = await api.get(
                    `/projects/${projectId}/meetings/${meetingId}`
                );

                const meeting = response.data.meeting;

                setTitle(meeting.title || "");
                setMeetingDate(
                    meeting.meetingDate
                        ? meeting.meetingDate.substring(0, 10)
                        : ""
                );
                setTranscript(meeting.transcript || "");
                setExtractedData(meeting.extractedData || null);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchMeeting();
    }, [projectId, meetingId, isNewMeeting]);

    const handleSaveMeeting = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            const response = await api.post(
                `/projects/${projectId}/meetings`,
                {
                    title,
                    meetingDate,
                    transcript
                }
            );

            setExtractedData(response.data.extractedData || null);

            navigate(`/projects/${projectId}`);
        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                "Failed to save meeting"
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="meeting-page">
                <main className="meeting-main">
                    <p>Loading meeting...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="meeting-page">

            <header className="meeting-header">
                <button
                    className="back-button"
                    onClick={() =>
                        navigate(`/projects/${projectId}`)
                    }
                >
                    ← Project
                </button>

                <span className="eyebrow">
                    {isNewMeeting ? "NEW MEETING" : "MEETING"}
                </span>

                <h1>
                    {isNewMeeting ? "Add meeting" : title}
                </h1>

                <p>
                    {isNewMeeting
                        ? "Add the transcript and let Contexa extract the project context."
                        : meetingDate || "No meeting date"}
                </p>
            </header>

            <main className="meeting-main">

                {isNewMeeting ? (
                    <form onSubmit={handleSaveMeeting}>

                        <section>
                            <span className="section-label">
                                MEETING DETAILS
                            </span>

                            <h2>What happened?</h2>

                            <input
                                type="text"
                                value={title}
                                onChange={(e) =>
                                    setTitle(e.target.value)
                                }
                                placeholder="Meeting title"
                                required
                            />

                            <input
                                type="date"
                                value={meetingDate}
                                onChange={(e) =>
                                    setMeetingDate(e.target.value)
                                }
                            />
                        </section>

                        <section>
                            <span className="section-label">
                                RAW CONTEXT
                            </span>

                            <h2>Meeting transcript</h2>

                            <p>
                                Paste the messy notes or transcript.
                                Contexa will extract decisions, changes,
                                owners and conflicts.
                            </p>

                            <textarea
                                rows="18"
                                value={transcript}
                                onChange={(e) =>
                                    setTranscript(e.target.value)
                                }
                                placeholder="Paste meeting transcript here..."
                            />
                        </section>

                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving
                                ? "Processing..."
                                : "Process meeting →"}
                        </button>

                    </form>
                ) : (
                    <>
                        <section>
                            <div className="meeting-meta">
                                <span className="section-label">
                                    TRANSCRIPT
                                </span>

                                <span>
                                    {meetingDate || "No date"}
                                </span>
                            </div>

                            <h2>{title}</h2>

                            <div className="transcript-box">
                                {transcript || "No transcript available."}
                            </div>
                        </section>

                        <section>
                            <span className="section-label">
                                EXTRACTED CONTEXT
                            </span>

                            <h2>What Contexa found</h2>

                            {!extractedData ? (
                                <p>
                                    No extracted context available.
                                </p>
                            ) : (
                                <div className="extraction-grid">

                                    <ExtractionBlock
                                        title="Topics"
                                        items={extractedData.topics}
                                    />

                                    <ExtractionBlock
                                        title="Decisions"
                                        items={extractedData.decisions}
                                        renderItem={(item) =>
                                            item.text
                                        }
                                    />

                                    <ExtractionBlock
                                        title="Action items"
                                        items={extractedData.actionItems}
                                        renderItem={(item) =>
                                            `${item.task}${
                                                item.owner
                                                    ? ` — ${item.owner}`
                                                    : ""
                                            }${
                                                item.deadline
                                                    ? ` · ${item.deadline}`
                                                    : ""
                                            }`
                                        }
                                    />

                                    <ExtractionBlock
                                        title="Changes"
                                        items={extractedData.changes}
                                        renderItem={(item) =>
                                            `${item.item}: ${item.from} → ${item.to}`
                                        }
                                    />

                                    <ExtractionBlock
                                        title="Conflicts"
                                        items={extractedData.conflicts}
                                        renderItem={(item) =>
                                            `${item.topic}: ${item.values?.join(
                                                " vs "
                                            )}`
                                        }
                                    />

                                </div>
                            )}
                        </section>
                    </>
                )}

            </main>
        </div>
    );
}

function ExtractionBlock({
    title,
    items = [],
    renderItem
}) {
    return (
        <div className="extraction-block">
            <h3>{title}</h3>

            {items.length === 0 ? (
                <p className="muted">
                    None detected
                </p>
            ) : (
                <ul>
                    {items.map((item, index) => (
                        <li key={index}>
                            {renderItem
                                ? renderItem(item)
                                : item}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Meeting;