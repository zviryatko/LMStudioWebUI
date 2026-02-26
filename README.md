# LM Studio Web UI

A React TypeScript web interface for [LM Studio](https://lmstudio.ai/) local AI models.

> Based on [YorkieDev/LMStudioWebUI](https://github.com/YorkieDev/LMStudioWebUI) — extended with Docker configuration and [mmar](https://github.com/yusuf-musleh/mmar) tunnel support for remote access.

## Features

- Chat interface for LM Studio local models
- Streaming responses with real-time rendering
- Markdown, syntax highlighting, and LaTeX support
- Image upload for vision models
- Model switching and auto-naming conversations
- Docker deployment with nginx reverse proxy
- Optional mmar tunnel for remote access

## Prerequisites

- [LM Studio](https://lmstudio.ai/) running locally with the server enabled (default port `1234`)
- [Node.js](https://nodejs.org/) 18+ and npm (for building)
- [Docker](https://docs.docker.com/get-docker/) and Docker Compose (for deployment)

## Quick Start

### 1. Build the React app

```bash
npm install
npm run build
```

### 2. Start with Docker Compose

```bash
docker-compose up -d
```

The UI is available at [http://localhost:8888](http://localhost:8888).

## Remote Access with mmar

[mmar](https://github.com/yusuf-musleh/mmar) is a self-hosted tunneling tool that exposes your local service to the internet. The `docker-compose.yml` includes a `mmar` service that runs the tunnel client alongside nginx.

### Setup

1. Run `mmar server` on a publicly accessible host and note its domain (e.g. `[name].mmar.dev`).

2. On the machine running Docker, export the `MMAR_DOMAIN` environment variable:

```bash
export MMAR_DOMAIN=[name].mmar.dev
```

3. Start the services:

```bash
docker-compose up -d
```

The mmar client will connect to your tunnel server and forward traffic to the local nginx on port `8888`.

Alternatively, set it inline:

```bash
MMAR_DOMAIN=[name].mmar.dev docker-compose up -d
```
