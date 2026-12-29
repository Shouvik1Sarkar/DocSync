import { io } from "socket.io-client";

import * as Y from "yjs";
import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState, useMemo } from "react";
import axios from "axios";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { SocketIOProvider } from "y-socket.io";
import Collaboration from "@tiptap/extension-collaboration";

import { useAuth } from "../context/AuthContext.jsx";

function Document() {
    const { user } = useAuth();

    const navigate = useNavigate();
    const { id } = useParams();

    const [document, setDocument] = useState(null);
    const [error, setError] = useState("");

    const [showDescription, setShowDescription] = useState(true);
    const [showCurrentMembers, setShowCurrentMembers] = useState(true);
    const [showMembers, setShowMembers] = useState(true);
    const [allMembers, setAllMembers] = useState([]);
    const [showMenu, setShowMenu] = useState(false);


    const [showInviteModal, setShowInviteModal] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteLoading, setInviteLoading] = useState(false);
    const [inviteError, setInviteError] = useState("");
    const [inviteSuccess, setInviteSuccess] = useState("");

    const [documentUsers, setDocumentUsers] = useState([]);

    const [activeMemberMenu, setActiveMemberMenu] = useState(null);


    const currentMember = allMembers.find(
        member => String(member.userId?._id) === String(user?._id)
    );

    const isOwner = currentMember?.role === "owner";

    // Create one Yjs document for this document ID
    const ydoc = useMemo(() => new Y.Doc(), [id]);

    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                undoRedo: false,
            }),
            Collaboration.configure({
                document: ydoc,
            }),
        ],
        editable: true,
    }, [ydoc]);


    //     useEffect(() => {

    //         const socket = io("http://localhost:3000/presence", {
    //             withCredentials: true
    //         });

    //         socket.on("connect", () => {
    //             console.log("xxxxxxxxxxxxx")
    //             console.log("Joining document:", id);
    //             console.log("Presence connected:", socket.id);

    //             socket.emit("join_document_presence", {
    //                 docId: id
    //             });

    //         });

    //         socket.on("document_users", (users) => {

    //             console.log("Currently connected:", users);

    //             setDocumentUsers(users);

    //         });

    //         socket.on("document_members", (members) => {
    //     console.log("Updated document members:", members);

    //     setAllMembers(members);
    // });

    //         socket.on("presence_error", (error) => {
    //             console.error("Presence error:", error.message);
    //         });

    //         socket.on("connect_error", (error) => {
    //             console.error("Socket connection error:", error.message);
    //         });

    //         return () => {

    //             socket.emit("leave_document_presence", {
    //                 docId: id
    //             });

    //             socket.disconnect();

    //         };

    //     }, [id]);

    // Connect this Yjs document to the backend


    useEffect(() => {

        const socket = io("http://localhost:3000/presence", {
            withCredentials: true
        });

        socket.on("connect", () => {

            console.log("Presence connected:", socket.id);

            socket.emit("join_document_presence", {
                docId: id
            });

        });

        // ONLINE USERS
        socket.on("document_users", (users) => {

            console.log("Currently connected:", users);

            setDocumentUsers(users);

        });

        // ALL DOCUMENT MEMBERS
        socket.on("document_members", (members) => {

            console.log("Updated document members:", members);

            setAllMembers(members);

        });

        socket.on("presence_error", (error) => {
            console.error("Presence error:", error.message);

        });

        socket.on("connect_error", (error) => {
            console.error("Socket connection error:", error.message);

        });

        return () => {

            socket.emit("leave_document_presence", {
                docId: id
            });

            socket.disconnect();

        };

    }, [id]);



    useEffect(() => {
        const provider = new SocketIOProvider(
            "http://localhost:3000",
            id,
            ydoc,
            {
                autoConnect: true,

            },
            { withCredentials: true }
        );

        provider.on("status", ({ status }) => {
            console.log("Collaboration status:", status);
        });


        provider.on("connection-error", (error) => {
            console.error("Yjs rejected:", error.message);
        });
        return () => {
            provider.disconnect();
        };
    }, [id, ydoc]);

    // Connect Tiptap to Yjs


    // useEffect(() => {
    //     if (document && editor) {
    //         editor.commands.setContent(
    //             document.document_data || ""
    //         );
    //     }
    // }, [document, editor]);

    async function getDocument() {
        try {
            setError("");
            const response = await axios.get(
                `http://localhost:3000/api/v1/document/get-doc-by-id/${id}`,
                { withCredentials: true }
            );

            console.log("----|||||", response)

            setDocument(response.data?.data?.responseData);
            setAllMembers(response.data?.data?.documentMembers);

            console.log("===", allMembers)
            console.log(allMembers.length)
            console.log("---", allMembers.role)


        } catch (error) {
            console.log("errorccccccccccccccccccccccc")
            console.log("errorccccccccccccccccccccccc", error)
            console.error(
                "Error fetching document:",
                error.response?.data?.message || error.message
            );

            setError(
                error.response?.data?.message || "Unable to load document."
            );
        }
    }


    async function saveText() {
        const doc_id = id;

        try {
            const content = editor.getHTML();

            const response = await axios.post(
                `http://localhost:3000/api/v1/document/save-document/${doc_id}`,
                {
                    content: content
                },
                { withCredentials: true }
            );

            console.log("Document saved:", response.data);

        } catch (error) {
            console.error(
                "Save failed:",
                error.response?.data?.message || error.message
            );
        }
    }

    async function updateDocument(e) {
        e.preventDefault();

        navigate(`/document/update-document/${id}`)

    }


    async function leaveDocument(e) {
        e.preventDefault();

        const doc_id = id;

        try {
            const response = await axios.post(`http://localhost:3000/api/v1/document/leave/${doc_id}`, {}, {
                withCredentials: true
            })
            navigate("/");
        } catch (error) {
            console.error("error", console.error);

        }
    }

    async function DeleteDocument(e) {
        e.preventDefault();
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

    async function DeactivateDocument(e) {
        e.preventDefault();
        const doc_id = id;

        try {
            const response = await axios.delete(`http://localhost:3000/api/v1/document/delete/${doc_id}`, {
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

    async function InviteCollaborator(e) {
        e.preventDefault();

        setInviteError("");
        setInviteSuccess("");
        setInviteEmail("");

        setShowInviteModal(true);
    }

    async function SendInvitation(e) {
        e.preventDefault();

        if (!inviteEmail.trim()) {
            setInviteError("Please enter an email.");
            return;
        }

        try {
            setInviteLoading(true);
            setInviteError("");
            setInviteSuccess("");

            const response = await axios.post(
                `http://localhost:3000/api/v1/document/invite-collaborator/${id}`,
                {
                    email: inviteEmail.trim(),
                    role: "editor"
                },
                {
                    withCredentials: true
                }
            );

            setInviteSuccess(response.data.message || "Invitation sent successfully!");

            setInviteEmail("");

        } catch (error) {

            setInviteError(
                error.response?.data?.message || "Failed to send invitation."
            );

        } finally {
            setInviteLoading(false);
        }
    }

    async function removeCollaborator(collaboratorId) {
        const doc_id = id;
        console.log("xxxxxxxxxxxx", collaboratorId)
        console.log("ALL MEMBERSxxxxxxxxxxxx", allMembers)

        try {
            const response = await axios.post(
                `http://localhost:3000/api/v1/document/remove-collaborator/${doc_id}/${collaboratorId}`,
                {

                },
                {
                    withCredentials: true
                }
            );

            console.log("---response---", response)

            if (response.status === 200) {
                setAllMembers((prev) =>
                    prev.filter(
                        (member) => member.userId?._id !== collaboratorId
                    )
                );

                console.log(response.data.message);
            }

        } catch (error) {
            console.error(
                "Failed to remove collaborator:",
                error.response?.data?.message || error.message
            );
        }
    }

    useEffect(() => {
        getDocument();
    }, [id]);

    // if (!error) {
    //     console.log("error: not not")
    // }
    // if (error) {
    //     console.log("error: ", error)
    // }
    if (error) return <div className="document-error"> {error} </div>;
    if (!document) return <div className="document-loading">Loading document...</div>;

    // Adapt these to your actual API response fields.
    // const currentMembers = document.currentlyMembers || [];
    const members = document.members || [];

    return (
        <div className="document-workspace">

            {/* SIDEBAR */}
            <aside className="document-sidebar">

                {/* SIDEBAR MENU */}
                <div className="sidebar-menu-container">

                    <button
                        className="sidebar-menu-button"
                        onClick={() => setShowMenu(!showMenu)}
                        aria-label="Open document menu"
                    >
                        <span></span>
                        <span></span>
                        <span></span>
                    </button>

                    {showMenu && (
                        <div className="sidebar-dropdown">

                            {isOwner && (<>
                                <button
                                    onClick={(e) => {
                                        setShowMenu(false);
                                        updateDocument(e)
                                    }}
                                >
                                    Update Document
                                </button>

                                <button
                                    onClick={(e) => {
                                        setShowMenu(false);
                                        DeactivateDocument(e)
                                    }}
                                >
                                    Deactivate Document
                                </button>
                                <button
                                    onClick={(e) => {
                                        setShowMenu(false);
                                        // updateDocument(e)
                                        DeleteDocument(e)
                                    }}
                                >
                                    Delete Document
                                </button>
                                <button
                                    onClick={(e) => {
                                        setShowMenu(false);
                                        InviteCollaborator(e);
                                    }}
                                >
                                    invite Collaborator
                                </button></>
                            )}

                            {!isOwner && (<button
                                onClick={(e) => {
                                    setShowMenu(false);
                                    leaveDocument(e);
                                }}
                            >
                                leave document
                            </button>)}


                        </div>
                    )}

                </div>


                {/* INVITE COLLABORATOR MODAL */}

                {showInviteModal && (
                    <div className="invite-modal-overlay">

                        <div className="invite-modal">

                            <button
                                className="invite-modal-close"
                                onClick={() => setShowInviteModal(false)}
                                type="button"
                            >
                                ×
                            </button>

                            <form onSubmit={SendInvitation}>

                                <label htmlFor="invite-email">
                                    Email
                                </label>

                                <input
                                    id="invite-email"
                                    type="email"
                                    placeholder="Enter collaborator's email"
                                    value={inviteEmail}
                                    onChange={(e) => setInviteEmail(e.target.value)}
                                    required
                                />

                                {inviteError && (
                                    <p className="invite-error">
                                        {inviteError}
                                    </p>
                                )}

                                {inviteSuccess && (
                                    <p className="invite-success">
                                        {inviteSuccess}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    className="invite-send-button"
                                    disabled={inviteLoading}
                                >
                                    {inviteLoading ? "Sending..." : "Send"}
                                </button>

                            </form>

                        </div>

                    </div>
                )}

                {/* DOCUMENT DETAILS */}
                <div className="document-details">

                    <h1 className="document-title">
                        {document.document_name}
                    </h1>

                    <div className="description-section">

                        <button
                            className="collapse-heading description-heading"
                            onClick={() => setShowDescription(!showDescription)}
                        >
                            <span className={`collapse-arrow ${showDescription ? "open" : ""}`}>
                                ›
                            </span>
                            <span>Description</span>
                        </button>

                        {showDescription && (
                            <p className="document-description">
                                {document.description || "No description available."}
                            </p>
                        )}

                    </div>

                </div>


                {/* CURRENTLY ONLINE */}
                <section className="sidebar-section">

                    <button
                        className="collapse-heading"
                        onClick={() => setShowCurrentMembers(!showCurrentMembers)}
                    >
                        <span className={`collapse-arrow ${showCurrentMembers ? "open" : ""}`}>
                            ›
                        </span>

                        <span>Currently Online</span>
                    </button>

                    {showCurrentMembers && (
                        <div className="sidebar-member-list">

                            {documentUsers.length > 0 ? (

                                documentUsers.map((member) => (

                                    <div
                                        className="sidebar-member"
                                        key={member._id}
                                    >

                                        <span className="member-name">
                                            {member.fullName || member.username}
                                        </span>

                                        <span className="member-role">
                                            <span className="online-indicator"></span>
                                            Online
                                        </span>

                                    </div>

                                ))

                            ) : (

                                <p className="empty-members">
                                    Nobody is currently connected.
                                </p>

                            )}

                        </div>
                    )}

                </section>


                {/* ALL MEMBERS */}
                <section className="sidebar-section">

                    <button
                        className="collapse-heading"
                        onClick={() => setShowMembers(!showMembers)}
                    >
                        <span className={`collapse-arrow ${showMembers ? "open" : ""}`}>
                            ›
                        </span>

                        <span>Members</span>
                    </button>

                    {showMembers && (
                        <div className="sidebar-member-list">

                            {allMembers.length > 0 ? (

                                allMembers.map((member) => (

                                    <div
                                        className="sidebar-member"
                                        key={member._id}
                                    >

                                        <span className="member-name">
                                            {member.userId?.fullName || member.userId?.username}
                                        </span>

                                        <span className="member-role">
                                            {member.role}
                                        </span>

                                        {/* Hide menu for document owner */}
                                        {member.role !== "owner" && (
                                            <div className="member-actions">

                                                {isOwner && (<button
                                                    className="member-menu-button"
                                                    onClick={() => {
                                                        setActiveMemberMenu(
                                                            activeMemberMenu === member.userId?._id
                                                                ? null
                                                                : member.userId?._id
                                                        );
                                                    }}
                                                >
                                                    ⋮
                                                </button>)}

                                                {activeMemberMenu === member.userId?._id && (
                                                    <div className="member-dropdown">

                                                        <button
                                                            className="remove-member-option"
                                                            onClick={() => {
                                                                removeCollaborator(member.userId?._id);
                                                                setActiveMemberMenu(null);
                                                            }}
                                                        >
                                                            Remove collaborator
                                                        </button>

                                                    </div>
                                                )}

                                            </div>
                                        )}

                                    </div>

                                ))

                            ) : (

                                <p className="empty-members">
                                    No members found.
                                </p>

                            )}

                        </div>
                    )}

                </section>

            </aside>


            {/* EDITOR */}

            {/* {error && (
                <div className="error-message">
                    {error}
                </div>
            )} */}
            <main className="document-main">

                <div
                    className="document-editor"
                    onClick={() => editor?.commands.focus()}
                >
                    {/* EDITOR */}
                    <div className="editor-header">
                        <button
                            onClick={() => {
                                saveText()
                            }}
                            className="save-button">
                            Save
                        </button>
                    </div>
                    <EditorContent editor={editor} className="tiptap-editor" />
                </div>

            </main >

            {/* EDITOR */}



        </div >
    );
}

export default Document;
