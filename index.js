const express = require('express');

const app = express();
const PORT = 3000;
app.use(express.json());
app.use((req, res, next) => {
    const currentTime = new Date().toISOString();
    console.log(`${req.method} ${req.url} - Request received at: ${currentTime}`);
    next();
});
let users = [];
let nextId = 1;
const sendResponse = (res, statusCode, message, extraData = {}) => {
    res.status(statusCode).json({
        message,
        time: new Date().toISOString(),
        ...extraData
    });
};
app.get('/', (req, res) => {
    sendResponse(res, 200, "Server Running");
});
app.get('/users', (req, res) => {
    sendResponse(res, 200, "Users retrieved successfully", { users });
});
app.post('/users', (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
        return sendResponse(res, 400, "Name and email are required");
    }

    const emailExists = users.some(u => u.email === email);
    if (emailExists) {
        return sendResponse(res, 400, "Email already exists");
    }

    const newUser = { id: nextId++, name, email };
    users.push(newUser);

    sendResponse(res, 201, "User added successfully", { user: newUser });
});
app.delete('/users/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return sendResponse(res, 404, "User not found");
    }

    users.splice(userIndex, 1);
    sendResponse(res, 200, "User deleted successfully");
});
app.get('/users/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const user = users.find(u => u.id === id);

    if (!user) {
        return sendResponse(res, 404, "User not found");
    }

    sendResponse(res, 200, "User retrieved successfully", { user });
});
app.post('/login', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return sendResponse(res, 400, "All fields required");
    }

    if (email === "admin@gmail.com" && password === "1234") {
        return sendResponse(res, 200, "Login Success");
    } else {
        return sendResponse(res, 401, "Invalid Credentials");
    }
});
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
