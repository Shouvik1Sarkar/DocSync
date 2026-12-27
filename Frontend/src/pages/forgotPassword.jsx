
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";


function ForgotPassword() {

    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        setErrorMessage("");
        setLoading(true);

        try {
            await axios.post(
                "http://localhost:3000/api/v1/auth/forgot-password",
                {
                    email: email.trim(),
                    username: username.trim()
                }
            );

            navigate("/verify-forgot-password", {
                state: {
                    email: email,
                    username: username
                }
            });

        } catch (error) {
            setErrorMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="forgot-password-page">

            <div className="forgot-password-card">

                <div className="forgot-password-heading">
                    <h2>Forgot password?</h2>
                    <p>
                        Enter your email or username to reset your password.
                    </p>
                </div>

                <div className="forgot-password-divider">
                    <span>✦</span>
                </div>

                <form
                    className="forgot-password-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-group">

                        <label className="email-pass-header" htmlFor="email-username">
                            Email / Username:
                        </label>

                        <input
                            id="email-username"
                            type="text"
                            placeholder="Enter email or username"
                            value={email || username}
                            onChange={(e) => {
                                const value = e.target.value;

                                if (value.includes("@")) {
                                    setEmail(value);
                                    setUsername("");
                                } else {
                                    setUsername(value);
                                    setEmail("");
                                }
                            }}
                            required
                        />

                    </div>

                    {errorMessage && (
                        <p className="forgot-password-error">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="forgot-password-button"
                        disabled={loading}
                    >
                        {loading ? "Sending OTP..." : "Continue"}
                        <span>→</span>
                    </button>

                </form>

            </div>

        </section>
    );
}

export default ForgotPassword;
