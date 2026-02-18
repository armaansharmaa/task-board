"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Login failed");
                return;
            }

            router.push("/dashboard");
            router.refresh();
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
            }}
        >
            <div
                className="glass-card fade-in"
                style={{
                    width: "100%",
                    maxWidth: "440px",
                    padding: "40px",
                }}
            >
                {/* Logo / Brand */}
                <div style={{ textAlign: "center", marginBottom: "32px" }}>
                    <div
                        style={{
                            width: "56px",
                            height: "56px",
                            margin: "0 auto 16px",
                            borderRadius: "16px",
                            background: "var(--accent-gradient)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "24px",
                            fontWeight: 700,
                            color: "white",
                            boxShadow: "var(--glow-blue)",
                        }}
                    >
                        T
                    </div>
                    <h1
                        style={{
                            fontSize: "28px",
                            fontWeight: 700,
                            background: "var(--accent-gradient)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            marginBottom: "8px",
                        }}
                    >
                        Welcome Back
                    </h1>
                    <p style={{ color: "var(--text-secondary)", fontSize: "15px" }}>
                        Sign in to your TaskBoard account
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div
                        style={{
                            padding: "12px 16px",
                            borderRadius: "10px",
                            background: "rgba(248, 113, 113, 0.1)",
                            border: "1px solid rgba(248, 113, 113, 0.3)",
                            color: "var(--error)",
                            fontSize: "14px",
                            marginBottom: "20px",
                            textAlign: "center",
                        }}
                    >
                        {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "16px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: "13px",
                                fontWeight: 500,
                                color: "var(--text-secondary)",
                                marginBottom: "6px",
                            }}
                        >
                            Email
                        </label>
                        <input
                            type="email"
                            className="input-field"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div style={{ marginBottom: "24px" }}>
                        <label
                            style={{
                                display: "block",
                                fontSize: "13px",
                                fontWeight: 500,
                                color: "var(--text-secondary)",
                                marginBottom: "6px",
                            }}
                        >
                            Password
                        </label>
                        <input
                            type="password"
                            className="input-field"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            autoComplete="current-password"
                        />
                    </div>

                    <button type="submit" className="btn-primary" disabled={loading}>
                        <span>{loading ? "Signing in..." : "Sign In"}</span>
                    </button>
                </form>

                {/* Footer Link */}
                <p
                    style={{
                        textAlign: "center",
                        marginTop: "24px",
                        fontSize: "14px",
                        color: "var(--text-secondary)",
                    }}
                >
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/signup"
                        style={{
                            color: "var(--accent-blue)",
                            textDecoration: "none",
                            fontWeight: 500,
                        }}
                    >
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    );
}
