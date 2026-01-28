import { ipcMain } from 'electron'
import { getLastChatMessages, searchMessages } from './message.service'

export default function MessageController(): void {
  ipcMain.handle('messages:get', async (_event, chatId: string, page: number) => {
    try {
      return await getLastChatMessages(chatId, page)
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      throw error
    }
  })

  ipcMain.handle('message:search', async (_event, chatId: string, searchTerm: string) => {
    try {
      return await searchMessages(chatId, searchTerm)
    } catch (error) {
      console.error('Search failed for chat:', chatId)
      throw error
    }
  })
}
