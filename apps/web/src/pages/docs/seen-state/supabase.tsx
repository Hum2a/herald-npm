import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function SupabasePage() {
  return (
    <DocPage title="Supabase" description="Store seen state in Supabase with row-level security.">
      <h2>SQL</h2>
      <CodeBlock>{`create table herald_seen (
  user_id uuid references auth.users not null,
  entry_id text not null,
  seen_at timestamptz default now(),
  primary key (user_id, entry_id)
);
alter table herald_seen enable row level security;`}</CodeBlock>

      <h2>SeenAdapter</h2>
      <CodeBlock>{`const userId = (await supabase.auth.getUser()).data.user?.id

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
})`}</CodeBlock>
    </DocPage>
  )
}
