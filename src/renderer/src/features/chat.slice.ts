import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Chat {
  id: string
  title: string
  lastMessageAt: number
  unreadCount: number
}

export interface ChatsState {
  entities: Record<string, Chat>
  orderedIds: string[]
  selectedChatId: string | null
  page: number
  pageSize: number
  hasMore: boolean
  loading: boolean
}

const initialState: ChatsState = {
  entities: {},
  orderedIds: [],
  selectedChatId: null,
  page: 0,
  pageSize: 50,
  hasMore: true,
  loading: false
}

const chatsSlice = createSlice({
  name: 'chats',
  initialState,
  reducers: {
    fetchChatsStart(state) {
      state.loading = true
    },
    fetchChatsSuccess(state, action: PayloadAction<{ chats: Chat[]; hasMore: boolean }>) {
      state.loading = false
      action.payload.chats.forEach((chat) => {
        state.entities[chat.id] = chat
        if (!state.orderedIds.includes(chat.id)) {
          state.orderedIds.push(chat.id)
        }
      })
      state.hasMore = action.payload.hasMore
      state.page += 1
    },
    selectChat(state, action: PayloadAction<string>) {
      state.selectedChatId = action.payload
      const chat = state.entities[action.payload]
      if (chat) {
        chat.unreadCount = 0
      }
    },
    newMessageReceived(state, action: PayloadAction<{ chatId: string; ts: number }>) {
      const chat = state.entities[action.payload.chatId]
      if (!chat) return

      chat.lastMessageAt = action.payload.ts

      if (state.selectedChatId !== chat.id) {
        chat.unreadCount += 1
      }

      state.orderedIds = [chat.id, ...state.orderedIds.filter((id) => id !== chat.id)]
    }
  }
})

export const { fetchChatsStart, fetchChatsSuccess, selectChat, newMessageReceived } =
  chatsSlice.actions

export default chatsSlice.reducer
