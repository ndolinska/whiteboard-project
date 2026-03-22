const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
let isDrawing = false;
let prevX = 0;
let prevY = 0;

ctx.lineWidth = 3;
ctx.lineCap = 'round';
ctx.strokeStyle = 'black';

// Helper function to draw lines
function drawIncomingLine(x1, y1, x2, y2) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.closePath();
}

function loadHistoryAndConnect() {
    document.getElementById('status').innerText = 'Loading history...';

    // Fetch the stored lines from history endpoint
    fetch('/history', { cache: 'no-store' })
        .then(response => response.json())
        .then(data => {
            // Loop through the history array and draw every line
            data.forEach(line => {
                drawIncomingLine(line.prevX, line.prevY, line.currentX, line.currentY);
            });

            // Connect to the live feed
            connectToWebSocket();
        })
        .catch(error => console.error("Error loading history:", error));
}
let stompClient = null;

function connectToWebSocket() {
    const socket = new SockJS('/whiteboard-websocket');
    stompClient = Stomp.over(socket);
    stompClient.debug = null;

    stompClient.connect({}, function (frame) {
        document.getElementById('status').innerText = 'Connected & Synced!';
        document.getElementById('status').style.color = '#5cb85c';

        stompClient.subscribe('/topic/canvas', function (message) {
            const drawData = JSON.parse(message.body);
            drawIncomingLine(drawData.prevX, drawData.prevY, drawData.currentX, drawData.currentY);
        });
    });
}

// --- 4. Local Drawing Logic ---
canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    prevX = e.offsetX;
    prevY = e.offsetY;
});

canvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;

    const currentX = e.offsetX;
    const currentY = e.offsetY;

    drawIncomingLine(prevX, prevY, currentX, currentY);

    if (stompClient && stompClient.connected) {
        const drawMessage = {
            prevX: prevX,
            prevY: prevY,
            currentX: currentX,
            currentY: currentY
        };
        stompClient.send("/app/draw", {}, JSON.stringify(drawMessage));
    }

    prevX = currentX;
    prevY = currentY;
});

canvas.addEventListener('mouseup', () => { isDrawing = false; });
canvas.addEventListener('mouseout', () => { isDrawing = false; });

loadHistoryAndConnect();