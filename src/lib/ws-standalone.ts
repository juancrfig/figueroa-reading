import { WebSocketServer } from 'ws'
import { createServer } from 'http'
import { HermesSubprocess } from './hermes-subprocess'

const PORT = process.env.WS_PORT || 8081
const hermesProcesses = new Map<string, HermesSubprocess>()

const server = createServer()
const wss = new WebSocketServer({ server })

wss.on('connection', (ws, req) => {
  const sessionId = req.url?.slice(1) || 'default'
  let hermes: HermesSubprocess | null = null

  ws.on('message', async (message) => {
    const { type, content } = JSON.parse(message.toString())

    if (type === 'start') {
      hermes = new HermesSubprocess(sessionId)
      await hermes.start()
      hermesProcesses.set(sessionId, hermes)

      hermes.on('token', (token) => {
        ws.send(JSON.stringify({ type: 'token', content: token }))
      })

      hermes.on('close', (code) => {
        ws.send(JSON.stringify({ type: 'close', code }))
      })

      hermes.on('stderr', (msg) => {
        ws.send(JSON.stringify({ type: 'error', content: msg }))
      })

      hermes.on('error', (err) => {
        ws.send(JSON.stringify({ type: 'error', content: err.message || String(err) }))
      })

      ws.send(JSON.stringify({ type: 'started', sessionId: hermes.sessionId }))
    }

    if (type === 'message' && hermes) {
      hermes.sendMessage(content)
    }

    if (type === 'stop' && hermes) {
      await hermes.stop()
      hermesProcesses.delete(sessionId)
    }
  })

  ws.on('close', async () => {
    if (hermes) {
      await hermes.stop()
      hermesProcesses.delete(sessionId)
    }
  })
})

server.listen(PORT, () => {
  console.log(`WebSocket server listening on port ${PORT}`)
})
