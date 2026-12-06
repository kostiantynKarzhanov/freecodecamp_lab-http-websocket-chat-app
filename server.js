import { createServer } from 'http';
import { readFile } from 'fs';
import { WebSocketServer } from 'ws';
import { join } from 'path';

const PORT = 3001;
const BASE_URL = 'http://localhost';

const server = createServer((req, res) => {
    const file = req.url === '/' ? 'index.html' : req.url;
    const filePath = join(import.meta.dirname, 'public', file);
    
    readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });

            return res.end('Not Found');
        }

        res.writeHead(200, { 'Content-Type': 'text/html' });
        return res.end(data);
    });
});

const wss = new WebSocketServer({ server });

wss.on('connection', (socket, req) => {
    const username = new URL(req.url, BASE_URL).searchParams.get('username');
    console.log('new user connected: ', username);

    wss.clients.forEach((c) => {
        const msgObj = { 
            type: 'system', 
            text: `${username} joined`
        };

        c.send(JSON.stringify(msgObj));
    });

    socket.on('message', (data) => {
        const { username, text } = JSON.parse(data);
        const msgObj = { 
            type: 'chat',
            username,
            text
        };

        wss.clients.forEach((c) => c.send(JSON.stringify(msgObj)));
    });

    socket.on('close', () => {
        const msgObj = { 
            type: 'system',
            text: `${username} left`
        };

        wss.clients.forEach((c) => c.send(JSON.stringify(msgObj)));
    });
});

server.listen(PORT, () => {
    console.log(`Chat server running at ${BASE_URL}:${PORT}`);
});
