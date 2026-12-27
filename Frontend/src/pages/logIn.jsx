import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
function LogIn() {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [touched, setTouched] = useState({
        identifier: false,
        password: false,
    });

    const { login } = useAuth();

    const navigate = useNavigate();

    // Detect email or username
    const isEmail = (value) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    };

    // Field validation
    const validateField = (field, value) => {
        switch (field) {
            case "identifier": {
                if (!value.trim()) {
                    return "Email or username is required.";
                }

                if (value.includes("@")) {
                    if (!isEmail(value)) {
                        return "Please enter a valid email address.";
                    }
                } else {
                    if (value.trim().length < 3) {
                        return "Username must be at least 3 characters.";
                    }

                    if (!/^[a-zA-Z0-9_]+$/.test(value.trim())) {
                        return "Only letters, numbers and underscores are allowed.";
                    }
                }

                return "";
            }

            case "password":
                if (!value) return "Password is required.";
                return "";

            default:
                return "";
        }
    };

    const errors = {
        identifier: validateField("identifier", identifier),
        password: validateField("password", password),
    };

    const handleBlur = (field) => {
        setTouched((prev) => ({
            ...prev,
            [field]: true,
        }));
    };

    // Login API
    async function callLogIn(e) {
        e.preventDefault();

        setTouched({
            identifier: true,
            password: true,
        });

        const identifierError = validateField("identifier", identifier);
        const passwordError = validateField("password", password);

        if (identifierError || passwordError) {
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            // Send either email OR username
            const credentials = isEmail(identifier)
                ? {
                    email: identifier.trim().toLowerCase(),
                    password,
                }
                : {
                    username: identifier.trim(),
                    password,
                };

            const response = await axios.post(
                "http://localhost:3000/api/v1/auth/logIn",
                credentials,
                {
                    withCredentials: true,
                }
            );

            setIdentifier("");
            setPassword("");

            setTouched({
                identifier: false,
                password: false,
            });

            login(response.data.data);
            navigate("/");
            // onLogin();
            // navigate("/");
            // navigate("/home");

        } catch (error) {
            console.error("Login error:", error);

            setErrorMessage(
                error.response?.data?.message || "Login failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            {errorMessage && (
                <div className="absolute top-20 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 rounded-lg border-2 border-red-400/40 bg-[#602825] px-6 py-4 text-center shadow-xl shadow-red-950/30">
                    <p className="text-sm font-semibold text-red-100">
                        {errorMessage}
                    </p>
                </div>
            )}

            <section className="page-parent-container">

                {/* Left: Login Form */}
                <div className="signup-section">

                    <div className="heading">
                        <h2>Welcome back</h2>
                        <p>Continue syncing your ideas, together.</p>
                    </div>

                    <div className="ornament-divider">
                        <span>✦</span>
                    </div>

                    <form
                        className="signup-form"
                        onSubmit={callLogIn}
                    >

                        {/* Email / Username */}
                        <div className="form-group">
                            <label htmlFor="identifier">
                                Email or Username:
                            </label>

                            <input
                                value={identifier}
                                onChange={(e) => {
                                    setIdentifier(e.target.value);

                                    setTouched((prev) => ({
                                        ...prev,
                                        identifier: false,
                                    }));
                                }}
                                onBlur={() => handleBlur("identifier")}
                                aria-invalid={
                                    touched.identifier && !!errors.identifier
                                }
                                aria-describedby={
                                    touched.identifier && errors.identifier
                                        ? "identifier-error"
                                        : undefined
                                }
                                id="identifier"
                                type="text"
                                placeholder="Enter email or username"
                                autoComplete="username"
                                required
                            />

                            {touched.identifier && errors.identifier && (
                                <p
                                    id="identifier-error"
                                    className="mt-2 text-xs text-red-400"
                                >
                                    {errors.identifier}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="form-group">
                            <label htmlFor="password">
                                Password:
                            </label>

                            <input
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);

                                    setTouched((prev) => ({
                                        ...prev,
                                        password: false,
                                    }));
                                }}
                                onBlur={() => handleBlur("password")}
                                aria-invalid={
                                    touched.password && !!errors.password
                                }
                                aria-describedby={
                                    touched.password && errors.password
                                        ? "password-error"
                                        : undefined
                                }
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                autoComplete="current-password"
                                required
                            />

                            {touched.password && errors.password && (
                                <p
                                    id="password-error"
                                    className="mt-2 text-xs text-red-400"
                                >
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            className="signup-button"
                            disabled={loading}
                        >
                            <span>✦</span>

                            {loading ? "Logging in..." : "Log In"}

                            <span className="button-arrow">→</span>
                        </button>

                    </form>

                    <div className="social-dividerx">
                        <span />
                        <p>start writing</p>
                        <span />
                    </div>

                    <div className="forgot-password-link">
                        <p>
                            Forgot your password?{" "}
                            <span onClick={() => navigate("/forgot-password")}>
                                Reset it
                            </span>
                        </p>
                    </div>

                </div>

                {/* Right: Illustration */}
                <div className="visual-section">

                    <div className="orbit orbit-one" />
                    <div className="orbit orbit-two" />

                    <span className="star star-one">✦</span>
                    <span className="star star-two">✦</span>
                    <span className="star star-three">✧</span>

                    <div className="document-art">

                        <div className="document document-back" />
                        <div className="document document-middle" />

                        <div className="document document-front">
                            <span className="document-star">✦</span>

                            <div className="document-lines">
                                <span />
                                <span />
                                <span />
                                <span />
                            </div>

                            <div className="document-small-line" />
                        </div>

                        <div className="orbit-ring" />

                    </div>

                    <div className="visual-caption">
                        <h3>One document. Many minds. One vision.</h3>

                        <p>
                            Collaborate in real-time.
                            <br />
                            Write together. Think together. Build something worth remembering.
                        </p>
                    </div>

                    <div className="bottom-ornament">
                        <span />
                        <b>✦</b>
                        <span />
                    </div>

                </div>

            </section>
        </>
    );
}

export default LogIn