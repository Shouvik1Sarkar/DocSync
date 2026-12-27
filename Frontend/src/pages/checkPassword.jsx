
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
// import "./checkPassword.css";

function CheckPassword() {

    const [currentPassword, setCurrentPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();

        setLoading(true);
        setErrorMessage("");

        try {
            await axios.post(
                "http://localhost:3000/api/v1/auth/check-password",
                {
                    current_password: currentPassword
                },
                {
                    withCredentials: true
                }
            );

            navigate("/change-password", {
                state: {
                    currentPassword: currentPassword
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
        <section className="check-password-page">

            <div className="check-password-card">

                <div className="check-password-heading">
                    <h2>Verify your identity</h2>
                    <p>
                        Enter your current password to continue.
                    </p>
                </div>

                <div className="check-password-divider">
                    <span>✦</span>
                </div>

                <form
                    className="check-password-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-group">
                        <label htmlFor="current-password">
                            Current password:
                        </label>

                        <input
                            id="current-password"
                            type="password"
                            placeholder="Enter your current password"
                            value={currentPassword}
                            onChange={(e) =>
                                setCurrentPassword(e.target.value)
                            }
                            required
                        />
                    </div>

                    {errorMessage && (
                        <p className="check-password-error">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="check-password-button"
                        disabled={loading}
                    >
                        {loading ? "Verifying..." : "Verify password"}
                        <span>→</span>
                    </button>

                </form>

                <div className="forgot-password">
                    <Link to="/forgot-password">
                        Forgot password?
                    </Link>
                </div>

            </div>

        </section>
    );
}

export default CheckPassword;
