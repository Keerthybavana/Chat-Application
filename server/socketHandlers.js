const Message = require("./models/Message");
const User = require("./models/User");
const Chat = require("./models/Chat");

module.exports = (io) => {
    io.on("connection", (socket) => {
        console.log("Connected to socket.io");

        socket.on("setup", (userData) => {
            socket.join(userData._id);
            socket.emit("connected");
            // Set user online
            User.findByIdAndUpdate(userData._id, { isOnline: true }).exec();
        });

        socket.on("join_chat", (room) => {
            socket.join(room);
            console.log("User Joined Room: " + room);
        });

        socket.on("typing", (room) => socket.in(room).emit("typing"));
        socket.on("stop_typing", (room) => socket.in(room).emit("stop_typing"));

        socket.on("new_message", async (newMessageRecieved) => {
            var chat = newMessageRecieved.chat;

            if (!chat.users) return console.log("chat.users not defined");

            chat.users.forEach((user) => {
                if (user._id == newMessageRecieved.sender._id) return;
                socket.in(user._id).emit("message_received", newMessageRecieved);
            });
        });

        socket.on("read_message", async ({ messageId, userId, chatId }) => {
            try {
                await Message.findByIdAndUpdate(messageId, { $addToSet: { readBy: userId } });
                socket.in(chatId).emit("message_read_update", { messageId, userId });
            } catch (error) {
                console.error("Error updating read receipt:", error);
            }
        });

        socket.on("disconnect", () => {
            console.log("USER DISCONNECTED");
            // We might want to track which user disconnected to set isOnline to false
            // This requires mapping socket.id to userId
        });

        socket.off("setup", () => {
            console.log("USER DISCONNECTED");
            socket.leave(userData._id);
            User.findByIdAndUpdate(userData._id, { isOnline: false }).exec();
        });
    });
};
