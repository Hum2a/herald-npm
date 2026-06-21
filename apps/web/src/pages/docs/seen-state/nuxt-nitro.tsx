import { DocPage } from '../../../components/DocPage.js'
import { CodeBlock } from '../../../components/CodeBlock.js'

export default function NuxtNitroPage() {
  return (
    <DocPage title="Nuxt + Nitro" description="Persist seen state with Unstorage on Nitro.">
      <CodeBlock>{`import { useStorage } from '#imports'

const storage = useStorage()
const userId = useAuth().user.id

herald({
  seen: {
    get: async (id) => !!(await storage.getItem(\`herald:\${userId}:\${id}\`)),
    set: async (id) => storage.setItem(\`herald:\${userId}:\${id}\`, true)
  }
})`}</CodeBlock>
    </DocPage>
  )
}
