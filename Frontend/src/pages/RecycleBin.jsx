import axios from "axios";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";


function RecycleBin() {
    const [documents, setDocuments] = useState([]);

    const [search, setSearch] = useState("");

    // const filteredDocuments = documents.filter((doc) =>
    //     doc.name.toLowerCase().includes(search.toLowerCase())
    // );

    const [filteredDocuments, setFilteredDocuments] = useState([]);

    async function docs() {
        // e.preventDefault();
        try {
            const response = await axios.get(`http://localhost:3000/api/v1/document/allSoftDeleted`, {
                withCredentials: true,
            });

            setFilteredDocuments(response.data?.data);
            console.log(response.data?.data)
        } catch (error) {
            console.log(error.response.data.message);

        }

    }



    async function restoreDocument(id) {
        setDocuments((prev) => prev.filter((doc) => doc.id !== id));
        console.log("id---> ", id)
        const doc_id = id;
        try {
            const response = await axios.patch(`http://localhost:3000/api/v1/document/recover/${doc_id}`, {},
                {
                    withCredentials: true
                }
            )
            // console.log("---> |||", response)
            // console.log("---> |||", response.data)
            // console.log("---> |||", response.data?.data)


        } catch (error) {
            // console.log("bbbbbbbbbb");
            // console.log(error);
            console.log(error.response.data);

        }

        window.location.reload();

    }

    async function permanentlyDelete(id) {
        // if (!window.confirm("Permanently delete this document?")) return;

        const doc_id = id;
        try {
            const response = await axios.delete(`http://localhost:3000/api/v1/document/parmanent-delete/${doc_id}`, {
                withCredentials: true
            })

            console.log("---> ", response.data.data);
            navigate(`/`)
        } catch (error) {
            console.error(
                "Save failed:",
                error.response?.data?.message || error.message
            );
        }
    }

    function emptyBin() {
        if (!window.confirm("Permanently delete all documents?")) return;

        setDocuments([]);
    }
    useEffect(() => {
        docs();
    }, [])

    return (
        <main className="recycle-page">

            <header className="recycle-header">
                <div className="recycle-brand">
                    <div className="recycle-logo">♲</div>

                    <div>
                        <h1>Recycle Bin</h1>
                        <p>Manage your deleted documents</p>
                    </div>
                </div>

                <Link to="/" className="back-link">
                    ← Back to Documents
                </Link>
            </header>

            <section className="recycle-container">

                <div className="recycle-heading">
                    <div>
                        <h2>Deleted Documents</h2>
                        <p>
                            Documents in the bin can be restored or permanently
                            deleted.
                        </p>
                    </div>

                    <button
                        className="empty-bin-btn"
                        onClick={emptyBin}
                        disabled={documents.length === 0}
                    >
                        Empty Recycle Bin
                    </button>
                </div>

                <div className="recycle-stats">

                    <div className="stat-card">
                        <span>Total deleted documents</span>
                        <h3>{documents.length}</h3>
                    </div>

                    <div className="stat-card">
                        <span>Storage status</span>
                        <h3>In Recycle Bin</h3>
                    </div>

                </div>

                <div className="recycle-search">
                    <span>⌕</span>
                    <input
                        type="text"
                        placeholder="Search deleted documents..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="recycle-list">

                    <div className="recycle-list-header">
                        <span>Document</span>
                        <span>Deleted on</span>
                        <span>Actions</span>
                    </div>

                    {filteredDocuments.length > 0 ? (
                        filteredDocuments.map((doc) => (
                            <div className="recycle-row" key={doc.id}>

                                <div className="document-info">
                                    <div className="document-icon">▤</div>

                                    <div className="document-text">
                                        <h3>{doc.document_name
                                        }</h3>
                                        <p>{doc.description}</p>
                                    </div>
                                </div>

                                <span className="deleted-date">
                                    {doc.deleted_at}
                                </span>

                                <div className="document-actions">
                                    <button
                                        className="restore-btn"
                                        onClick={() => restoreDocument(doc.id)}
                                    >
                                        Restore
                                    </button>

                                    <button
                                        className="delete-btn"
                                        onClick={() => permanentlyDelete(doc.id)}
                                    >
                                        Delete
                                    </button>
                                </div>

                            </div>
                        ))
                    ) : (
                        <div className="empty-state">
                            <div className="empty-icon">♲</div>
                            <h3>Recycle Bin is empty</h3>
                            <p>
                                {search
                                    ? "No documents match your search."
                                    : "Deleted documents will appear here."}
                            </p>
                        </div>
                    )}

                </div>

                <p className="recycle-note">
                    Note: Permanently deleted documents cannot be recovered.
                </p>

            </section>
        </main>
    );
}

export default RecycleBin;