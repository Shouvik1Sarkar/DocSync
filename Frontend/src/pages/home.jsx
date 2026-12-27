import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useEffect, useState } from "react";
// import "./App.css";

function Home() {
    const [documents, setDocuments] = useState([]);
    const [showModal, setShowModal] = useState(false);

    const [documentName, setDocumentName] = useState("");
    const [description, setDescription] = useState("");
    const navigate = useNavigate();
    async function openDocument(doc_id) {
        // try {
        //     const data = await axios.get(`http://localhost:3000/api/v1/document/get-doc-by-id/${doc_id}`, {
        //         withCredentials: true
        //     })
        //     console.log("data**********", data)
        // } catch (error) {
        //     console.error("error", error)
        // }

        try {
            console.log("Navigating to:", `/document/${doc_id}`);
            navigate(`/document/${doc_id}`);
            // navigate(`/x`);
        } catch (error) {
            console.error("error", error)
        }
    }

    async function getMyDocuments() {
        try {
            const response = await axios.get(
                "http://localhost:3000/api/v1/document/all-member-docs",
                {
                    withCredentials: true
                }
            );

            console.log("data", response.data);


            console.log("-x-x-x-x-x->", response.data.data)
            console.log("-x-x-x-x-x->", response.data)

            setDocuments(response.data.data);

        } catch (error) {
            console.error(
                "Error getting documents:",
                error.response?.data?.message || error.message
            );
        }
    }

    async function createDocument(e) {
        e.preventDefault();

        if (!documentName.trim()) return;



        try {
            const response = await axios.post(
                "http://localhost:3000/api/v1/document/create-document",
                {
                    document_name: documentName.trim(),
                    description: description.trim()
                },
                {
                    withCredentials: true
                }
            );

            const newDocument = response.data.data;


            setDocuments((prev) => [...prev, newDocument.document]);

            // documents.map((document) => {
            //     console.log("99999999999", document._id)
            // })

            setDocumentName("");
            setDescription("");
            setShowModal(false);

            // window.location.reload();

        } catch (error) {
            console.error(
                "error",
                error.response?.data || error.message
            );
        } finally {

        }
    }

    function closeModal() {
        setShowModal(false);
        setDocumentName("");
        setDescription("");
    }

    useEffect(() => {
        getMyDocuments();
    }, [])

    useEffect(() => {
        console.log("Updated documents:", documents);
    }, [documents]);

    return (
        <div className="home-container">

            <aside className="documents-sidebar">

                <div className="sidebar-heading">
                    <span>Documents</span>
                    <span className="document-count">{documents.length}</span>
                </div>

                <div className="documents-list">
                    {documents.map((document) => (
                        <button
                            className="document-item"
                            key={document._id}
                            onClick={() => {
                                openDocument(document._id)
                                console.log("Opening:", document.document_name)
                                console.log("---", document._id)
                            }}
                        >
                            <span className="document-icon">▤</span>
                            <span className="document-name">

                                {document.document_name}

                            </span>
                        </button>
                    ))}
                </div>

            </aside>

            <main className="home-main">
                <button
                    className="create-document"
                    onClick={() => setShowModal(true)}
                >
                    <span className="plus-icon">+</span>
                    <span className="create-text">
                        create document
                    </span>
                </button>
            </main>

            {showModal && (
                <div
                    className="modal-overlay"
                    onClick={(e) => {
                        closeModal(e)
                    }}
                >
                    <div
                        className="create-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="modal-close"
                            onClick={closeModal}
                            type="button"
                        >
                            &times;
                        </button>

                        <h2>Create Document</h2>

                        <form onSubmit={createDocument}>

                            <div className="modal-field">
                                <label>Document Name</label>
                                <input
                                    type="text"
                                    placeholder="Enter document name"
                                    value={documentName}
                                    onChange={(e) =>
                                        setDocumentName(e.target.value)
                                    }
                                    required
                                    autoFocus
                                />
                            </div>

                            <div className="modal-field">
                                <label>Description</label>
                                <textarea
                                    placeholder="Enter document description..."
                                    value={description}
                                    onChange={(e) =>
                                        setDescription(e.target.value)
                                    }
                                    rows={4}
                                />
                            </div>

                            <button
                                className="modal-create-btn"
                                type="submit"
                            >
                                Create
                            </button>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Home;
