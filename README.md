# Figueroa AI Reading Companion

A live AI thinking partner interface for deep reading. Built with Next.js and Hermes Agent.

## Prerequisites

- Hermes Agent installed and configured with a local GGUF model
- Zettelkasten wiki populated at `~/wiki/book/` (markdown files)

## Installation

```bash
cd figueroa-reading
npm install
```

## Running

```bash
npm run dev
```

Open http://localhost:3000

Click **Start New Reading Session** to launch the AI companion.

## How it works

1. The web app spawns a dedicated Hermes subprocess per session
2. Hermes loads your ZK wiki and maintains persistent conversation context
3. Select any passage in the book to ask questions
4. Responses stream in real-time

All processing is local — no API costs, no network required.

## Configuration

Set `WIKI_DIR` environment variable to point to your wiki root:

```bash
export WIKI_DIR=~/my-wiki
```

Hermes is configured via `~/.hermes/config.yaml`. Ensure your ZK reading tool is enabled.
