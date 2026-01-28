import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '../libs/store'
import { newMessageReceived } from '../features/chat.slice'
import { messageReceived } from '../features/message.slice'
import { connected, disconnected, heartbeat } from '../features/connection.slice'

export function useSocketListener() {
  const dispatch = useAppDispatch()
  const selectedChatId = useAppSelector((state) => state.chats.selectedChatId)

  useEffect(() => {
    const removeStatus = window.api.on('ws:status', (status: any) => {
      if (status === 'connected') {
        dispatch(connected())
        dispatch(heartbeat(Date.now()))
      } else {
        dispatch(disconnected())
      }
    })

    const removeHeartbeat = window.api.on('ws:heartbeat', (ts: any) => {
      dispatch(heartbeat(ts))
    })

    //Handle Data Updates (Messages & Unread Counts)
    const removeUpdate = window.api.on('ws:new-chat-update', async (data: any) => {
      dispatch(
        newMessageReceived({
          chatId: data.chatId,
          ts: Date.now()
        })
      )

      // If the user is currently looking at this chat, refresh messages
      if (selectedChatId === data.chatId) {
        dispatch(messageReceived(data))

        window.api.invoke('chat:update', data.chatId)
      }
    })

    return () => {
      removeStatus()
      removeUpdate()
      removeHeartbeat()
    }
  }, [dispatch, selectedChatId])
}
