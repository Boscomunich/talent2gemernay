import { prisma } from '../../prisma'
import { SecurityService } from '../security/security.service'

export async function getLastChatMessages(chatId: string, page: number = 0) {
  const messages = await prisma.message.findMany({
    where: { chatId },
    orderBy: { ts: 'desc' },
    take: 50,
    skip: page * 50
  })

  return messages.map((msg) => ({
    ...msg,
    ts: msg.ts.toISOString(),
    body: SecurityService.decrypt(msg.body)
  }))
}

export async function searchMessages(chatId: string, searchTerm: string) {
  const messages = await prisma.message.findMany({
    where: {
      chatId: chatId,
      body: {
        contains: searchTerm
      }
    },
    orderBy: { ts: 'desc' },
    take: 50
  })

  return messages.map((msg) => ({
    ...msg,
    ts: msg.ts.toISOString(),
    body: SecurityService.decrypt(msg.body)
  }))
}
