import { Server } from "socket.io";

const configureSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true
        }
    });

    return io;
};

export default configureSocket;