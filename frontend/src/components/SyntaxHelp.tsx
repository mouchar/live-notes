/**
 * SyntaxHelp component - Toggleable markdown syntax reference (FR-023).
 * Displays common markdown syntax examples without obstructing the editor.
 */

interface SyntaxHelpProps {
  isOpen: boolean
  onClose: () => void
}

interface SyntaxItem {
  syntax: string
  description: string
  example?: string
}

const syntaxItems: SyntaxItem[] = [
  { syntax: '# Heading 1', description: 'Main heading' },
  { syntax: '## Heading 2', description: 'Section heading' },
  { syntax: '### Heading 3', description: 'Subsection heading' },
  { syntax: '**bold**', description: 'Bold text', example: 'bold' },
  { syntax: '*italic*', description: 'Italic text', example: 'italic' },
  { syntax: '~~strikethrough~~', description: 'Strikethrough', example: 'strikethrough' },
  { syntax: '[text](url)', description: 'Link' },
  { syntax: '![alt](image-url)', description: 'Image' },
  { syntax: '`code`', description: 'Inline code', example: 'code' },
  { syntax: '```\ncode block\n```', description: 'Code block' },
  { syntax: '> quote', description: 'Blockquote' },
  { syntax: '- item', description: 'Unordered list' },
  { syntax: '1. item', description: 'Ordered list' },
  { syntax: '---', description: 'Horizontal rule' },
  { syntax: '| Col | Col |', description: 'Table header' },
]

/**
 * Toggleable syntax help panel that displays markdown formatting reference.
 */
export function SyntaxHelp({ isOpen, onClose }: SyntaxHelpProps) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-y-0 right-0 w-80 bg-zinc-900 border-l border-zinc-800 shadow-xl z-50 overflow-hidden flex flex-col"
      role="dialog"
      aria-label="Markdown syntax help"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-100">Markdown Syntax</h2>
        <button
          onClick={onClose}
          className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded transition-colors"
          aria-label="Close syntax help"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <p className="text-xs text-zinc-500 mb-4">
          Quick reference for CommonMark syntax
        </p>

        <div className="space-y-3">
          {syntaxItems.map((item, index) => (
            <div key={index} className="group">
              <div className="flex items-start gap-3">
                <code className="flex-shrink-0 px-2 py-1 text-xs font-mono bg-zinc-800 text-emerald-300 rounded whitespace-pre">
                  {item.syntax.split('\n')[0]}
                </code>
                <span className="text-sm text-zinc-400 pt-0.5">{item.description}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Tips */}
        <div className="mt-6 pt-4 border-t border-zinc-800">
          <h3 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-3">
            Tips
          </h3>
          <ul className="space-y-2 text-xs text-zinc-500">
            <li className="flex gap-2">
              <span className="text-emerald-400">•</span>
              <span>Press <kbd className="px-1.5 py-0.5 bg-zinc-800 rounded text-zinc-300">Ctrl+S</kbd> to save</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-400">•</span>
              <span>Preview updates as you type</span>
            </li>
            <li className="flex gap-2">
              <span className="text-emerald-400">•</span>
              <span>Auto-save after 2 seconds of inactivity</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-zinc-800 bg-zinc-900/80">
        <a
          href="https://commonmark.org/help/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
        >
          Full CommonMark reference
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </div>
  )
}

export default SyntaxHelp
