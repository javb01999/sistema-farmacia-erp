import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const connectionString = process.env.DATABASE_URL

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma || createPrismaClient()

function createPrismaClient() {
  // CONFIGURACIÓN DEL POOL
  // Aquí es donde ocurre la magia de la conexión
  const pool = new Pool({ 
    connectionString,
    connectionTimeoutMillis: 20000,
    idleTimeoutMillis: 30000 
  })

  const adapter = new PrismaPg(pool)

  // Instanciamos Prisma SOLO con el adaptador.
  // Al usar adapter, NO DEBES poner 'datasources' ni 'url' aquí, eso causaba tu error anterior.
  return new PrismaClient({
    adapter,
  })
}

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma