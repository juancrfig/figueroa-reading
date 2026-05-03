import { spawn, ChildProcess } from 'child_process'
import { EventEmitter } from 'events'
import { v4 as uuidv4 } from 'uuid'
import * as path from 'path'
import * as fs from 'fs'

export class HermesSubprocess extends EventEmitter {
  private process!: ChildProcess
  public sessionId: string
  private sessionsDir: string

  constructor(sessionId?: string) {
    super()
    this.sessionId = sessionId || uuidv4()
    this.sessionsDir = path.join(process.env.HOME || '', '.figueroa', 'sessions')
    fs.mkdirSync(this.sessionsDir, { recursive: true })
  }

  async start() {
    return new Promise<void>((resolve, reject) => {
      const sessionFile = path.join(this.sessionsDir, `${this.sessionId}.json`)
      const resumeFlag = fs.existsSync(sessionFile) ? ['--resume', this.sessionId] : []

      this.process = spawn('hermes', [
        'chat',
        '--max-turns', '200',
        ...resumeFlag,
      ], {
        stdio: ['pipe', 'pipe', 'pipe'],
      })

      this.process.stdout!.on('data', (data) => {
        const text = data.toString()
        this.emit('token', text)
      })

      this.process.stderr!.on('data', (data) => {
        const text = data.toString()
        console.error(`Hermes stderr: ${text}`)
        this.emit('stderr', text)
      })

      this.process.on('close', (code) => {
        this.emit('close', code)
      })

      this.process.on('error', (err) => {
        this.emit('error', err)
      })

      const sessionManifest = {
        sessionId: this.sessionId,
        startedAt: Date.now(),
        pid: this.process.pid,
      }
      fs.writeFileSync(
        path.join(this.sessionsDir, `${this.sessionId}.json`),
        JSON.stringify(sessionManifest, null, 2)
      )

      setTimeout(() => resolve(), 1000)
    })
  }

  sendMessage(content: string) {
    if (!this.process || this.process.killed) {
      throw new Error('Hermes process not running')
    }
    this.process.stdin!.write(content + '\n')
  }

  async stop() {
    if (this.process && !this.process.killed) {
      this.process.kill('SIGTERM')
      await new Promise(resolve => setTimeout(resolve, 500))
      if (!this.process.killed) {
        this.process.kill('SIGKILL')
      }
    }
  }
}
