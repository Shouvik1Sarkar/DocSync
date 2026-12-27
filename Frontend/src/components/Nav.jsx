import axios from "axios";
import { useState } from "react";
import { data, Link, useLocation, useNavigate } from "react-router-dom";

function Nav({ isAuthenticated, onLogout }) {

    const location = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    const isSignupPage = location.pathname === "/sign-up";
    const isLoginPage = location.pathname === "/log-in";
    const navigate = useNavigate();
    async function runLogOut() {
        try {
            const data = await axios.get(
                "http://localhost:3000/api/v1/auth/log-out",

                { withCredentials: true }
            );

            console.log("data", data)

            onLogout();
            navigate("/log-in");

        } catch (error) {
            console.log("---", error.response)
            console.log("---", error.response?.data?.message)
            console.error("Logout failed:", error);
        }
    }



    return (
        <nav className="navbar">

            <div className="brand">

                <div className="brand-icon">
                    <svg viewBox="0 0 48 48" fill="none">
                        <path d="M10 8h19l9 9v23H10z" />
                        <path d="M29 8v10h9M17 26h15M17 32h15" />
                        <path d="M5 13v29h26" />
                    </svg>
                </div>

                <h1>DocSync</h1>

                <span className="brand-divider" />

                <span className="tagline">
                    Sync. Edit. Collaborate.
                </span>

            </div>

            {/* Signup page */}
            {!isAuthenticated && isSignupPage && (
                <Link to="/log-in" className="login-link">
                    Login <span>→</span>
                </Link>
            )}

            {/* Login page */}
            {!isAuthenticated && isLoginPage && (
                <Link to="/sign-up" className="login-link">
                    Sign-up <span>→</span>
                </Link>
            )}

            {/* Logged-in pages */}
            {isAuthenticated && (
                <div className="nav-menu-container">

                    <button
                        className="menu-button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation menu"
                        aria-expanded={menuOpen}
                    >
                        ☰
                    </button>

                    {menuOpen && (
                        <div className="nav-dropdown">

                            <Link
                                to="/settings"
                                onClick={() => setMenuOpen(false)}
                            >
                                Other options
                            </Link>
                            <Link
                                to="/recycle-bin"
                                onClick={() => setMenuOpen(false)}
                            >
                                deactivated docs
                            </Link>


                            <Link
                                to="/check-password"
                                onClick={() => setMenuOpen(false)}
                            >
                                Change Password
                            </Link>

                            <button
                                onClick={() => {
                                    setMenuOpen(false);
                                    runLogOut()
                                    // onLogout();
                                }}
                            >
                                Log-out
                            </button>

                        </div>
                    )}

                </div>
            )}

        </nav>
    );
}

export default Nav;
