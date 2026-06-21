import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function SveltekitDrizzlePage() {
  return (
    <DocPage title="SvelteKit + Drizzle" description="Persist seen state with Drizzle ORM and Postgres.">
      <CodeBlock>{`import { db } from '$lib/db'
import { seenEntries } from '$lib/db/schema'
import { and, eq } from 'drizzle-orm'

herald({
  seen: {
    get: async (id) => !!(await db.query.seenEntries.findFirst({
      where: and(eq(seenEntries.userId, locals.user.id), eq(seenEntries.entryId, id))
    })),
    set: async (id) => db.insert(seenEntries)
      .values({ userId: locals.user.id, entryId: id })
      .onConflictDoNothing()
  }
})`}</CodeBlock>
    </DocPage>
  )
}
