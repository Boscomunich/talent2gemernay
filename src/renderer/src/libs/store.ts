import { configureStore } from '@reduxjs/toolkit'
import { setupListeners } from '@reduxjs/toolkit/query'
import { useDispatch } from 'react-redux'
import { TypedUseSelectorHook, useSelector } from 'react-redux'
import chatsReducer from '../features/chat.slice'
import messagesReducer from '../features/message.slice'
import connectionReducer from '../features/connection.slice'

export const store = configureStore({
  reducer: {
    chats: chatsReducer,
    messages: messagesReducer,
    connection: connectionReducer
  }
})

setupListeners(store.dispatch)

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector
