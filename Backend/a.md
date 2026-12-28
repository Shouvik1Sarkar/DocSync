Controller	Responsibility
createDocument	Create a new document
getAllDocuments	Get documents owned by or shared with the user
getDocumentById	Fetch a particular document
updateDocument	Update document metadata (title, description)
deleteDocument	Delete a document
duplicateDocument	Create a copy of an existing document
renameDocument	Rename a document
getDocumentHistory	Retrieve document version history
restoreDocumentVersion	Restore an earlier version
getDocumentCollaborators	Get users who have access
addCollaborator	Invite another user
removeCollaborator	Remove a collaborator
updateCollaboratorRole	Change editor/viewer permissions
leaveDocument	Remove yourself from a shared document

2. Real-time collaboration
These should primarily be Socket.IO events, not REST controllers.
Event	Responsibility
join_document	Join a document's collaboration room
leave_document	Leave the room
document_update	Broadcast document changes
document_operation	Transmit editing operations
document_sync	Synchronize document state
get_online_users	Get currently connected collaborators
cursor_update	Broadcast cursor position
selection_update	Broadcast text selection
start_writing	Notify others that someone is editing
stop_writing	Notify others that someone stopped editing
