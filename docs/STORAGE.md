# Storage Recipes

Herald does not manage seen/unseen state for you. This page provides working
recipes for the most common stacks.

All examples implement the `SeenAdapter` interface:
```ts
interface SeenAdapter {
  get(id: string): Promise<boolean> | boolean
  set(id: string): Promise<void> | void
  getAll?(): Promise<string[]> | string[]  // optional bulk read
  clear?(): Promise<void> | void           // optional reset
}
```

When `seen` is omitted from `herald()`, Herald defaults to `localStorageSeen()`.

---

## localStorage (built-in)

No setup required. Use for any client-side app without a backend.

```ts
import { herald, localStorageSeen } from '@techystuff/herald-core'
herald({ seen: localStorageSeen() })
```

---

## IndexedDB (built-in)

Use when seen ID lists may grow beyond localStorage limits. Async API, SSR-safe.

```ts
import { herald, indexedDBSeen } from '@techystuff/herald-core'

herald({ seen: indexedDBSeen() })

// Custom database / store names:
herald({ seen: indexedDBSeen({ dbName: 'my_app', storeName: 'herald_seen' }) })
```

---

## memory (built-in)

In-memory preset for tests and demos. Resets when the page reloads.

```ts
import { herald, memorySeen } from '@techystuff/herald-core'

herald({ seen: memorySeen() })
```

---

## Next.js + Prisma

Add a `SeenEntry` model to your schema:
```prisma
model SeenEntry {
  userId   String
  entryId  String
  seenAt   DateTime @default(now())
  @@id([userId, entryId])
}
```

```ts
import { getServerSession } from 'next-auth'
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
})
```

---

## SvelteKit + Drizzle + Postgres

```ts
import { db } from '$lib/db'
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
})
```

---

## Supabase

```ts
const userId = (await supabase.auth.getUser()).data.user?.id

herald({
  seen: {
    get: async (id) => {
      const { data } = await supabase
        .from('herald_seen')
        .select('id')
        .eq('user_id', userId)
        .eq('entry_id', id)
        .single()
      return !!data
    },
    set: async (id) => supabase.from('herald_seen').insert({
      user_id: userId,
      entry_id: id,
    })
  }
})
```

SQL:
```sql
create table herald_seen (
  user_id uuid references auth.users not null,
  entry_id text not null,
  seen_at timestamptz default now(),
  primary key (user_id, entry_id)
);
alter table herald_seen enable row level security;
```

---

## Nuxt + Nitro + Unstorage

```ts
import { useStorage } from '#imports'

const storage = useStorage()
const userId = useAuth().user.id

herald({
  seen: {
    get: async (id) => !!(await storage.getItem(`herald:${userId}:${id}`)),
    set: async (id) => storage.setItem(`herald:${userId}:${id}`, true)
  }
})
```
