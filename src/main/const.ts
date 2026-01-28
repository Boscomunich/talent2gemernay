import { Server } from 'socket.io'
import { prisma } from './prisma'

const senders: string[] = [
  'Alice',
  'Bob',
  'Charlie',
  'David',
  'Eve',
  'Frank',
  'Grace',
  'Heidi',
  'Ivan',
  'Judy'
]

const messageBodies: string[] = [
  'How far? You don reach where?',
  'Please check the latest attachment I sent.',
  "I'll be out of office until Monday.",
  'That meeting could have been an email, honestly.',
  'Can we jump on a quick call?',
  'Everything looks good on my end. Approved!',
  'Wait, I think there is a bug in the production build.',
  'Happy birthday! Wishing you many more years.',
  'Did you catch the game last night?',
  'Abeg, send me the login details for the staging server.'
]

function scheduleNextMessage(io: Server): void {
  const delay = Math.floor(Math.random() * 2000) + 1000

  setTimeout(async () => {
    try {
      const chats = await prisma.chat.findMany({ select: { id: true } })

      if (chats.length > 0) {
        const randomChat = chats[Math.floor(Math.random() * chats.length)]
        const randomSender = senders[Math.floor(Math.random() * senders.length)]
        const randomBody = messageBodies[Math.floor(Math.random() * messageBodies.length)]

        io.emit('new-message', {
          chatId: randomChat.id,
          sender: randomSender,
          body: randomBody
        })
      }
    } catch (error) {
      console.log(error)
    }

    scheduleNextMessage(io)
  }, delay)
}

export { senders, messageBodies, scheduleNextMessage }
