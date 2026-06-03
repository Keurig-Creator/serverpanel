/* grab the server id from the URL path, e.g. localhost/creative -> "creative" */
const serverId = location.pathname.split('/').filter(Boolean)[0] || "";

document.getElementById("server-id").textContent = serverId;
document.title = `Panel — ${serverId}`;

let updating = false;

async function currentStatus() {
    if (updating) return;

    updating = true;

    try {
        const res = await fetch(`/api/server/${serverId}/status`);
        const data = await res.json();

        // server id isn't known to the daemon -> stop here, lock the controls
        if (res.status === 404) {
            setStatus("Server not found");
            setControlsEnabled(false);
            return data.status;
        }

        setControlsEnabled(true);
        setStatus(data.status);
        return data.status;
    } finally {
        updating = false;
    }
}

function setStatus(text) {
    const statusEl = document.getElementById("status");
    // FIX: Only update if the text actually changed to prevent selection loss
    if (statusEl.textContent !== text) {
        statusEl.textContent = text;
    }
}

function setControlsEnabled(enabled) {
    ["start-btn", "stop-btn", "kill-btn", "send-btn"].forEach((id) => {
        document.getElementById(id).disabled = !enabled;
    });
}

/* actions ONLY trigger backend */
async function start() {
    await fetch(`/api/server/${serverId}/start`, { method: "POST" });
}

async function stop() {
    await fetch(`/api/server/${serverId}/stop`, { method: "POST" });
}

async function kill() {
    await fetch(`/api/server/${serverId}/kill`, { method: "POST" });
}

async function clear() {
    lastTerminalOutput = "";
}

/* buttons */
document.getElementById("start-btn").addEventListener("click", start);
document.getElementById("stop-btn").addEventListener("click", stop);
document.getElementById("kill-btn").addEventListener("click", kill);
document.getElementById("clear-btn").addEventListener("click", clear);

/* polling */
currentStatus();
setInterval(currentStatus, 1000);

const term = document.getElementById("terminal");

function appendLine(text) {
  term.textContent += "> " + text + "\n";
  term.scrollTop = term.scrollHeight;  // stick to the bottom
}

const input = document.getElementById("cmd");

async function sendCmd() {
    const cmd = input.value.trim();
    if (!cmd) return;
    input.value = "";
    await fetch(`/api/server/${serverId}/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cmd })
    });
}

// FIX: Variable to store the last loaded terminal data
let lastTerminalOutput = ""; 

async function updateTerminal() {
  const res = await fetch(`/api/server/${serverId}/terminal`);
  const data = await res.json();
  
  // FIX: Only update DOM if new content exists
  if (data.output !== lastTerminalOutput) {
    lastTerminalOutput = data.output;
    term.textContent = data.output;       
    term.scrollTop = term.scrollHeight;
  }
}

document.getElementById("send-btn").addEventListener("click", sendCmd);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendCmd();
});

/* polling */
updateTerminal();
setInterval(updateTerminal, 1000);