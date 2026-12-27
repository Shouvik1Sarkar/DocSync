import React, { useState } from "react";
import axios from "axios";

import { useNavigate } from "react-router";
axios.defaults.withCredentials = true;
function SignUp() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repeat_password, setRepeat_password] = useState("");
    const [errorMessage, SetErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    /******Validation******/

    const validateField = (field, value, password = "") => {
        switch (field) {
            case "name":
                if (!value.trim()) return "Full name is required.";
                return "";

            case "email":
                if (!value.trim()) return "Email is required.";

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                    return "Please enter a valid email address.";
                }

                return "";

            case "password":
                if (!value) return "Password is required.";

                if (value.length < 8) {
                    return "Password must be at least 8 characters.";
                }

                if (!/[A-Z]/.test(value)) {
                    return "Include at least one uppercase letter.";
                }

                if (!/[a-z]/.test(value)) {
                    return "Include at least one lowercase letter.";
                }

                if (!/[0-9]/.test(value)) {
                    return "Include at least one number.";
                }

                if (!/[^A-Za-z0-9\s]/.test(value)) {
                    return "Include at least one special character.";
                }

                if (/\s/.test(value)) {
                    return "Password cannot contain spaces.";
                }

                return "";

            case "repeat_password":
                if (!value) return "Please confirm your password.";

                if (value !== password) {
                    return "Passwords do not match.";
                }

                return "";

            default:
                return "";
        }
    };

    const [touched, setTouched] = useState({
        name: false,
        email: false,
        password: false,
        repeat_password: false,
    });

    const errors = {
        name: validateField("name", name),
        email: validateField("email", email),
        password: validateField("password", password),
        repeat_password: validateField(
            "repeat_password",
            repeat_password,
            password,
        ),
    };

    const handleBlur = (field) => {
        setTouched((prev) => ({
            ...prev,
            [field]: true,
        }));
    };

    /**********************/

    async function callRegister(e) {
        e.preventDefault();

        try {
            const data = await axios.post(
                "http://localhost:8000/api/v1/auth/register",
                {
                    name,
                    email,
                    password,
                    repeat_password,
                },
            );
            console.log(data.data.data.user);

            setName("");
            setEmail("");
            setPassword("");
            setRepeat_password("");

            setTouched({
                name: false,
                email: false,
                password: false,
                repeat_password: false,
            });

            // setLoading(true);

            navigate("/verify");

            // setTimeout(() => {
            //   navigate("/verify");
            // }, 3000);
            // navigate("/verify", {
            //   state: {
            //     data: { data: data.data },
            //   },
            // });
        } catch (error) {
            console.log("Full error:", error);

            console.log("Backend response:", error.response);
            // console.log("Backend response:", error.response?.data);

            console.log("Error message:", error.response?.data?.message);

            console.log("Status code:", error.response?.status);
            SetErrorMessage(error.response?.data?.message);

            setName("");
            setEmail("");
            setPassword("");
            setRepeat_password("");
            setTouched({
                name: false,
                email: false,
                password: false,
                repeat_password: false,
            });

            setTimeout(() => {
                SetErrorMessage("");
            }, 3000);
        }
    }

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#09090f] px-4 py-12 text-white">
            {/* Background glow */}
            <div className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-700/15 blur-[110px]" />

            {errorMessage && (
                <div className="absolute top-20 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 rounded-lg border-2 border-red-400/40 bg-[#602825] px-6 py-4 text-center shadow-xl shadow-red-950/30">
                    <p className="text-sm font-semibold text-red-100">{errorMessage}</p>
                </div>
            )}

            <div className="relative z-10 w-full max-w-md">
                {/* Logo */}
                <div className="mb-8 flex items-center justify-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-600/20">
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                        >
                            <path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                            <path d="M14 3v5h5M9 13h6M9 17h4" />
                        </svg>
                    </div>

                    <span className="text-3xl font-bold tracking-tight">
                        askora<span className="text-violet-400">.</span>
                    </span>
                </div>
                {/* 
        {loading && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <div className="flex h-72 w-[90%] max-w-sm flex-col items-center justify-center gap-8 rounded-3xl border border-white/20 bg-[#17171b] shadow-2xl shadow-black/50">
              <h2 className="text-2xl font-medium text-zinc-100">
                Creating User
              </h2>

              
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-white/15 border-t-violet-500" />

              <p className="text-sm text-zinc-500">Please wait a moment...</p>
            </div>
          </div>
        )} */}

                {/* Signup card */}
                <div className="rounded-2xl border border-white/10 bg-[#111118] p-7 shadow-2xl shadow-black/30 sm:p-9">
                    {/* Header */}
                    <div className="mb-8 text-center">
                        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                            Create your account
                        </h1>

                        <p className="mt-3 text-sm leading-6 text-zinc-400">
                            Start having smarter conversations with your PDFs.
                        </p>
                    </div>

                    {/* Form */}

                    <form
                        className="space-y-5"
                        onSubmit={(e) => {
                            callRegister(e);
                        }}
                        noValidate
                    >
                        {/* Name */}
                        <div>
                            <label
                                htmlFor="name"
                                className="mb-2 block text-sm font-medium text-zinc-300"
                            >
                                Full name
                            </label>

                            <input
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setTouched((prev) => ({ ...prev, name: true }));
                                }}
                                onBlur={() => handleBlur("name")}
                                id="name"
                                type="text"
                                name="name"
                                placeholder="Enter your full name"
                                autoComplete="name"
                                aria-invalid={touched.name && !!errors.name}
                                aria-describedby={
                                    touched.name && errors.name ? "name-error" : undefined
                                }
                                className={`w-full rounded-lg border border-white/10 bg-[#1a1a23] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 ${touched.name && errors.name
                                        ? "!border-red-500/60 focus:!border-red-500"
                                        : ""
                                    }`}
                            />

                            {touched.name && errors.name && (
                                <p id="name-error" className="mt-2 text-xs text-red-400">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-zinc-300"
                            >
                                Email address
                            </label>

                            <input
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setTouched((prev) => ({ ...prev, email: true }));
                                }}
                                onBlur={() => handleBlur("email")}
                                id="email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
                                autoComplete="email"
                                aria-invalid={touched.email && !!errors.email}
                                aria-describedby={
                                    touched.email && errors.email ? "email-error" : undefined
                                }
                                className={`w-full rounded-lg border border-white/10 bg-[#1a1a23] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 ${touched.email && errors.email
                                        ? "!border-red-500/60 focus:!border-red-500"
                                        : ""
                                    }`}
                            />

                            {touched.email && errors.email && (
                                <p id="email-error" className="mt-2 text-xs text-red-400">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-zinc-300"
                            >
                                Password
                            </label>

                            <input
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setTouched((prev) => ({ ...prev, password: true }));
                                }}
                                onBlur={() => handleBlur("password")}
                                id="password"
                                type="password"
                                name="password"
                                placeholder="Create a password"
                                autoComplete="new-password"
                                aria-invalid={touched.password && !!errors.password}
                                aria-describedby={
                                    touched.password && errors.password
                                        ? "password-error"
                                        : undefined
                                }
                                className={`w-full rounded-lg border border-white/10 bg-[#1a1a23] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 ${touched.password && errors.password
                                        ? "!border-red-500/60 focus:!border-red-500"
                                        : ""
                                    }`}
                            />

                            {touched.password && errors.password && (
                                <p id="password-error" className="mt-2 text-xs text-red-400">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-medium text-zinc-300"
                            >
                                Confirm password
                            </label>

                            <input
                                value={repeat_password}
                                onChange={(e) => {
                                    setRepeat_password(e.target.value);
                                    setTouched((prev) => ({
                                        ...prev,
                                        repeat_password: true,
                                    }));
                                }}
                                onBlur={() => handleBlur("repeat_password")}
                                id="confirmPassword"
                                type="password"
                                name="confirmPassword"
                                placeholder="Confirm your password"
                                autoComplete="new-password"
                                aria-invalid={
                                    touched.repeat_password && !!errors.repeat_password
                                }
                                aria-describedby={
                                    touched.repeat_password && errors.repeat_password
                                        ? "confirm-password-error"
                                        : undefined
                                }
                                className={`w-full rounded-lg border border-white/10 bg-[#1a1a23] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 ${touched.repeat_password && errors.repeat_password
                                        ? "!border-red-500/60 focus:!border-red-500"
                                        : ""
                                    }`}
                            />

                            {touched.repeat_password && errors.repeat_password && (
                                <p
                                    id="confirm-password-error"
                                    className="mt-2 text-xs text-red-400"
                                >
                                    {errors.repeat_password}
                                </p>
                            )}
                        </div>

                        {/* Signup button */}
                        <button
                            type="submit"
                            className="mt-3 w-full rounded-lg bg-violet-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition duration-200 hover:-translate-y-0.5 hover:bg-violet-500 hover:shadow-violet-500/30"
                        >
                            Create account <span className="ml-2">→</span>
                        </button>
                    </form>

                    {/* Login link */}
                    <p className="mt-7 text-center text-sm text-zinc-400">
                        Already have an account?{" "}
                        <a
                            href="/login"
                            className="font-semibold text-violet-400 transition hover:text-violet-300"
                        >
                            Sign in
                        </a>
                    </p>
                </div>

                {/* Footer */}
                <p className="mt-7 text-center text-xs text-zinc-600">
                    © 2026 Askora. Your documents, your knowledge.
                </p>
            </div>
        </div>
    );
}

export default SignUp;