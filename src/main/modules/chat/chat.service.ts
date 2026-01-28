import { messageBodies, senders } from '../../const'
import { prisma } from '../../prisma'
import { Message } from '../../prisma/client'
import { SecurityService } from '../security/security.service'

export async function createNewRandomMessage(payload: {
  chatId: string
  sender: string
  body: string
}): Promise<Message> {
  const encryptedBody = SecurityService.encrypt(payload.body)

  const message = await prisma.message.create({
    data: {
      chatId: payload.chatId,
      ts: new Date(),
      sender: payload.sender,
      body: encryptedBody
    }
  })

  await prisma.chat.update({
    where: { id: payload.chatId },
    data: {
      lastMessageAt: new Date(message.ts),
      unreadCount: { increment: 1 }
    }
  })

  return message
}

export async function updateUnReadcount(id: string) {
  const chat = await prisma.chat.update({
    where: {
      id: id
    },
    data: {
      unreadCount: 0
    }
  })
  return chat
}

export async function getPaginatedChats(page: number = 0, limit: number = 50) {
  const offset = page * limit

  const chats = await prisma.chat.findMany({
    orderBy: {
      lastMessageAt: 'desc'
    },
    take: limit,
    skip: offset
  })

  return chats.map((chat) => ({
    ...chat,
    // Convert to ISO String to satisfy Redux
    lastMessageAt:
      chat.lastMessageAt instanceof Date ? chat.lastMessageAt.toISOString() : chat.lastMessageAt
  }))
}

export async function seedDatabaseIfNeeded(): Promise<void> {
  const chatCount = await prisma.chat.count()

  if (chatCount > 0) {
    console.log('Database already has data. Skipping seed.')
    return
  }

  console.log('First run detected. Seeding 200 chats and 20,000 messages...')

  // 1. Create 200 Chats
  const chatData = Array.from({ length: 200 }).map((_, i) => ({
    title: `Chat Group ${i + 1}`,
    lastMessageAt: new Date(),
    unreadCount: Math.floor(Math.random() * 5)
  }))

  await prisma.chat.createMany({ data: chatData })
  const allChats = await prisma.chat.findMany({ select: { id: true } })

  const messagesToCreate: {
    chatId: string
    sender: string
    body: string
    ts: Date
  }[] = []

  for (let i = 0; i < 20000; i++) {
    const randomChat = allChats[Math.floor(Math.random() * allChats.length)]

    messagesToCreate.push({
      chatId: randomChat.id,
      sender: senders[Math.floor(Math.random() * senders.length)],
      body: messageBodies[Math.floor(Math.random() * messageBodies.length)],
      ts: new Date(Date.now() - Math.floor(Math.random() * 1000000000))
    })

    // Chunking to prevent memory overflow during the loop
    if (messagesToCreate.length === 5000) {
      await prisma.message.createMany({ data: messagesToCreate })
      messagesToCreate.length = 0
    }
  }

  // Insert remaining
  if (messagesToCreate.length > 0) {
    await prisma.message.createMany({ data: messagesToCreate })
  }

  console.log('Seeding complete!')
}
