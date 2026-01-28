import { PrismaClient } from './client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
const connectionString = `${process.env.DATABASE_URL}`

const adapter = new PrismaBetterSqlite3({ url: connectionString })
const prisma = new PrismaClient({ adapter })

export { prisma }

// import { PrismaClient } from './client'
// import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
// import path from 'path'
// import { fileURLToPath } from 'url'
// import 'dotenv/config' // ensures process.env.DATABASE_URL is loaded

// const __filename = fileURLToPath(import.meta.url)
// const __dirname = path.dirname(__filename)

// // Absolute path to dev.db
// const databasePath = path.join(__dirname, '../../dev.db')
// const connectionString = `file:${databasePath}`

// const adapter = new PrismaBetterSqlite3({ url: connectionString })
// const prisma = new PrismaClient({ adapter })

// export { prisma }
