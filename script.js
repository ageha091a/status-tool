let connections = [];

const addLog = (msg) => {
    const log = document.getElementById('log');
    log.innerText += `[${new Date().toLocaleTimeString()}] ${msg}\n`;
    log.scrollTop = log.scrollHeight;
};

const startConnections = () => {
    const tokenText = document.getElementById('tokens').value;
    const tokenList = tokenText.split(/\r?\n/).filter(t => t.trim() !== "");

    if (tokenList.length === 0) return alert("トークンを入力してください");

   

    closeAll();

    tokenList.forEach((token, index) => {
        const id = index + 1;
        const ws = new WebSocket('wss://gateway.discord.gg/?v=9&encoding=json');
        let heartbeatInterval = null;

        ws.onopen = () => addLog(`ID:${id} 接続開始`);

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);

           
            if (data.op === 10) {
                heartbeatInterval = setInterval(() => {
                    if(ws.readyState === WebSocket.OPEN) {
                        ws.send(JSON.stringify({ op: 1, d: null }));
                    }
                }, data.d.heartbeat_interval);

                ws.send(JSON.stringify({
                    op: 2,
                    d: {
                        token: token.trim(),
                        properties: { $os: "linux", $browser: "chrome", $device: "chrome" },
                        presence: { status: "online", afk: false }
                    }
                }));
            }

           
            if (data.t === "READY") {
                addLog(`ID:${id} ログイン: ${data.d.user.username}`);
                
                ws.send(JSON.stringify({
                    op: 3,
                    d: {
                        activities: [{
                            name: document.getElementById('actName').value,
                            type: parseInt(document.getElementById('actType').value),
                            details: document.getElementById('actDetails').value,
                            created_at: Date.now()
                        }],
                        status: "online",
                        afk: false
                    }
                }));
            }
        };

        ws.onclose = () => {
            clearInterval(heartbeatInterval);
            addLog(`ID:${id} 切断されました`);
        };

        connections.push({ ws, interval: heartbeatInterval });
    });
};

const closeAll = () => {
    connections.forEach(c => {
        c.ws.close();
        clearInterval(c.interval);
    });
    connections = [];
    addLog("すべての接続を解除しました");
};


document.getElementById('connectBtn').onclick = startConnections;
document.getElementById('disconnectBtn').onclick = closeAll;