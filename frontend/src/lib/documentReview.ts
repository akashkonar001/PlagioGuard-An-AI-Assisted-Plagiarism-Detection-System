import type { CategoryId } from '../data/categories'

export interface ReviewStat {
  label: string
  value: string
  note: string
}

function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0
}

function sentences(text: string): string[] {
  return text
    .split(/[.!?]+/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
}

export function reviewDraft(categoryId: CategoryId, text: string): ReviewStat[] {
  const words = wordCount(text)
  if (words < 5) return []

  const sentenceList = sentences(text)
  const avgSentence =
    sentenceList.length > 0 ? Math.round(words / sentenceList.length) : 0

  if (categoryId === 'research') {
    const citations = text.match(/\([A-Z][A-Za-z.'\-]+,?\s*\d{4}\)|\[\d{1,3}\]/g) || []
    const quotes = text.match(/[“"][^”"]{12,}[”"]/g) || []
    return [
      { label: 'Words', value: String(words), note: 'Length of the pasted passage' },
      {
        label: 'Citation markers',
        value: String(citations.length),
        note: 'Matches (Author, year) and [1] style references',
      },
      {
        label: 'Quoted spans',
        value: String(quotes.length),
        note: 'Quotations longer than a short phrase',
      },
    ]
  }

  if (categoryId === 'theses') {
    const headings = ['abstract', 'introduction', 'literature', 'method', 'results', 'discussion', 'conclusion']
    const lower = text.toLowerCase()
    const found = headings.filter((heading) => lower.includes(heading))
    return [
      { label: 'Words', value: String(words), note: 'Useful when checking a chapter at a time' },
      {
        label: 'Section cues',
        value: found.length ? found.join(', ') : 'None found',
        note: 'Looks for common thesis section names',
      },
      {
        label: 'Sentences',
        value: String(sentenceList.length),
        note: `About ${avgSentence} words each`,
      },
    ]
  }

  if (categoryId === 'assignments') {
    const steps = text.match(/(?:^|\n)\s*(?:\d+[\).\]]|step\s+\d+)/gi) || []
    const figures = text.match(/\b(?:figure|table|graph)\s*\d+/gi) || []
    return [
      { label: 'Words', value: String(words), note: 'Length of the submission text' },
      { label: 'Numbered steps', value: String(steps.length), note: 'Procedure lines and step labels' },
      { label: 'Figure or table refs', value: String(figures.length), note: 'Mentions such as Figure 1 or Table 2' },
    ]
  }

  if (categoryId === 'patents') {
    const claims = text.match(/\bclaim\s+\d+\b/gi) || []
    const legal = text.match(/\b(?:comprising|wherein|embodiment|thereof)\b/gi) || []
    return [
      { label: 'Words', value: String(words), note: 'Length of the claims or specification text' },
      { label: 'Claim labels', value: String(claims.length), note: 'Lines that name a numbered claim' },
      {
        label: 'Claim verbs',
        value: String(legal.length),
        note: 'comprising, wherein, embodiment, thereof',
      },
    ]
  }

  if (categoryId === 'blogs') {
    const firstLine = text.trim().split('\n')[0]?.trim() || ''
    const headlineWords = wordCount(firstLine)
    return [
      { label: 'Words', value: String(words), note: 'Full draft length' },
      {
        label: 'Opening line',
        value: `${headlineWords} words`,
        note: headlineWords <= 14 ? 'Short enough to read as a headline' : 'Long for a headline — may be body text',
      },
      {
        label: 'Avg. sentence',
        value: `${avgSentence} words`,
        note: 'Shorter sentences read more like news copy',
      },
    ]
  }

  const steps = text.match(/(?:^|\n)\s*(?:\d+[\).\]]|step\s+\d+)/gi) || []
  const directives = text.match(/\b(?:shall|must|should)\b/gi) || []
  return [
    { label: 'Words', value: String(words), note: 'Length of the memo or SOP' },
    { label: 'Procedure steps', value: String(steps.length), note: 'Numbered lines and step labels' },
    {
      label: 'Directives',
      value: String(directives.length),
      note: 'shall, must, and should',
    },
  ]
}
