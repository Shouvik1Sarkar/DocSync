
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

function VerifyForgotPassword() {

    const [otp, setOtp] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const [timeLeft, setTimeLeft] = useState(30);
    const [canResend, setCanResend] = useState(false);

    const navigate = useNavigate();
    const location = useLocation();

    const { email, username } = location.state || {};

    // Countdown timer
    useEffect(() => {

        if (timeLeft <= 0) {
            setCanResend(true);
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(prev => prev - 1);
        }, 1000);

        return () => clearTimeout(timer);

    }, [timeLeft]);

    // Format timer
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;

        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    };

    // Verify OTP
    async function handleSubmit(e) {
        e.preventDefault();

        setErrorMessage("");

        if (otp.length !== 6) {
            setErrorMessage("Please enter the complete 6-digit OTP.");
            return;
        }

        setLoading(true);

        try {

            const response = await axios.post(
                "http://localhost:3000/api/v1/auth/validate-forgot-otp",
                { otp }
            );


            const userId = response.data?.data;

            // console.log("reset token here ", resetToken)
            navigate("/update-password", {
                state: { userId }
            });

        } catch (error) {

            setErrorMessage(
                error.response?.data?.message ||
                "Invalid OTP. Please try again."
            );

        } finally {
            setLoading(false);
        }
    }

    // Resend OTP (API will be connected later)
    async function handleResendOTP() {

        setErrorMessage("");
        setOtp("");

        // TODO: Connect resend OTP API here.

        setCanResend(false);
        setTimeLeft(30);
    }

    return (
        <section className="verify-forgot-page">

            <div className="verify-forgot-card">

                <div className="verify-forgot-heading">

                    <h2>Verify your identity</h2>

                    <p>
                        Enter the 6-digit OTP sent to your registered email.
                    </p>

                </div>

                <div className="verify-forgot-divider">
                    <span>✦</span>
                </div>

                <form
                    className="verify-forgot-form"
                    onSubmit={handleSubmit}
                >

                    <div className="form-group">

                        <label htmlFor="forgot-otp">
                            Verification code:
                        </label>

                        <input
                            id="forgot-otp"
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            placeholder="Enter 6-digit OTP"
                            value={otp}
                            onChange={(e) => {
                                const value = e.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 6);

                                setOtp(value);
                            }}
                            required
                        />

                    </div>

                    {errorMessage && (
                        <p className="verify-forgot-error">
                            {errorMessage}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="verify-forgot-button"
                        disabled={loading}
                    >
                        {loading ? "Verifying..." : "Verify OTP"}
                        <span>→</span>
                    </button>

                    {/* Resend OTP */}
                    <div className="resend-otp-section">

                        {canResend ? (

                            <button
                                type="button"
                                className="resend-otp-button"
                                onClick={handleResendOTP}
                            >
                                Resend OTP
                            </button>

                        ) : (

                            <p className="otp-timer">
                                Resend OTP available in{" "}
                                <span>{formatTime(timeLeft)}</span>
                            </p>

                        )}

                    </div>

                </form>

            </div>

        </section>
    );
}

export default VerifyForgotPassword;
