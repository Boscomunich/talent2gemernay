import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Message {
  id: string
  chatId: string
  ts: number
  sender: string
  body: string
}

export interface ChatMessagesState {
  ids: string[]
  entities: Record<string, Message>
  hasMore: boolean
  loading: boolean
}

export interface SearchState {
  results: Message[]
  query: string
  loading: boolean
}

export interface MessagesState {
  byChatId: Record<string, ChatMessagesState>
  search: SearchState // Add this
}

const initialState: MessagesState = {
  byChatId: {},
  search: {
    results: [],
    query: '',
    loading: false
  }
}

const messagesSlice = createSlice({
  name: 'messages',
  initialState,
  reducers: {
    fetchMessagesStart(state, action: PayloadAction<string>) {
      const chatId = action.payload
      state.byChatId[chatId] ??= {
        ids: [],
        entities: {},
        hasMore: true,
        loading: false
      }
      state.byChatId[chatId].loading = true
    },

    fetchMessagesSuccess(
      state,
      action: PayloadAction<{
        chatId: string
        messages: Message[]
        hasMore: boolean
      }>
    ) {
      const { chatId, messages, hasMore } = action.payload
      const chatState = state.byChatId[chatId]

      // Sort incoming messages by timestamp ascending (oldest first)
      const sortedIncoming = [...messages].sort((a, b) => a.ts - b.ts)

      sortedIncoming.forEach((msg) => {
        chatState.entities[msg.id] = msg
      })
      const newIds = sortedIncoming.map((m) => m.id)

      // FILTER out any duplicates and PREPEND them to the existing IDs
      const uniqueExistingIds = chatState.ids.filter((id) => !newIds.includes(id))

      // New messages go to the FRONT because they are "older" in the timeline
      chatState.ids = [...newIds, ...uniqueExistingIds]

      chatState.hasMore = hasMore
      chatState.loading = false
    },

    messageReceived(state, action: PayloadAction<Message>) {
      const msg = action.payload
      const chatState =
        state.byChatId[msg.chatId] ??
        (state.byChatId[msg.chatId] = {
          ids: [],
          entities: {},
          hasMore: true,
          loading: false
        })

      chatState.entities[msg.id] = msg
      chatState.ids.push(msg.id)
    },

    clearMessages(state, action: PayloadAction<string>) {
      delete state.byChatId[action.payload]
    },

    setSearchQuery(state, action: PayloadAction<string>) {
      state.search.query = action.payload
      if (!action.payload) {
        state.search.results = []
      }
    },

    searchMessagesStart(state) {
      state.search.loading = true
    },

    searchMessagesSuccess(state, action: PayloadAction<Message[]>) {
      state.search.results = action.payload
      state.search.loading = false
    },

    clearSearch(state) {
      state.search.query = ''
      state.search.results = []
      state.search.loading = false
    }
  }
})

export const {
  fetchMessagesStart,
  fetchMessagesSuccess,
  messageReceived,
  clearMessages,
  searchMessagesStart,
  setSearchQuery,
  searchMessagesSuccess,
  clearSearch
} = messagesSlice.actions

export default messagesSlice.reducer
