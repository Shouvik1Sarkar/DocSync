
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useLocation } from "react-router-dom";

function ChangePassword() {
    const [newPassword, setNewPassword] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const location = useLocation();

    const currentPassword = location.state?.currentPassword;

    const navigate = useNavigate();

    async function handleSubmit(e) {
        e.preventDefault();
        setErrorMessage("");

        if (currentPassword === newPassword) {
            setErrorMessage("New password must be different from current password.");
            return;
        }

        if (newPassword !== repeatPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await axios.post(
                "http://localhost:3000/api/v1/auth/change-password",
                {
                    new_password: newPassword,
                    repeat_password: repeatPassword
                },
                { withCredentials: true }
            );

            navigate("/home");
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
        <section className="change-password-page">
            <div className="change-password-card">

                <div className="change-password-heading">
                    <h2>Change your password</h2>
                    <p>Choose a new password for your account.</p>
                </div>

                <div className="change-password-divider">
                    <span>✦</span>
                </div>

                <form className="change-password-form" onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label htmlFor="new-password">New password:</label>
                        <input
                            id="new-password"
                            type="password"
                            placeholder="Enter new password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="repeat-password">Re-enter password:</label>
                        <input
                            id="repeat-password"
                            type="password"
                            placeholder="Re-enter new password"
                            value={repeatPassword}
                            onChange={(e) => setRepeatPassword(e.target.value)}
                            required
                        />
                    </div>

                    {errorMessage && (
                        <p className="change-password-error">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="change-password-button"
                        disabled={loading}
                    >
                        {loading ? "Updating..." : "Change password"}
                        <span>→</span>
                    </button>

                </form>
            </div>
        </section>
    );
}

export default ChangePassword;
