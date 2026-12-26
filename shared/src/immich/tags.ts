import { TagOverride } from '../types'

/**
 * Parse the description of a shared link to extract any tag overrides.
 * Fields without a tag are undefined, except `description`, which falls back to
 * the text with the other tags removed.
 */
export function parseDescription (description: string | undefined): TagOverride {
  const result = {
    color: undefined as string | undefined,
    title: undefined as string | undefined,
    author: undefined as string | undefined,
    description: undefined as string | undefined
  }

  if (!description) return result

  // Tag patterns
  const colorRe = /#ipp_color:(#[0-9A-Fa-f]{3,8})\b/
  const titleRe = /#ipp_title:"([^"]*)"/
  const descRe = /#ipp_desc:"([^"]*)"/
  const authorRe = /#ipp_author:"([^"]*)"/

  const colorMatch = description.match(colorRe)
  const titleMatch = description.match(titleRe)
  const descMatch = description.match(descRe)
  const authorMatch = description.match(authorRe)

  result.color = colorMatch?.[1]
  result.title = titleMatch?.[1]?.trim()
  result.author = authorMatch?.[1]?.trim()

  if (descMatch) {
    result.description = descMatch[1].trim()
  } else {
    const clean = description
      .replace(colorRe, '')
      .replace(titleRe, '')
      .replace(authorRe, '')

    result.description = clean.replace(/\s\s+/g, ' ').trim()
  }

  return result
}
