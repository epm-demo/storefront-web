import type { RichText as RichTextContent } from '../messages'

interface RichTextProps {
  content: RichTextContent
}

export function RichText({ content }: RichTextProps) {
  return (
    <>
      {content.map((segment, index) =>
        typeof segment === 'string' ? (
          <span key={index}>{segment}</span>
        ) : (
          <strong key={index}>{segment.strong}</strong>
        ),
      )}
    </>
  )
}
