import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function NextjsPrismaPage() {
  return (
    <DocPage title="Next.js + Prisma" description="Persist seen state per user in Postgres.">
      <h2>Schema</h2>
      <CodeBlock>{`model SeenEntry {
  userId   String
  entryId  String
  seenAt   DateTime @default(now())
  @@id([userId, entryId])
}`}</CodeBlock>

      <h2>SeenAdapter</h2>
      <CodeBlock>{`import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'

const session = await getServerSession()
const userId = session.user.id

herald({
  seen: {
    get: async (id) => !!(await prisma.seenEntry.findUnique({
      where: { userId_entryId: { userId, entryId: id } }
    })),
    set: async (id) => prisma.seenEntry.create({
      data: { userId, entryId: id }
    })
  }
})`}</CodeBlock>
    </DocPage>
  )
}
