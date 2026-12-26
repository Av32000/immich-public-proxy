import { afterEach, describe, expect, it, vi } from 'vitest'
import { AlbumType, KeyType, parseDescription, SharedLink } from '@ipp/core'
import { Response } from 'express-serve-static-core'
import { gallery } from '../src/gallery/builder'

/*
  The page as built from a share: `#ipp_*` tags, and the author footer that
  falls back to the album's users.
*/

async function render (description: string, names: string[] = []): Promise<string> {
  const share: SharedLink = {
    key: 'k',
    keyType: KeyType.key,
    type: AlbumType.album,
    assets: [],
    expiresAt: null,
    album: {
      id: 'a',
      albumName: 'Album',
      description,
      albumUsers: names.map(name => ({ user: { id: name, email: name + '@example.com', name }, role: 'editor' }))
    },
    tagOverride: parseDescription(description)
  }
  const send = vi.fn()
  const res = { req: { protocol: 'https', headers: { host: 'example.com' } }, header: vi.fn(), send }
  await gallery(res as unknown as Response, share)
  return send.mock.calls[0][0]
}

describe('gallery tag overrides', () => {
  afterEach(() => { vi.restoreAllMocks() })

  it('renders the title, colour and author tags', async () => {
    const html = await render('#ipp_title:"Tagged" #ipp_color:#ff8800 #ipp_author:"Sam"', ['Someone'])
    expect(html).toContain('<title>Tagged</title>')
    expect(html).toMatch(/<meta name="theme-color" content="#ff8800"\s*\/?>/)
    expect(html).toContain('<span class="footer-author">Sam</span>')
    expect(html).not.toContain('Someone')
  })

  it('credits the album users when there is no author tag', async () => {
    expect(await render('', ['Ann', 'Bo'])).toMatch(/footer-author">Ann (&amp;|&) Bo</)
  })

  it('has no footer or colour without an author or tags', async () => {
    const html = await render('')
    expect(html).not.toContain('page-footer')
    expect(html).not.toContain('theme-color')
  })
})
