import { io, Socket } from 'socket.io-client'
import { BrowserWindow, ipcMain } from 'electron'
import { createNewRandomMessage } from './chat.service'

let socket: Socket | null = null
let mainWindow: BrowserWindow
let heartbeatTimer: NodeJS.Timeout

export function initSocket(window: BrowserWindow): void {
  mainWindow = window

  socket = io('http://localhost:3000', {
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 30000
  })

  socket.on('connect', () => {
    notifyRenderer('ws:status', 'connected')
    startHeartbeat()
  })

  socket.on('disconnect', () => {
    notifyRenderer('ws:status', 'offline')
  })

  socket.on('connect_error', () => {
    notifyRenderer('ws:status', 'reconnecting')
  })

  socket.on('reconnect_attempt', () => {
    notifyRenderer('ws:status', 'reconnecting')
  })

  socket.on('new-message', async (payload: { chatId: string; sender: string; body: string }) => {
    const message = await createNewRandomMessage(payload)

    if (message) {
      notifyRenderer('ws:new-chat-update', message)
    }
  })

  ipcMain.handle('ws:simulate-drop', () => {
    if (socket) socket.disconnect()
    return { success: true }
  })

  ipcMain.handle('ws:reconnect', () => {
    if (socket) socket.connect()
    return { success: true }
  })

  function startHeartbeat() {
    stopHeartbeat()
    heartbeatTimer = setInterval(() => {
      if (socket?.connected) {
        socket.emit('ping')
        notifyRenderer('ws:heartbeat', Date.now())
      }
    }, 10000)
  }

  function stopHeartbeat() {
    if (heartbeatTimer) clearInterval(heartbeatTimer)
  }
}

function notifyRenderer(channel: string, data: unknown): void {
  mainWindow.webContents.send(channel, data)
}
