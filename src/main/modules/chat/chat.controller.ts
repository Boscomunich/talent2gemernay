import { ipcMain } from 'electron'
import { getPaginatedChats, updateUnReadcount } from './chat.service'

export default function chatController(): void {
  ipcMain.handle('chat:get', async (_event, page: number) => {
    try {
      return await getPaginatedChats(page)
    } catch (error) {
      throw error
    }
  })

  ipcMain.handle('chat:update', async (_event, id: string) => {
    try {
      return await updateUnReadcount(id)
    } catch (error) {
      throw error
    }
  })
}
