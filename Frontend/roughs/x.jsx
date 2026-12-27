
import { Routes, Route } from "react-router-dom";
import "./App.css";

import Nav from "./components/Nav.jsx";
import SignUp from "./pages/signup.jsx";
import Verify from "./pages/verify.jsx";
import Home from "./pages/home.jsx";
import LogIn from "./pages/logIn.jsx";

import { useState, useEffect } from "react";
import axios from "axios";
import CheckPassword from "./pages/checkPassword.jsx";
import ChangePassword from "./pages/changePassword.jsx";
import ForgotPassword from "./pages/forgotPassword.jsx";
import VerifyForgotPassword from "./pages/verifyForgotPassword.jsx";
import UpdatePassword from "./pages/UpdatePassword.jsx";
import Root from "./pages/root.jsx";
import Document from "./pages/Document.jsx";

import ProtectedRoute from "./components/ProtectComponents.jsx";
import EntryRoute from "./components/EntryRoute.jsx";
import EditDocuments from "./pages/EditDocuments.jsx";
import RecycleBin from "./pages/RecycleBin.jsx";
import Invitation from "./pages/Invitation.jsx";

function App() {

    // const [isAuthenticated, setIsAuthenticated] = useState(false);
    // const [authLoading, setAuthLoading] = useState(true);

    useEffect(() => {

        const checkAuth = async () => {
            try {
                await axios.get(
                    "http://localhost:3000/api/v1/auth/current-user",
                    {
                        withCredentials: true
                    }
                );

                setIsAuthenticated(true);

            } catch (error) {
                setIsAuthenticated(false);

            } finally {
                setAuthLoading(false);
            }
        };

        checkAuth();

    }, []);

    const handleLogin = () => {
        setIsAuthenticated(true);
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
    };

    if (authLoading) {
        return <div>Loading...</div>;
    }

    return (
        <main className="page">

            <Nav
                isAuthenticated={isAuthenticated}
                onLogout={handleLogout}
            />

            <Routes>
                <Route path="/sign-up" element={<SignUp />} />
                <Route path="/verify" element={<Verify />} />

                {/* <Route path="/" element={<Root />} /> */}
                {/* <Route path="/" element={<EntryRoute />} /> */}

                <Route
                    path="/"
                    element={<EntryRoute isAuthenticated={isAuthenticated} />}
                />
                <Route
                    path="/log-in"
                    element={<LogIn onLogin={handleLogin} />}
                />


                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />
                <Route
                    path="/verify-forgot-password"
                    element={<VerifyForgotPassword />}
                />

                <Route
                    path="/update-password"
                    element={<UpdatePassword />}
                />

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                    <Route path="/document/:id" element={<Document />} />
                    {/* <Route path="/home" element={<Home />} /> */}
                    <Route path="/recycle-bin" element={<RecycleBin />} />
                    <Route
                        path="/check-password"
                        // element={<LogIn onLogin={handleLogin} />}
                        element={<CheckPassword />}
                    />
                    <Route
                        path="/change-password"
                        // element={<LogIn onLogin={handleLogin} />}
                        element={<ChangePassword />}
                    />
                    <Route
                        path="/document/update-document/:doc_id"
                        // element={<LogIn onLogin={handleLogin} />}
                        element={<EditDocuments />}
                    />

                    <Route
                        path="/invitations/:token"
                        element={<Invitation />}
                    />

                </Route>
            </Routes>


        </main>
    );
}

export default App;
