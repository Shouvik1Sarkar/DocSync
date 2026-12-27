
import { Link } from "react-router-dom";


function Root() {
    return (
        <main className="landing-page">


            {/* Main Content */}
            <section className="landing-content">

                {/* Left Section */}
                <div className="landing-left">

                    <div className="landing-intro">

                        <span className="eyebrow">
                            ✦ YOUR SPACE. YOUR IDEAS.
                        </span>

                        <h2>
                            Ideas flow better
                            <br />
                            <span>together.</span>
                        </h2>

                        <p>
                            Create, collaborate and bring your
                            ideas to life. All in one place.
                        </p>

                        <div className="landing-actions">

                            <Link
                                to="/sign-up"
                                className="landing-signup"
                            >
                                Create an account
                                <span>→</span>
                            </Link>

                            <Link
                                to="/log-in"
                                className="landing-login"
                            >
                                Login
                            </Link>

                        </div>

                    </div>

                    <div className="landing-footer">
                        <span>✦</span>
                        <p>Write. Sync. Create.</p>
                    </div>

                </div>

                {/* Right Section */}
                <div className="landing-right">

                    {/* YOUR OLD RETRO DESIGN GOES HERE */}

                    <div className="right-placeholder">
                        <div className="placeholder-border">
                            <span>✦</span>
                            <p>Your illustration goes here</p>
                            <span>✦</span>
                        </div>
                    </div>

                </div>

            </section>

        </main>
    );
}

export default Root;
