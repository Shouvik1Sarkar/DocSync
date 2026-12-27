
import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

function Invitation() {

    const { token } = useParams();
    const navigate = useNavigate();

    const hasProcessed = useRef(false);
    const [message, setMessage] = useState("Processing your invitation...");

    useEffect(() => {

        if (hasProcessed.current) return;

        hasProcessed.current = true;

        async function acceptInvitation() {

            try {

                const response = await axios.post(
                    "http://localhost:3000/api/v1/document/respond",
                    {
                        token,
                        decision: "accept"
                    },
                    {
                        withCredentials: true
                    }
                );

                setMessage(
                    response.data.message || "Invitation accepted!"
                );

                setTimeout(() => {
                    navigate("/home");
                }, 1500);

            } catch (error) {

                if (error.response?.status === 401) {
                    navigate("/log-in", {
                        state: { from: `/invitations/${token}` }
                    });
                    return;
                }

                console.log("error.response?.data?.message", error.response)

                setMessage(
                    error.response?.data?.message ||
                    "Unable to process invitation."
                );
            }
        }

        acceptInvitation();

    }, [token, navigate]);

    return <p>{message}</p>;
}

export default Invitation;
