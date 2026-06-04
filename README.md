# Server Panel

Web control panel for managing server processes and Docker containers.

## Requirements

Ubuntu 26.04
Docker
Docker Compose

## Installation

Clone the repo to /srv/Panel:

```bash
sudo mkdir -p /srv
cd /srv
sudo git clone https://git.keurigsweb.com/david/panel Panel
sudo chown -R www-data:www-data Panel
```

## Setup Environment

Copy .env.example to .env:

```bash
cd /srv/Panel
cp .env.example .env
```

Edit .env with your settings:

```
PORT=3000
DOMAIN=http://paneld:3000
```

## Systemd Service

Create /etc/systemd/system/panel.service:

```bash
sudo nano /etc/systemd/system/panel.service
```

Paste this content:

```ini
[Unit]
Description=Server Panel service
After=network.target docker.service
Requires=docker.service

[Service]
Type=oneshot
WorkingDirectory=/srv/Panel
User=www-data
Group=www-data
ExecStart=/usr/bin/docker compose up -d
ExecStop=/usr/bin/docker compose down
RemainAfterExit=yes

[Install]
WantedBy=multi-user.target
```

## Enable and Start

```bash
sudo systemctl daemon-reload
sudo systemctl enable panel.service
sudo systemctl start panel.service
```

## Access

Open browser to http://localhost:3000 or your server IP:3000

## API Endpoints

GET /api/servers
List all servers

GET /api/server/:id/status
Get server status

POST /api/server/:id/start
Start server

POST /api/server/:id/stop
Stop server

POST /api/server/:id/kill
Kill server process

GET /api/server/:id/terminal
Connect to terminal

POST /api/server/:id/command
Send command to server

GET /:id
Server dashboard

## Service Management

Check status:
```bash
sudo systemctl status panel.service
```

View logs:
```bash
sudo journalctl -u panel.service -f
```

Stop service:
```bash
sudo systemctl stop panel.service
```

Restart service:
```bash
sudo systemctl restart panel.service
```

## Development

Run locally without systemd:

```bash
cd /srv/Panel
docker compose up
```

Rebuild containers:

```bash
docker compose down
docker compose up -d
```

## Troubleshooting

Port 3000 in use:
```bash
sudo lsof -i :3000
```

Docker not running:
```bash
sudo systemctl status docker
```

Permission denied:
```bash
sudo chown -R www-data:www-data /srv/Panel
```

Service won't start:
```bash
sudo journalctl -u panel.service -n 50
```