import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import Root from "../pages/root.jsx";
import Home from "../pages/home.jsx";

const EntryRoute = ({ isAuthenticated }) => {
    return isAuthenticated ? <Home /> : <Root />;
};

export default EntryRoute;