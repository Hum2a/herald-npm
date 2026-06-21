import { DocPage } from '../../components/DocPage.js'
import llmsText from '@docs/llms.txt?raw'

export default function LlmsPage() {
  return (
    <DocPage
      title="LLM summary"
      description="Complete Herald reference in plain text. Suitable for pasting into any LLM context window."
    >
      <div className="llms-content">{llmsText}</div>
    </DocPage>
  )
}
