import {
  BookOpen,
  Code2,
  FileText,
  FlaskConical,
  GraduationCap,
  MessageSquare,
  type LucideIcon,
} from 'lucide-react'

export type CategoryId =
  | 'research'
  | 'theses'
  | 'assignments'
  | 'patents'
  | 'blogs'
  | 'memos'

export interface Category {
  id: CategoryId
  path: string
  title: string
  navLabel: string
  description: string
  icon: LucideIcon
  tone: 'navy' | 'teal'
  placeholder: string
  focus: string[]
  guidance: string
}

export const categories: Category[] = [
  {
    id: 'research',
    path: '/research',
    title: 'Research Papers / Journals',
    navLabel: 'Research Papers',
    description: 'Check academic and research content.',
    icon: BookOpen,
    tone: 'navy',
    placeholder: 'Paste a paper section, abstract, or literature review...',
    focus: [
      'Exact and near-exact overlap with uploaded papers',
      'Paraphrased passages that still match a source',
      'Citation markers such as (Author, 2020) or [1]',
    ],
    guidance:
      'Built for journal articles and conference papers. Matching is stricter on paraphrases, and the page counts in-text citations in pasted text.',
  },
  {
    id: 'theses',
    path: '/theses',
    title: 'Theses / Dissertation',
    navLabel: 'Theses',
    description: 'Ensure originality in your thesis.',
    icon: GraduationCap,
    tone: 'teal',
    placeholder: 'Paste a thesis chapter, or upload the full document...',
    focus: [
      'Overlap with earlier theses and published chapters',
      'Section headings such as Abstract, Method, and Conclusion',
      'Long passages that repeat prior work',
    ],
    guidance:
      'Built for dissertations and long-form academic writing. The reference library on this page is separate from the other document types.',
  },
  {
    id: 'assignments',
    path: '/assignments',
    title: 'Assignments / Lab Reports',
    navLabel: 'Assignments',
    description: 'Verify your academic submissions.',
    icon: FlaskConical,
    tone: 'navy',
    placeholder: 'Paste a lab report, assignment answer, or procedure...',
    focus: [
      'Copied procedures and shared lab write-ups',
      'Numbered steps and repeated methods',
      'Figure and table references',
    ],
    guidance:
      'Built for coursework and lab reports. Compare a submission against the brief, a sample report, or earlier student work you upload here.',
  },
  {
    id: 'patents',
    path: '/patents',
    title: 'Patent application',
    navLabel: 'Patents',
    description: 'Check patent documents for uniqueness.',
    icon: FileText,
    tone: 'teal',
    placeholder: 'Paste claims or a specification section...',
    focus: [
      'Wording that tracks prior art you upload',
      'Claim language and repeated legal phrasing',
      'Near-duplicate claim sentences',
    ],
    guidance:
      'Built for patent drafts. This page flags close wording more readily than blog or memo checks, because small claim changes still matter.',
  },
  {
    id: 'blogs',
    path: '/blogs',
    title: 'Blog Posts / News Article',
    navLabel: 'Blog Posts',
    description: 'Detect copied content online.',
    icon: MessageSquare,
    tone: 'navy',
    placeholder: 'Paste a blog post, news draft, or article body...',
    focus: [
      'Lifted sentences from source articles',
      'Rewritten paragraphs that stay too close',
      'Headline length and average sentence length',
    ],
    guidance:
      'Built for articles and posts. Upload the source stories you want to compare against. Common short phrases are less likely to be flagged than on the patent page.',
  },
  {
    id: 'memos',
    path: '/memos',
    title: 'Memo / SOPs',
    navLabel: 'Memos & SOPs',
    description: 'Keep your professional documents original.',
    icon: Code2,
    tone: 'teal',
    placeholder: 'Paste a memo, policy, or standard operating procedure...',
    focus: [
      'Copied policy language from another SOP',
      'Numbered procedure steps',
      'Directive wording such as shall, must, and should',
    ],
    guidance:
      'Built for memos and operating procedures. Boilerplate is expected, so this page looks harder at longer copied passages than at standard policy verbs.',
  },
]

export function getCategory(id: string | undefined): Category | undefined {
  return categories.find((category) => category.id === id)
}
