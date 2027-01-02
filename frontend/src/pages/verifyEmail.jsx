import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import api from "../services/api";

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const [message, setMessage] = useState("Verifying your email...");
    const [status, setStatus] = useState("loading");

    useEffect(() => {
        const verifyEmail = async () => {
            const token = searchParams.get("token");

            if (!token) {
                setStatus("error");
                setMessage("Verification token is missing.");
                return;
            }

            try {
                const response = await api.get(
                    `/auth/verify-email?token=${encodeURIComponent(token)}`
                );

                setStatus("success");
                setMessage(response.data.message);
            } catch (err) {
                setStatus("error");
                setMessage(
                    err.response?.data?.message ||
                    "Email verification failed."
                );
            }
        };

        verifyEmail();
    }, [searchParams]);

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
                    background: "#ffffff",
                    borderRadius: "16px",
                    padding: "48px 40px",
                    textAlign: "center",
                    boxShadow: "0 10px 30px rgba(0, 0, 0, 0.08)"
                }}
            >
                <h1
                    style={{
                        marginBottom: "12px",
                        fontSize: "32px",
                        fontWeight: "700",
                        color: "#3f4a3c"
                    }}
                >
                    Contexa
                </h1>

                {status === "loading" && (
                    <>
                        <div
                            style={{
                                width: "42px",
                                height: "42px",
                                border: "4px solid #e5e2d9",
                                borderTop: "4px solid #596b52",
                                borderRadius: "50%",
                                margin: "24px auto",
                                animation: "spin 1s linear infinite"
                            }}
                        />

                        <h2>Email verification</h2>
                        <p style={{ color: "#666", marginTop: "10px" }}>
                            Please wait while we verify your email address.
                        </p>
                    </>
                )}

                {status === "success" && (
                    <>
                        <div
                            style={{
                                fontSize: "48px",
                                margin: "20px 0"
                            }}
                        >
                            ✓
                        </div>

                        <h2>Email verified successfully</h2>

                        <p style={{ color: "#666", marginTop: "12px" }}>
                            Your Contexa account is now verified.
                        </p>

                        <Link
                            to="/login"
                            style={{
                                display: "inline-block",
                                marginTop: "24px",
                                padding: "12px 24px",
                                borderRadius: "8px",
                                background: "#596b52",
                                color: "#ffffff",
                                textDecoration: "none",
                                fontWeight: "600"
                            }}
                        >
                            Continue to Login
                        </Link>
                    </>
                )}

                {status === "error" && (
                    <>
                        <div
                            style={{
                                fontSize: "48px",
                                margin: "20px 0"
                            }}
                        >
                            !
                        </div>

                        <h2>Verification failed</h2>

                        <p style={{ color: "#666", marginTop: "12px" }}>
                            {message}
                        </p>

                        <Link
                            to="/login"
                            style={{
                                display: "inline-block",
                                marginTop: "24px",
                                padding: "12px 24px",
                                borderRadius: "8px",
                                background: "#596b52",
                                color: "#ffffff",
                                textDecoration: "none",
                                fontWeight: "600"
                            }}
                        >
                            Back to Login
                        </Link>
                    </>
                )}
            </div>

            <style>
                {`
                    @keyframes spin {
                        from {
                            transform: rotate(0deg);
                        }
                        to {
                            transform: rotate(360deg);
                        }
                    }
                `}
            </style>
        </div>
    );
};

export default VerifyEmail;