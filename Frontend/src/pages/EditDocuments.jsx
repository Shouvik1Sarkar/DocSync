
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";


function EditDocuments() {
    const { doc_id } = useParams();

    const navigate = useNavigate();

    const [document, setDocument] = useState({
        document_name: "",
        description: ""
    });

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        async function getDocument() {
            try {
                const response = await axios.get(
                    `http://localhost:3000/api/v1/document/get-doc-by-id/${doc_id}`,
                    { withCredentials: true }
                );
                console.log("response", response.data.data.responseData
                )
                const doc = response.data.data.responseData
                    ;

                setDocument({
                    document_name: doc.document_name || "",
                    description: doc.description || ""
                });

                console.log("document.document_name---", document)
                console.log("document.document_name", doc.document_name)

            } catch (error) {
                setError("Unable to load document details.");
            } finally {
                setLoading(false);
            }
        }

        getDocument();
    }, [doc_id]);

    function handleChange(e) {
        const { name, value } = e.target;

        setDocument(prev => ({
            ...prev,
            [name]: value
        }));
    }

    async function handleUpdate(e) {
        e.preventDefault();

        try {
            setUpdating(true);
            setError("");

            // Replace this URL/method with your actual update endpoint.
            const a = await axios.patch(
                `http://localhost:3000/api/v1/document/update-document/${doc_id}`,
                {
                    document_name: document.document_name,
                    description: document.description
                },
                { withCredentials: true }
            );

            console.log("update", a)

            navigate(`/document/${doc_id}`);

        } catch (error) {
            console.log("mmmmm", error)
            console.log("xxxxx", error.response)
            // console.log(error.respons.data)
            setError(
                error.response?.data?.message ||
                "Unable to update document."
            );
        } finally {
            setUpdating(false);
        }
    }

    if (loading) {
        return <div className="edit-loading">Loading document...</div>;
    }

    return (
        <div className="edit-page">
            <div className="edit-card">

                <button
                    className="edit-back"
                    onClick={() => navigate(`/document/${id}`)}
                    aria-label="Go back"
                >
                    ×
                </button>

                <div className="edit-heading">
                    <span className="edit-eyebrow">DOCUMENT SETTINGS</span>
                    <h1>Edit Document</h1>
                    <p>Make changes to your document details.</p>
                </div>

                <form onSubmit={handleUpdate}>

                    <div className="edit-field">
                        <label htmlFor="document_name">
                            Document Name
                        </label>

                        <input
                            type="text"
                            id="document_name"
                            name="document_name"
                            value={document.document_name}
                            onChange={handleChange}
                            placeholder="Enter document name"
                            maxLength={100}
                            required
                        />
                    </div>

                    <div className="edit-field">
                        <label htmlFor="description">
                            Description
                        </label>

                        <textarea
                            id="description"
                            name="description"
                            value={document.description}
                            onChange={handleChange}
                            placeholder="Enter document description"
                            rows={5}
                        />
                    </div>

                    {error && (
                        <p className="edit-error">{error}</p>
                    )}

                    <div className="edit-actions">
                        <button
                            type="button"
                            className="edit-cancel"
                            onClick={() => navigate(`/document/${id}`)}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="edit-submit"
                            disabled={updating}
                        >
                            {updating ? "Updating..." : "Save Changes"}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
}

export default EditDocuments;
