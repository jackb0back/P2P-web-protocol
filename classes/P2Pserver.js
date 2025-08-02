const WebSocket = require('ws');
const { spawn } = require('child_process');
const path = require('path');
const electronPath = require('electron');

class P2Pserver {
    constructor() {
        this.electronEstablished = false;
        this.wss = undefined;
        this.electronProcess = undefined;
        this.routes = {}; // <--- route registry
    }

    route(path, handler) {
        this.routes[path] = handler;
    }

    start() {
        return new Promise((resolve, reject) => {
            this.wss = new WebSocket.Server({ port: 8080 });
            console.log('[Node.js] WebSocket server started on ws://localhost:8080');

            this.wss.on('connection', (ws) => {
                console.log('[Node.js] Electron connected');
                this.ElectronClient = true;

                ws.on('message', (msg) => {
                    try {
                        const data = JSON.parse(msg.toString());

                        const { route, payload } = data;

                        if (this.routes[route]) {
                            this.routes[route](payload, ws);
                        } else {
                            console.warn(`[Node.js] No handler for route: ${route}`);
                        }
                    } catch (err) {
                        console.error('[Node.js] Failed to parse message:', msg.toString());
                    }
                });

                resolve(this);
            });

            this.electronProcess = spawn(electronPath, [path.join(__dirname, "..", "server-client", "electron.js")], {
                stdio: 'inherit',
            });

            this.electronProcess.on('exit', (code) => {
                this.ElectronClient = false;
                console.log(`[Node.js] Electron exited with code ${code}`);
            });
        });
    }
}

// module.exports = {
//     server: P2Pserver,
// };
module.exports = P2Pserver