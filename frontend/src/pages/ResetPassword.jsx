import { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../services/api";

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [message, setMessage] = useState("");
    const [status, setStatus] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();

        const token = searchParams.get("token");

        if (!token) {
            setStatus("error");
            setMessage("Password reset token is missing.");
            return;
        }

        if (password !== confirmPassword) {
            setStatus("error");
            setMessage("Passwords do not match.");
            return;
        }

        try {
            const response = await api.post("/auth/reset-password", {
                token,
                newPassword: password
            });

            setStatus("success");
            setMessage(response.data.message);

        } catch (err) {
            setStatus("error");
            setMessage(
                err.response?.data?.message ||
                "Password reset failed."
            );
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#f7f5ef",
                padding: "24px"
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "460px",
                    background: "#fff",
                    borderRadius: "16px",
                    padding: "48px 40px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)"
                }}
            >
                <h1
                    style={{
                        textAlign: "center",
                        color: "#3f4a3c",
                        marginBottom: "8px"
                    }}
                >
                    Contexa
                </h1>

                <h2 style={{ textAlign: "center" }}>
                    Reset Password
                </h2>

                {status !== "success" ? (
                    <form onSubmit={handleSubmit}>
                        <input
                            type="password"
                            placeholder="New password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                            style={{
                                width: "100%",
                                padding: "12px",
                                marginTop: "24px",
                                marginBottom: "12px",
                                boxSizing: "border-box"
                            }}
                        />

                        <input
                            type="password"
                            placeholder="Confirm new password"
                            value={confirmPassword}
                            onChange={(e) =>
                                setConfirmPassword(e.target.value)
                            }
                            minLength={8}
                            required
                            style={{
                                width: "100%",
                                padding: "12px",
                                marginBottom: "16px",
                                boxSizing: "border-box"
                            }}
                        />

                        <button
                            type="submit"
                            style={{
                                width: "100%",
                                padding: "12px",
                                border: "none",
                                borderRadius: "8px",
                                background: "#596b52",
                                color: "#fff",
                                fontWeight: "600",
                                cursor: "pointer"
                            }}
                        >
                            Reset Password
                        </button>
                    </form>
                ) : null}

                {message && (
                    <p
                        style={{
                            marginTop: "20px",
                            textAlign: "center",
                            color: status === "success"
                                ? "#596b52"
                                : "#b04a4a"
                        }}
                    >
                        {message}
                    </p>
                )}

                {status === "success" && (
                    <button
                        onClick={() => navigate("/login")}
                        style={{
                            width: "100%",
                            marginTop: "16px",
                            padding: "12px",
                            border: "none",
                            borderRadius: "8px",
                            background: "#596b52",
                            color: "#fff",
                            fontWeight: "600",
                            cursor: "pointer"
                        }}
                    >
                        Continue to Login
                    </button>
                )}
            </div>
        </div>
    );
};

export default ResetPassword;