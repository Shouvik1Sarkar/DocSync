
import { Routes, Route } from "react-router-dom";
import "./App.css";

import Nav from "./components/Nav.jsx";
import SignUp from "./pages/signup.jsx";
import Verify from "./pages/verify.jsx";
import Home from "./pages/home.jsx";
import LogIn from "./pages/logIn.jsx";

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

import { useAuth } from "./context/AuthContext.jsx";

function App() {

  const { user, loading, logout } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <main className="page">

      <Nav
        isAuthenticated={!!user}
        onLogout={logout}
      />

      <Routes>
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/verify" element={<Verify />} />

        {/* <Route path="/" element={<Root />} /> */}
        {/* <Route path="/" element={<EntryRoute />} /> */}

        <Route
          path="/"
          element={<EntryRoute isAuthenticated={!!user} />}
        />

        <Route
          path="/log-in"
          element={<LogIn />}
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
            element={<CheckPassword />}
          />

          <Route
            path="/change-password"
            element={<ChangePassword />}
          />

          <Route
            path="/document/update-document/:doc_id"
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
