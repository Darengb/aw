import React from 'react'
import Markdoc, { type RenderableTreeNode } from '@markdoc/markdoc'

// Renders CMS rich text (a Markdoc render tree prepared on the server).
// External links open in a new tab.
export default function RichText({ content, className = '' }: { content: unknown; className?: string }) {
  if (!content) return null
  const tree = addLinkTargets(content as RenderableTreeNode)
  return <div className={`state-prose ${className}`}>{Markdoc.renderers.react(tree, React)}</div>
}

function addLinkTargets(node: RenderableTreeNode): RenderableTreeNode {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return node
  const tag = node as { name?: string; attributes?: Record<string, unknown>; children?: RenderableTreeNode[] }
  const children = (tag.children ?? []).map(addLinkTargets)
  if (tag.name === 'a' && typeof tag.attributes?.href === 'string' && /^https?:/i.test(tag.attributes.href)) {
    return { ...tag, attributes: { ...tag.attributes, target: '_blank', rel: 'noopener noreferrer' }, children } as RenderableTreeNode
  }
  return { ...tag, children } as RenderableTreeNode
}
