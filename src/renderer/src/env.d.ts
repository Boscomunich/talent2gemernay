/// <reference types="vite/client" />

// src/renderer/src/global.d.ts
export {} // ensures this file is a module

// Define your Chat type (same as in your slice)
interface Chat {
  id: string
  title: string
  lastMessageAt: number
  unreadCount: number
}

declare global {
  interface Window {
    api: {
      invoke: (channel: string, ...args: unknown[]) => Promise<any[]>
      on: (channel: string, callback: (data: unknown) => void) => () => void
    }
  }
}
