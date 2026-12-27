// import { useNavigate } from "react-router";

import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

function SignUp() {

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [username, setUsername] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);


    const validateField = (field, value) => {
        switch (field) {
            case "fullName":
                if (!value.trim()) return "Full name is required.";
                if (value.trim().length < 3)
                    return "Name must be at least 3 characters.";
                return "";

            case "email":
                if (!value.trim()) return "Email is required.";

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                    return "Please enter a valid email address.";
                }

                return "";

            case "username":
                if (!value.trim()) return "Username is required.";

                if (value.length < 3)
                    return "Username must be at least 3 characters.";

                if (!/^[a-zA-Z0-9_]+$/.test(value)) {
                    return "Only letters, numbers and underscores are allowed.";
                }

                return "";

            case "password":
                if (!value) return "Password is required.";

                if (value.length < 8)
                    return "Password must be at least 8 characters.";

                if (!/[A-Z]/.test(value))
                    return "Include at least one uppercase letter.";

                if (!/[a-z]/.test(value))
                    return "Include at least one lowercase letter.";

                if (!/[0-9]/.test(value))
                    return "Include at least one number.";

                if (!/[^A-Za-z0-9\s]/.test(value))
                    return "Include at least one special character.";

                if (/\s/.test(value))
                    return "Password cannot contain spaces.";

                return "";

            default:
                return "";
        }
    };

    const [touched, setTouched] = useState({
        fullName: false,
        email: false,
        password: false,
        username: false,
    });

    const errors = {
        fullName: validateField("fullName", fullName),
        email: validateField("email", email),
        username: validateField("username", username),
        password: validateField("password", password),
    };

    const handleBlur = (field) => {
        setTouched((prev) => ({
            ...prev,
            [field]: true,
        }));
    };

    async function callRegister(e) {
        e.preventDefault();

        setLoading(true);
        setErrorMessage("");

        try {
            const response = await axios.post(
                "http://localhost:3000/api/v1/auth/register",
                {
                    fullName,
                    email,
                    password,
                    username,
                }
            );



            setFullName("");
            setEmail("");
            setPassword("");
            setUsername("");

            navigate("/verify");

        } catch (error) {

            console.log("---", error)
            console.log("---", error.response)
            console.log("---", error.response.data)
            setErrorMessage(
                error.response?.data?.message || "Registration failed."
            );

        } finally {
            setLoading(false);
        }
    }

    const navigate = useNavigate();
    return (

        <>

            {errorMessage && (
                <div className="absolute top-20 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 rounded-lg border-2 border-red-400/40 bg-[#602825] px-6 py-4 text-center shadow-xl shadow-red-950/30">
                    <p className="text-sm font-semibold text-red-100">{errorMessage}</p>
                </div>
            )}
            <section className="page-parent-container">

                {/* Left: Signup Form */}
                <div className="signup-section">

                    <div className="heading">
                        <h2>Create your account</h2>
                        <p>Start syncing your ideas, together.</p>
                    </div>

                    <div className="ornament-divider">
                        <span>✦</span>
                    </div>

                    <form className="signup-form"

                        onSubmit={(e) => {
                            callRegister(e);
                        }}
                    >

                        <div className="form-group">
                            <label htmlFor="fullName">Name:</label>
                            <input

                                value={fullName}
                                onChange={(e) => {
                                    setFullName(e.target.value);
                                    setTouched((prev) => ({ ...prev, name: fullName }));
                                }}
                                onBlur={() => handleBlur("fullName")}
                                id="fullName"
                                type="text"
                                placeholder="John Doe"
                                required

                                aria-invalid={touched.fullName && !!errors.fullName}
                                aria-describedby={
                                    touched.fullName && errors.fullName ? "name-error" : undefined
                                }

                            />

                            {touched.fullName && errors.fullName && (
                                <p id="name-error" className="mt-2 text-xs text-red-400">
                                    {errors.fullName}
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email:</label>
                            <input



                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setTouched((prev) => ({ ...prev, name: email }));
                                }}
                                onBlur={() => handleBlur("email")}
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                required
                            />

                            {touched.email && errors.email && (
                                <p id="email-error" className="mt-2 text-xs text-red-400">
                                    {errors.email}
                                </p>
                            )}

                        </div>

                        <div className="form-group">
                            <label htmlFor="username">Username:</label>
                            <input

                                value={username}
                                onChange={(e) => {
                                    setUsername(e.target.value);
                                    setTouched((prev) => ({ ...prev, username: true }));
                                }}
                                onBlur={() => handleBlur("username")}

                                aria-invalid={touched.username && !!errors.username}
                                aria-describedby={
                                    touched.username && errors.username
                                        ? "username-error"
                                        : undefined
                                }

                                id="username"
                                type="text"
                                placeholder="Choose a username"
                                required
                            />

                            {touched.username && errors.username && (
                                <p id="username-error" className="mt-2 text-xs text-red-400">
                                    {errors.username}
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password:</label>
                            <input

                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setTouched((prev) => ({ ...prev, password: true }));
                                }}
                                onBlur={() => handleBlur("password")}



                                aria-invalid={touched.password && !!errors.password}
                                aria-describedby={
                                    touched.password && errors.password
                                        ? "password-error"
                                        : undefined
                                }

                                id="password"
                                type="password"
                                placeholder="Min. 8 characters"
                                minLength={8}
                                required
                            />

                            {touched.password && errors.password && (
                                <p id="password-error" className="mt-2 text-xs text-red-400">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <button type="submit" className="signup-button">
                            <span>✦</span>
                            Sign Up
                            <span className="button-arrow">→</span>
                        </button>

                    </form>

                    <div className="social-dividerx">
                        <span />
                        <p>start writing</p>
                        <span />
                    </div>
                    {/* <div className="social-divider">
            <span />
            <p>or continue with</p>
            <span />
          </div>

          <div className="social-links">
            <a href="#" aria-label="GitHub">GH</a>
            <a href="#" aria-label="Google">G</a>
            <a href="#" aria-label="Discord">D</a>
          </div> */}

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
    )
}

export default SignUp
