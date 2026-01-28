import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export type ConnectionStatus = 'connected' | 'reconnecting' | 'offline'

export interface ConnectionState {
  status: ConnectionStatus
  retryCount: number
  lastHeartbeatAt: number | null
}

const initialState: ConnectionState = {
  status: 'connected',
  retryCount: 0,
  lastHeartbeatAt: null
}

const connectionSlice = createSlice({
  name: 'connection',
  initialState,
  reducers: {
    connected(state) {
      state.status = 'connected'
      state.retryCount = 0
    },
    disconnected(state) {
      state.status = 'reconnecting'
    },
    reconnectFailed(state) {
      state.retryCount += 1
      state.status = 'offline'
    },
    heartbeat(state, action: PayloadAction<number>) {
      state.lastHeartbeatAt = action.payload
    }
  }
})

export const { connected, disconnected, reconnectFailed, heartbeat } = connectionSlice.actions

export default connectionSlice.reducer
