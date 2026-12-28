import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await api.post("/auth/login", {
                email,
                password
            });

            localStorage.setItem("token", response.data.token);

            navigate("/dashboard");
        } catch (error) {
            console.error(error);

            alert(
                error.response?.data?.message ||
                "Login failed"
            );
        }
    };

    return (
    <div className="auth-page">
        <div className="auth-card">

            <div className="auth-brand">
                CONTEXA
            </div>

            <span className="auth-eyebrow">
                PROJECT MEMORY
            </span>

            <h1>Welcome back.</h1>

            <p className="auth-subtitle">
                Continue building context around your projects.
            </p>

            <form onSubmit={handleLogin}>

                <div>
                    <label>Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@nexora.com"
                        required
                    />
                </div>

                <div>
                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Password"
                        required
                    />
                </div>

                <button
                    className="auth-submit"
                    type="submit"
                >
                    Log in
                </button>

            </form>

            <p className="auth-footer">
                Don't have an account?{" "}
                <button
                    className="auth-link"
                    onClick={() => navigate("/register")}
                >
                    Create one
                </button>
            </p>

        </div>
    </div>
);
}

export default Login;