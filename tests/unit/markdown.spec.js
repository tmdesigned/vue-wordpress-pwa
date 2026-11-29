import { stripFrontmatter, renderMarkdown } from '@/utils/markdown.js'

describe('markdown', () => {
  describe('stripFrontmatter', () => {
    it('removes a leading frontmatter block', () => {
      const src = '---\ntitle: "Hi"\ntags:\n  - "a"\n---\nBody text'
      expect(stripFrontmatter(src)).toBe('Body text')
    })

    it('handles CRLF line endings', () => {
      const src = '---\r\ntitle: "Hi"\r\n---\r\nBody'
      expect(stripFrontmatter(src)).toBe('Body')
    })

    it('leaves documents without frontmatter unchanged', () => {
      expect(stripFrontmatter('# Heading')).toBe('# Heading')
    })

    it('does not treat a later horizontal rule as frontmatter', () => {
      const src = 'Intro\n\n---\n\nMore'
      expect(stripFrontmatter(src)).toBe(src)
    })
  })

  describe('renderMarkdown', () => {
    it('renders the body without showing metadata', () => {
      const html = renderMarkdown('---\ntitle: "Secret"\n---\n# Heading\n\n**bold**')
      expect(html).toContain('<h1')
      expect(html).toContain('<strong>bold</strong>')
      expect(html).not.toContain('Secret')
    })
  })
})
