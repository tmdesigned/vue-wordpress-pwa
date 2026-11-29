const { toCard, toPage, buildCards } = require('../../scripts/build-content')

describe('build-content', () => {
  describe('toCard', () => {
    it('maps frontmatter to card metadata with a file URL', () => {
      const card = toCard({
        file: 'hello.md',
        data: { title: 'Hello', date: '2024-03-01', excerpt: 'Hi', image: 'img.png', tags: ['a'] }
      }, 'posts')
      expect(card.title).toBe('Hello')
      expect(card.excerpt).toBe('Hi')
      expect(card.featured_image).toBe('img.png')
      expect(card.tags).toEqual(['a'])
      expect(card.file).toBe('/content/posts/hello.md')
    })

    it('does not include the rendered body', () => {
      const card = toCard({ file: 'a.md', data: {} }, 'posts')
      expect(card).not.toHaveProperty('content')
    })

    it('falls back to the filename for slug and title', () => {
      const card = toCard({ file: 'my-post.md', data: {} }, 'posts')
      expect(card.slug).toBe('my-post')
      expect(card.title).toBe('my-post')
    })

    it('prefers an explicit slug over the filename', () => {
      expect(toCard({ file: 'file.md', data: { slug: 'custom' } }, 'posts').slug).toBe('custom')
    })

    it('returns an empty date for invalid input', () => {
      expect(toCard({ file: 'a.md', data: { date: 'not a date' } }, 'posts').date).toBe('')
      expect(toCard({ file: 'a.md', data: {} }, 'posts').date).toBe('')
    })
  })

  describe('toPage', () => {
    it('uses slug fallback and points at the markdown file', () => {
      const page = toPage({ file: 'about.md', data: {} })
      expect(page.slug).toBe('about')
      expect(page.title).toBe('about')
      expect(page.file).toBe('/content/pages/about.md')
    })
  })

  describe('buildCards', () => {
    const entries = [
      { file: 'old.md', data: { title: 'Old', date: '2020-01-01' } },
      { file: 'new.md', data: { title: 'New', date: '2024-06-01' } },
      { file: 'mid.md', data: { title: 'Mid', date: '2022-05-05' } },
      { file: 'draft.md', data: { title: 'Draft', date: '2025-01-01', draft: true } }
    ]

    it('excludes drafts', () => {
      const titles = buildCards(entries).map((p) => p.title)
      expect(titles).not.toContain('Draft')
    })

    it('sorts posts newest first', () => {
      const titles = buildCards(entries).map((p) => p.title)
      expect(titles).toEqual(['New', 'Mid', 'Old'])
    })
  })
})
