const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db"); // We need to create this or inline it
const userRoutes = require("./routes/userRoutes"); // Placeholder
const chatRoutes = require("./routes/chatRoutes"); // Placeholder
const messageRoutes = require("./routes/messageRoutes"); // Placeholder
const { notFound, errorHandler } = require("./middleware/errorMiddleware"); // Placeholder
const socketHandlers = require("./socketHandlers");
const cors = require("cors"); // Import cors

dotenv.config();

connectDB();


const app = express();
app.use(express.json()); // to accept json data
app.use(cors({ origin: "*" })); // Enable CORS for development

app.get("/", (req, res) => {
    res.send("API is Running Successfully");
});

// Routes
app.use("/api/user", require("./routes/userRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));
app.use("/api/message", require("./routes/messageRoutes"));

// Error Handling
app.use((req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    res.status(404);
    next(error);
});

app.use((err, req, res, next) => {
    const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
    res.status(statusCode);
    res.json({
        message: err.message,
        stack: process.env.NODE_ENV === "production" ? null : err.stack,
    });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(
    PORT,
    console.log(`Server running on PORT ${PORT}...`)
);

const io = require("socket.io")(server, {
    pingTimeout: 60000,
    cors: {
        origin: "http://localhost:3000",
        // credentials: true,
    },
});

socketHandlers(io);
