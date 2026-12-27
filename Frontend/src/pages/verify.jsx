
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
function Verify() {
    const navigate = useNavigate();
    const [otp, setOtp] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();
        setErrorMessage("")

        // Call your OTP verification API here

        try {
            const data = await axios.post("http://localhost:3000/api/v1/auth/verify", {
                otp
            }, {
                withCredentials: true,
            })
            console.log("===", data)
            console.log("OTP:", otp);

            navigate("/")

        } catch (error) {
            console.log("||||||?===", error.response?.data?.message)
            setErrorMessage(
                error.response?.data?.message || "Registration failed."
            );

            setTimeout(() => {
                setErrorMessage("")
            }, 2000)
        }
    };

    const handleResend = () => {
        // Call your resend verification API here
        console.log("Resend OTP");
    };

    return (
        <section className="page-parent-container">
            {errorMessage && (
                <div className="absolute top-20 left-1/2 z-50 w-[90%] max-w-md -translate-x-1/2 rounded-lg border-2 border-red-400/40 bg-[#602825] px-6 py-4 text-center shadow-xl shadow-red-950/30">
                    <p className="text-sm font-semibold text-red-100">{errorMessage}</p>
                </div>
            )}
            {/* Left: Verification Form */}

            {/* Left: Verification Form */}
            <div className="verification-section">

                <div className="verification-heading">
                    <h2>Verify your email</h2>
                    <p>We've sent a verification code to your email.</p>
                </div>

                <div className="verification-divider">
                    <span>✦</span>
                </div>

                <form
                    className="verification-form"
                    onSubmit={handleSubmit}
                >
                    <div className="verification-field">
                        <label htmlFor="otp">Verification code:</label>

                        <input
                            id="otp"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            placeholder="Enter your 6-digit code"
                            value={otp}
                            onChange={(e) =>
                                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                            }
                            maxLength={6}
                            required
                        />

                        <small>
                            Please check your inbox and spam folder.
                        </small>
                    </div>

                    <button
                        type="submit"
                        className="verification-button"
                        disabled={otp.length !== 6}
                    >
                        <span>✦</span>
                        Verify email
                        <span className="verification-arrow">→</span>
                    </button>
                </form>

                <div className="verification-resend">
                    <p>Didn't receive the code?</p>
                    <button type="button" onClick={handleResend}>
                        Resend OTP
                    </button>
                </div>

                <div className="verification-bottom">
                    <span />
                    <p>Your ideas await</p>
                    <span />
                </div>

                <p className="verification-note">
                    ✦ Your account is just one step away.
                </p>

            </div>


            {/* Right: Keep your existing illustration here */}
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
    );
}

export default Verify;
