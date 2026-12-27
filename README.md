# DocSync

### Real-Time Collaborative Document Editor

**Write together. Stay synchronized.**

DocSync is a real-time collaborative document editing platform that allows multiple users to create, manage, and edit documents together. It provides synchronized editing, role-based access control, secure authentication, and persistent document storage.

Built with React, Node.js, MongoDB, Socket.IO, and Yjs, DocSync focuses on reliable real-time collaboration and backend-driven document management.

---

## Features

- **Real-Time Collaboration:** Multiple users can edit the same document simultaneously, with changes synchronized across connected clients.
- **Conflict-Free Synchronization:** Uses Yjs to maintain consistent shared document state during concurrent editing.
- **Document Management:** Create, retrieve, update, and manage documents.
- **Role-Based Access Control:** Supports Owner, Editor, and Viewer permissions.
- **Document Membership:** Manage document collaborators and control their access.
- **Authentication:** Secure user registration, email verification, and login.
- **Token-Based Authentication:** JWT-based authentication using HTTP-only cookies.
- **Document Persistence:** Stores document state in MongoDB for retrieval and continued editing.
- **Collaborative Sessions:** Uses Socket.IO and y-socket.io for real-time communication.
- **Structured Logging:** Uses Pino for application and HTTP request logging.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4, CSS |
| Rich Text Editor | Tiptap |
| Collaboration | Yjs, y-socket.io |
| Real-Time Communication | Socket.IO |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Email | Nodemailer, Resend |
| Background Jobs | BullMQ, Redis |
| Logging | Pino, pino-http |
| HTTP Client | Axios |

## Architecture

DocSync follows a client-server architecture with separate frontend and backend applications.

```text
                 ┌──────────────────────┐
                 │     React Client     │
                 │                      │
                 │  Tiptap Editor       │
                 │  Yjs Document        │
                 │  Socket.IO Client   │
                 └──────────┬───────────┘
                            │
                  HTTP / WebSocket
                            │
                 ┌──────────▼───────────┐
                 │    Express Server   │
                 │                      │
                 │  Authentication     │
                 │  Document APIs      │
                 │  Access Control     │
                 │  Socket.IO Server   │
                 └───────┬──────┬──────┘
                         │      │
                 ┌───────▼──┐ ┌─▼──────────┐
                 │ MongoDB  │ │   Redis    │
                 │          │ │            │
                 │ Users    │ │ Background │
                 │ Documents│ │ Job Queue  │
                 │ Members  │ │            │
                 └──────────┘ └────────────┘
```

### Real-Time Collaboration

DocSync uses Yjs to represent the editor's shared document state.

The collaboration layer uses y-socket.io to synchronize Yjs updates between connected clients through Socket.IO.

This allows multiple collaborators to work on the same document without relying on traditional full-document updates for every editing operation.

### Access Control

Each document has associated membership records that determine what collaborators can do.

| Role | Permissions |
|---|---|
| Owner | Full document management and membership control |
| Editor | Read and modify document content |
| Viewer | Read-only document access |

Access permissions are enforced by the backend rather than relying exclusively on frontend visibility.

## Project Structure

```text
DocSync/
│
├── Backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middlewares/
│   ├── utils/
│   ├── config/
│   ├── index.js
│   └── package.json
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── assets/
│   │   └── ...
│   ├── index.html
│   └── package.json
│
└── README.md
```

*Directory names are illustrative; adjust them to match the actual repository.*

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- MongoDB
- Redis (if running the background job infrastructure)

### 1. Clone the Repository

```bash
git clone https://github.com/Shouvik1Sarkar/DocSync.git

cd DocSync
```

### 2. Backend Setup

```bash
cd Backend

npm install
```

Create a `.env` file inside the Backend directory and configure your environment variables.

```env
PORT=3000

MONGODB_URI=your_mongodb_connection_string

ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret

RESEND_API_KEY=your_resend_api_key
```

Additional environment variables may be required depending on your backend configuration, including frontend origin, token expiry, email sender, and Redis connection settings.

Start the backend development server:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Frontend

npm install
```

Configure the backend API URL using your frontend environment configuration.

Start the frontend:

```bash
npm run dev
```

The Vite development server will provide the local application URL in the terminal.

## Security

DocSync implements several security-related mechanisms:

- Password hashing using bcrypt.
- JWT-based authentication.
- HTTP-only authentication cookies.
- Email verification during registration.
- Backend-side authentication and authorization.
- Role-based document access restrictions.
- Separation of document data and membership information.

## Engineering Highlights

Some of the core engineering concepts explored in this project include:

- Real-time collaborative state synchronization using Yjs.
- WebSocket communication using Socket.IO.
- Shared document state management.
- REST API design with Express.
- MongoDB schema design and relational-style membership management.
- Authentication and authorization middleware.
- Role-based resource access control.
- Structured application logging.

## Future Improvements

- Automated backend and frontend testing.
- Improved collaboration presence and cursor awareness.
- Document version history and restoration.
- Production deployment and infrastructure optimization.
- Enhanced monitoring and error tracking.

## Author

**Shouvik Sarkar**

- GitHub: [@Shouvik1Sarkar](https://github.com/Shouvik1Sarkar)

---

*DocSync — Built to explore real-time systems, collaborative editing, and scalable backend architecture.*