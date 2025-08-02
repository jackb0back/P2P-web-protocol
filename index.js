const P2Pserver = require('./classes/P2Pserver');
const myServer = new P2Pserver();

myServer.route("ping", (payload, ws) => {
    console.log("Ping received:", payload);
    ws.send(JSON.stringify({ route: "pong", payload: "Pong back!" }));
});

myServer.route("log", (payload) => {
    console.log("Log message:", payload);
});

myServer.start().then(() => {
    console.log("P2P server ready.");
});
