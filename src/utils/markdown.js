import { marked } from 'marked';

// Remove a leading YAML frontmatter block ("---" ... "---") so only the body renders.
export function stripFrontmatter(source) {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(source);
  return match ? source.slice(match[0].length) : source;
}

// Render a markdown document (frontmatter included) to HTML.
export function renderMarkdown(source) {
  return marked.parse(stripFrontmatter(source));
}
