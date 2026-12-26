import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchSharedLink, title } from '../src/immich/share'
import { parseDescription } from '../src/immich/tags'

/*
  `#ipp_*` tags in an album description override how the gallery presents it.
*/

describe('parseDescription', () => {
  it('reads every tag', () => {
    expect(parseDescription('#ipp_title:"My trip" #ipp_color:#ff8800 #ipp_author:"Sam" #ipp_desc:"Two weeks away" private note')).toEqual({
      title: 'My trip',
      color: '#ff8800',
      author: 'Sam',
      description: 'Two weeks away'
    })
  })

  it('strips the tags from the description when there is no #ipp_desc', () => {
    expect(parseDescription('Two weeks #ipp_title:"My trip" away').description).toBe('Two weeks away')
  })

  it('keeps an untagged description and copes with none', () => {
    expect(parseDescription('Just text')).toEqual({ description: 'Just text' })
    expect(parseDescription(undefined)).toEqual({})
  })
})

describe('tag overrides on a shared link', () => {
  beforeEach(() => { process.env.IMMICH_URL = 'http://immich.test' })
  afterEach(() => { vi.unstubAllGlobals() })

  const fetchLink = async (link: object) => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json(link)))
    const result = await fetchSharedLink('some-key')
    if (!result.link) throw new Error('no link')
    return result.link
  }

  it('puts the title tag ahead of the link description and album name', async () => {
    const link = await fetchLink({
      description: 'Link text',
      assets: [],
      album: { id: 'a', albumName: 'Album', description: '#ipp_title:"Tagged" #ipp_color:#abc' }
    })
    expect(title(link)).toBe('Tagged')
    expect(link.tagOverride?.color).toBe('#abc')
  })

  it('falls back to the usual title without a tag', async () => {
    expect(title(await fetchLink({ assets: [], album: { id: 'a', albumName: 'Album' } }))).toBe('Album')
  })
})
