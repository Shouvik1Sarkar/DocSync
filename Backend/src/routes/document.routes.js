import express from "express";

import logInAuth from "../middleware/authCheck.middleware.js";
import { allSoftDeleted, createDocument, duplicateDocument, getAllDocumentsCreatedByUser, getAllMembershipDocuments, getDocumentById, getDocumentCollaborators, inviteSpecificCollaborator, leaveDocument, permanentlyDeleteDocument, recover_doc, removeCollaborator, respondToInvitation, saveDocument, softDelete, updateDocument } from "../controllers/document.controllers.js";

const documentRoute = express.Router();

documentRoute.post("/create-document", logInAuth, createDocument);

documentRoute.get("/all-docs-created-by-me", logInAuth, getAllDocumentsCreatedByUser);

documentRoute.get("/all-member-docs", logInAuth, getAllMembershipDocuments);

documentRoute.get("/get-doc-by-id/:doc_id", logInAuth, getDocumentById);
documentRoute.patch("/update-document/:doc_id", logInAuth, updateDocument);

documentRoute.delete("/parmanent-delete/:doc_id", logInAuth, permanentlyDeleteDocument);

documentRoute.delete("/delete/:doc_id", logInAuth, softDelete);
documentRoute.get("/allSoftDeleted", logInAuth, allSoftDeleted);
documentRoute.patch("/recover/:doc_id", logInAuth, recover_doc);

// documentRoute.get("/recover/:doc_id", logInAuth, recover_doc)

documentRoute.post("/duplicate-document/:doc_id", logInAuth, duplicateDocument);
documentRoute.get("/document-collaborators/:doc_id", logInAuth, getDocumentCollaborators);

documentRoute.post("/save-document/:doc_id", logInAuth, saveDocument);

// documentRoute.post("/add-collaborator/:doc_id", logInAuth, addCollaborator);

documentRoute.post("/invite-collaborator/:doc_id", logInAuth, inviteSpecificCollaborator);
documentRoute.post("/respond", logInAuth, respondToInvitation);

documentRoute.post("/remove-collaborator/:doc_id/:collaboratorId", logInAuth, removeCollaborator);

documentRoute.post("/leave/:doc_id", logInAuth, leaveDocument);

export default documentRoute;