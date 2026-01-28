import { useEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../libs/store'
import {
  fetchMessagesStart,
  fetchMessagesSuccess,
  setSearchQuery,
  searchMessagesStart,
  searchMessagesSuccess,
  clearSearch
} from '../features/message.slice'
import { Card } from '../components/ui/card'
import { Button } from '../components/ui/button'
import { List, useDynamicRowHeight } from 'react-window'
import { Input } from '@renderer/components/ui/input'

export default function MessageView() {
  const dispatch = useAppDispatch()
  const listRef = useRef<any>(null)
  const [page, setPage] = useState(0)
  const dynamicRowHeight = useDynamicRowHeight({ defaultRowHeight: 100 })

  const selectedChatId = useAppSelector((state) => state.chats.selectedChatId)
  const chatData = useAppSelector((state) =>
    selectedChatId ? state.messages.byChatId[selectedChatId] : null
  )

  const {
    query,
    results,
    loading: searchLoading
  } = useAppSelector((state) => state.messages.search)

  useEffect(() => {
    setPage(0)
    dispatch(clearSearch())
  }, [selectedChatId])

  useEffect(() => {
    if (!query || !selectedChatId) return
    const delayDebounceFn = setTimeout(async () => {
      dispatch(searchMessagesStart())
      const res = await window.api.invoke('message:search', selectedChatId, query)
      dispatch(searchMessagesSuccess(res))
    }, 500)
    return () => clearTimeout(delayDebounceFn)
  }, [query, selectedChatId, dispatch])

  const loadMessages = async (pageNum: number) => {
    if (!selectedChatId) return
    dispatch(fetchMessagesStart(selectedChatId))
    const result = await window.api.invoke('messages:get', selectedChatId, pageNum)

    dispatch(
      fetchMessagesSuccess({
        chatId: selectedChatId,
        messages: result,
        hasMore: result.length === 50
      })
    )
  }

  useEffect(() => {
    if (selectedChatId) loadMessages(0)
  }, [selectedChatId, dispatch])

  const handleLoadMore = () => {
    const nextPage = page + 1
    setPage(nextPage)
    loadMessages(nextPage)
  }

  useEffect(() => {
    if (listRef.current && chatData?.ids.length && page === 0 && !query) {
      const totalItems = chatData.hasMore ? chatData.ids.length : chatData.ids.length - 1
      listRef.current.scrollToRow({
        index: totalItems,
        align: 'end'
      })
    }
  }, [chatData?.ids, page, chatData?.hasMore, query])

  const isSearching = query.length > 0
  const displayIds = isSearching ? results.map((m) => m.id) : chatData?.ids || []
  const rowCount = isSearching ? displayIds.length : displayIds.length + (chatData?.hasMore ? 1 : 0)

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    if (!isSearching && chatData?.hasMore && index === 0) {
      return (
        <div style={style} className="flex justify-center items-center p-4">
          <Button variant="outline" size="sm" onClick={handleLoadMore} disabled={chatData?.loading}>
            {chatData?.loading ? 'Loading older...' : 'Load Older Messages'}
          </Button>
        </div>
      )
    }

    const messageIndex = !isSearching && chatData?.hasMore ? index - 1 : index
    const id = displayIds[messageIndex]
    if (!id) return null

    const msg = isSearching ? results.find((m) => m.id === id) : chatData?.entities[id]
    if (!msg) return null
    const isMe = msg.sender === 'me'

    return (
      <div style={style} className="px-4 py-2">
        <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
          <Card
            className={`max-w-[70%] p-3 ${isMe ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}
          >
            <div className="text-xs opacity-50 mb-1">{msg.sender}</div>
            <div className="wrap-break-words">{msg.body}</div>
            <div className="text-[10px] text-right mt-1">
              {new Date(msg.ts).toLocaleTimeString()}
            </div>
          </Card>
        </div>
      </div>
    )
  }

  if (!selectedChatId) {
    return (
      <div className="flex flex-1 items-center justify-center text-muted-foreground">
        Select a chat to start messaging
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col h-screen overflow-hidden w-full pb-12">
      <div className="flex justify-between px-2">
        <div className="p-4 border-b font-bold shrink-0">Chat: {selectedChatId}</div>
        <div className="flex items-center pr-4 relative">
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
          {searchLoading && <span className="absolute right-6 text-[10px] animate-pulse">...</span>}
        </div>
      </div>

      <div className="flex-1 min-h-0 relative">
        {displayIds.length > 0 || (chatData?.hasMore && !isSearching) ? (
          <List
            listRef={listRef}
            rowCount={rowCount}
            rowHeight={dynamicRowHeight}
            rowComponent={Row as any}
            rowProps={{}}
            style={{ height: '100%', width: '100%' }}
          />
        ) : (
          !chatData?.loading && (
            <div className="p-4 text-center text-muted-foreground">
              {isSearching ? 'No results found.' : 'No messages yet.'}
            </div>
          )
        )}
      </div>
    </div>
  )
}
