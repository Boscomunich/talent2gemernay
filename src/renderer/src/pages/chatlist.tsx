import { Card, CardHeader, CardTitle } from '@renderer/components/ui/card'
import { fetchChatsStart, fetchChatsSuccess, selectChat } from '@renderer/features/chat.slice'
import type { Chat } from '@renderer/features/chat.slice'
import { useAppDispatch, useAppSelector } from '@renderer/libs/store'
import { useEffect, CSSProperties } from 'react'
import { List } from 'react-window'

export default function ChatList() {
  const dispatch = useAppDispatch()
  const chatIds = useAppSelector((state) => state.chats.orderedIds)
  const chats = useAppSelector((state) => state.chats.entities)
  const loading = useAppSelector((state) => state.chats.loading)

  useEffect(() => {
    const loadChats = async (): Promise<void> => {
      dispatch(fetchChatsStart())
      const chatsPage = (await window.api.invoke('chat:get', 0)) as Chat[]
      dispatch(
        fetchChatsSuccess({
          chats: chatsPage,
          hasMore: chatsPage.length === 50
        })
      )
    }
    loadChats()
  }, [dispatch])

  const Row = ({ index, style }: { index: number; style: CSSProperties }) => {
    const id = chatIds[index]
    const chat = chats[id]

    if (!chat) return null

    return (
      <div
        style={style}
        onClick={() => {
          dispatch(selectChat(chat.id))
          window.api.invoke('chat:update', chat.id)
        }}
        className="px-4 py-2 border-b hover:bg-muted cursor-pointer flex flex-col justify-center"
      >
        <div className="font-medium truncate">{chat.title}</div>
        {chat.unreadCount > 0 && (
          <div className="text-xs text-red-500">{chat.unreadCount} unread</div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col h-screen overflow-hidden w-full pb-12">
      <Card className="w-full h-full rounded-none flex flex-col">
        <CardHeader className="shrink-0">
          <CardTitle>Chats</CardTitle>
        </CardHeader>

        <div className="flex-1 overflow-hidden">
          {chatIds.length > 0 ? (
            <List
              rowHeight={65}
              rowCount={chatIds.length}
              rowComponent={Row as any}
              rowProps={{}}
              style={{ height: '100%', width: '100%' }}
            />
          ) : (
            !loading && <div className="p-4 text-sm text-muted-foreground">No chats found.</div>
          )}

          {loading && <div className="p-4 text-sm text-muted-foreground">Loading…</div>}
        </div>
      </Card>
    </div>
  )
}
