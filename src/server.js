require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();

const port = process.env.PORT || 3000;
const domain = "http://paneld:3000";

app.use(express.static('src/public'));
app.use(express.json());


/* ---------------- STATUS ---------------- */

app.get('/api/servers', async (req, res) => {
  try {
    const response = await fetch(`${domain}/api/servers`);
    const data = await response.json();
    return res.json(data);
  } catch (err) {
    console.log(err);
    return res.status(502).json({ error: 'Backend unreachable' });
  }
});

app.get('/api/server/:id/status', async (req, res) => {
    const id = req.params.id;
    try {
        const responce = await fetch(`${domain}/api/server/${id}/status`);

        if (responce.status === 404) {
            return res.status(404).json({ status: "Not found" });
        }

        const data = await responce.json();
        return res.json(data);
    } catch (err) {
        console.log(err);
        return res.status(502).json({ status: "Unreachable" });
    }
});

/* ---------------- START ---------------- */
app.post('/api/server/:id/start', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await fetch(`${domain}/api/server/${id}/start`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const data = await response.json();

        console.log(data);

        return res.json({
            success: true,
            daemon: data
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
});
/* ---------------- STOP ---------------- */
app.post('/api/server/:id/stop', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await fetch(`${domain}/api/server/${id}/stop`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const data = await response.json();

        console.log(data);

        return res.json({
            success: true,
            daemon: data
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
});

/* ---------------- KILL ---------------- */
app.post('/api/server/:id/kill', async (req, res) => {
    const id = req.params.id;
    try {
        const response = await fetch(`${domain}/api/server/${id}/kill`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const data = await response.json();

        console.log(data);

        return res.json({
            success: true,
            daemon: data
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
});


app.get("/api/server/:id/terminal", async (req, res) => {
  res.set("Cache-Control", "no-store");
//   res.json({ output: daemon.getTerminalOutput() });
    const id = req.params.id;
    try {
        const response = await fetch(`${domain}/api/server/${id}/terminal`);

        const data = await response.json();

        return res.json({
            success: true,
            output: data.output
        });

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            success: false,
            error: err.message
        });
    }
  res.json({ output: null });
});

app.post('/api/server/:id/command', async (req, res) => {
    const id = req.params.id;
    const cmd = req.body.cmd;  // get the cmd from request body

    const response = await fetch(`${domain}/api/server/${id}/command`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify({ cmd })
    });

    const data = await response.json();
    return res.json(data);
});

app.get('/:id', async (req, res) => {
  const id = req.params.id;
  try {
    const response = await fetch(`${domain}/api/server/${id}/status`);
    if (response.status === 404) {
      return res.sendFile(path.join(__dirname, 'public', 'servernotfound.html'));
    }
    res.sendFile(path.join(__dirname, 'public', 'console.html'));
  } catch (err) {
    console.log(err);
    return res.sendFile(path.join(__dirname, 'public', 'servernotfound.html'));
  }
});
 

app.listen(port, async () => {
    // daemon.startServer();
    console.log(`Server running on port ${port}`);
});