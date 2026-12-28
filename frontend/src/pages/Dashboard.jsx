import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Dashboard() {
    const navigate = useNavigate();

    const [projectName, setProjectName] = useState("");
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const response = await api.get("/projects");
                setProjects(response.data.projects);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const handleCreateProject = async (e) => {
        e.preventDefault();

        if (!projectName.trim()) return;

        try {
            const response = await api.post("/projects", {
                name: projectName
            });

            setProjects((currentProjects) => [
                response.data.project,
                ...currentProjects
            ]);

            setProjectName("");
        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                "Failed to create project"
            );
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    return (
        <div className="dashboard-page">

            <header className="dashboard-header">
                <div>
                    <div className="brand">CONTEXA</div>
                    <p className="brand-subtitle">
                        Your project memory
                    </p>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Log out
                </button>
            </header>

            <main className="dashboard-main">

                <section className="dashboard-hero">
                    <div>
                        <span className="eyebrow">
                            PROJECT MEMORY
                        </span>

                        <h1>
                            Keep the context.
                            <br />
                            Lose the memory gap.
                        </h1>

                        <p>
                            Your meetings, decisions, changes and
                            action items — organized around the project,
                            not scattered across time.
                        </p>
                    </div>
                </section>

                <section className="create-project-card">
                    <div>
                        <span className="section-label">
                            NEW PROJECT
                        </span>

                        <h2>Create a project</h2>

                        <p>
                            Start building a shared memory for your team.
                        </p>
                    </div>

                    <form onSubmit={handleCreateProject}>
                        <input
                            type="text"
                            value={projectName}
                            onChange={(e) =>
                                setProjectName(e.target.value)
                            }
                            placeholder="e.g. Dashboard Redesign"
                            required
                        />

                        <button type="submit">
                            Create project
                        </button>
                    </form>
                </section>

                <section className="projects-section">
                    <div className="projects-heading">
                        <div>
                            <span className="section-label">
                                YOUR WORKSPACE
                            </span>

                            <h2>Projects</h2>
                        </div>

                        <span className="project-count">
                            {projects.length}{" "}
                            {projects.length === 1
                                ? "project"
                                : "projects"}
                        </span>
                    </div>

                    {loading ? (
                        <div className="empty-state">
                            Loading projects...
                        </div>
                    ) : projects.length === 0 ? (
                        <div className="empty-state">
                            <h3>No projects yet</h3>
                            <p>
                                Create your first project above to
                                start building its memory.
                            </p>
                        </div>
                    ) : (
                        <div className="project-grid">
                            {projects.map((project) => (
                                <div
                                    className="project-card"
                                    key={project._id}
                                >
                                    <div className="project-card-top">
                                        <span className="project-dot" />

                                        <span className="project-date">
                                            {new Date(
                                                project.createdAt
                                            ).toLocaleDateString()}
                                        </span>
                                    </div>

                                    <h3>{project.name}</h3>

                                    <p>
                                        {project.description ||
                                            "Project memory and meeting context"}
                                    </p>

                                    <button
                                        className="open-project-button"
                                        onClick={() =>
                                            navigate(
                                                `/projects/${project._id}`
                                            )
                                        }
                                    >
                                        Open project →
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default Dashboard;