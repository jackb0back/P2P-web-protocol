const output = document.getElementById('output');
const socket = new WebSocket('ws://localhost:8080');
var peer = undefined
var connections = {}

function sendToWS(route,data) {
    socket.send(JSON.stringify({route: route,payload: data}))
}

function log(msg) {
    sendToWS("log",msg)
}

function send_to_client(clientref,data) {
    switch (typeof clientref) {
        case "string":
            connections[clientref].send(data)
        break
        case "object":
            clientref.send(data)
        break
        default:
            console.log("invalid clientref")
    }
}

function client_on_data(conn,data) {
    output.innerText += '\nReceived: ' + data + ' from: ' + conn.peer
}

function client_handle_close(connector) {
    connections[connector.peer] = undefined
    var msg = "Client: "+ connector.peer + " disconnected from server"
    log(msg)
    output.innerText += "\n"+msg
}

function client_conn_handler(connector) {
    log("New connection: " + connector.peer)
    connections[connector.peer] = connector
    connector.on('open', function() {
        // Receive messages
        connector.on('data', function(data) {
          client_on_data(connector,data)
        });
        connector.on('close',function() {
            client_handle_close(connector)
        })
        connector.on('disconnect',function(){
            client_handle_close(connector)
        })
        // Send messages
        connector.send('Hello from server!');
    });
}





socket.addEventListener('open', () => {
    output.innerText = 'Connected to Node.js';
    peer = new Peer("SERVER-TEST-bnjmkdlvnkjfdsa23");
    peer.on('open',function(id) {
        output.innerText += "\nConnected with peerID: " + id
        log("Connected to p2p sig server with id: " + id)
    });
    peer.on('connection',function(conn) {
        //pass this off to the parent function
        client_conn_handler(conn)
    })
    sendToWS("ping","baller")
    log('handshake');
});

socket.addEventListener('message', (event) => {
    output.innerText += `\nNode.js says: ${event.data}`;
});