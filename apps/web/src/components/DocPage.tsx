import type { ReactNode } from 'react'

export function DocPage({ title, description, children }: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <article className="doc-page">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
      {children}
    </article>
  )
}
