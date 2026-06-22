import { DocPage } from '../../components/DocPage.js'
import { CodeBlock } from '../../components/CodeBlock.js'

export default function StylingPage() {
  return (
    <DocPage
      title="Styling"
      description="Herald components are unstyled. Target data-herald-* attributes with your own CSS."
    >
      <p>
        Variants (<span className="inline-code">modal</span>, <span className="inline-code">drawer</span>,{' '}
        <span className="inline-code">popover</span>, <span className="inline-code">banner</span>,{' '}
        <span className="inline-code">inline</span>) set a <span className="inline-code">data-variant</span>{' '}
        attribute — layout is CSS-driven, not hard-coded in JavaScript.
      </p>

      <h2>Key attributes</h2>
      <ul>
        <li><span className="inline-code">data-herald-widget</span> — root container</li>
        <li><span className="inline-code">data-herald-trigger</span> — open button</li>
        <li><span className="inline-code">data-herald-badge</span> — unread count</li>
        <li><span className="inline-code">data-herald-panel</span> — entry list panel</li>
        <li><span className="inline-code">data-herald-item</span> — single entry (<span className="inline-code">data-unread="true"</span> when unread)</li>
        <li><span className="inline-code">data-herald-title</span>, <span className="inline-code">data-herald-body</span>, <span className="inline-code">data-herald-date</span>, <span className="inline-code">data-herald-version</span></li>
      </ul>

      <h2>Example CSS</h2>
      <CodeBlock>{`[data-herald-trigger] {
  background: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem 1rem;
  cursor: pointer;
}

[data-herald-item][data-unread="true"] {
  border-left: 3px solid #3b82f6;
}

[data-variant="modal"] [data-herald-panel] {
  position: fixed;
  z-index: 50;
  bottom: 1rem;
  right: 1rem;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}`}</CodeBlock>

      <p>
        A full working stylesheet lives in <span className="inline-code">apps/playground/src/styles.css</span>.
        See also <span className="inline-code">docs/STYLING.md</span> in the repo.
      </p>
    </DocPage>
  )
}
