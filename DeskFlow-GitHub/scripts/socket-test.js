const { io } = require('socket.io-client');

const token = process.env.TOKEN;

if (!token) {
    console.error('Please provide TOKEN environment variable');
    process.exit(1);
}

const socket = io('http://localhost:3000', {
    auth: {
        token
    },
    reconnection: false
});

socket.on('connect', () => {
    console.log('Connected to DeskFlow Socket.IO');
    console.log('Socket ID:', socket.id);
});

socket.on('connection:ready', (data) => {
    console.log('Server confirmation:', data);
});

socket.on('connect_error', (error) => {
    console.error('Connection failed:', error.message);
});

socket.on('ticket:created', (data) => {
    console.log('New ticket received:', data.ticket.title);
});

socket.on('ticket:updated', (data) => {
    console.log('Ticket updated:', data.ticket.title);
});

socket.on('ticket:assigned', (data) => {
    console.log('Ticket assigned:', data.ticket.title);
});

socket.on('ticket:comment_added', (data) => {
    console.log('New comment on:', data.ticket.title);
});

socket.on('disconnect', (reason) => {
    console.log('Disconnected:', reason);
});
