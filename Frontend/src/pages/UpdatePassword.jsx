
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

function UpdatePassword() {

    const [newPassword, setNewPassword] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");

    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const userId = location.state?.userId;
    console.log("reset Token", userId)

    async function handleSubmit(e) {
        e.preventDefault();

        setErrorMessage("");

        if (!userId) {
            setErrorMessage("Password reset session expired. Start again.");
            return;
        }

        if (newPassword !== repeatPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {

            await axios.post(
                "http://localhost:3000/api/v1/auth/update-password",
                {
                    userId,
                    new_password: newPassword,
                    repeat_password: repeatPassword
                }
            );

            navigate("/log-in");

        } catch (error) {

            setErrorMessage(
                error.response?.data?.message ||
                "Unable to update password. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="update-password-page">

            <div className="update-password-card">

                <div className="update-password-heading">
                    <h2>Reset your password</h2>
                    <p>Choose a new password for your account.</p>
                </div>

                <div className="update-password-divider">
                    <span>✦</span>
                </div>

                <form
                    className="update-password-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-group">

                        <label htmlFor="new-password">
                            New password:
                        </label>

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

                        <label htmlFor="repeat-password">
                            Re-enter password:
                        </label>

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
                        <p className="update-password-error">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="update-password-button"
                        disabled={loading}
                    >
                        {loading ? "Updating..." : "Reset password"}
                        <span>→</span>
                    </button>

                </form>

            </div>

        </section>
    );
}

export default UpdatePassword;
