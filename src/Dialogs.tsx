import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { styleGroups } from '../shared/styleCatalog'

export const maxTagMeaningLength = 180

export interface Tag {
  label: string
  meaning?: string
  alternatives?: string[]
  source?: 'ai' | 'manual'
  status: 'idle' | 'loading' | 'ready' | 'needs-confirmation' | 'error'
  error?: string
}

interface DialogProps {
  open: boolean
  onClose: () => void
}

function Dialog({ open, onClose, title, sheet, children }: DialogProps & {
  title: string
  sheet?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const pressedBackdrop = useRef(false)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog || !open) return

    const opener = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true })
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`app-dialog${sheet ? ' app-dialog--sheet' : ''}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onPointerDown={(event) => {
        pressedBackdrop.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        if (pressedBackdrop.current && event.target === event.currentTarget) onClose()
      }}
    >
      <div className="dialog-content">
        <div className="dialog-header">
          <h2 id={titleId}>{title}</h2>
          <button className="dialog-close" type="button" aria-label="关闭" onClick={onClose}>
            <X size={20} strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

export function MoreStylesDialog({ open, selected, onSelect, onClose }: DialogProps & {
  selected: string
  onSelect: (style: string) => void
}) {
  const [browsedGroup, setBrowsedGroup] = useState<string | null>(null)
  const activeGroup = styleGroups.find(({ label }) => label === browsedGroup)
    ?? styleGroups.find(({ styles }) => styles.some(({ label }) => label === selected))
    ?? styleGroups[0]

  function close() {
    setBrowsedGroup(null)
    onClose()
  }

  return (
    <Dialog open={open} onClose={close} title="更多文学风格" sheet>
      <div className="dialog-categories" role="group" aria-label="文风分类">
        {styleGroups.map(({ label }) => (
          <button
            key={label}
            type="button"
            className="dialog-category"
            aria-pressed={activeGroup.label === label}
            onClick={() => setBrowsedGroup(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="dialog-options" role="group" aria-label={activeGroup.label}>
        {activeGroup.styles.map(({ label, traits }) => (
          <button
            key={label}
            type="button"
            className="dialog-option"
            aria-description={traits}
            aria-pressed={selected === label}
            onClick={() => {
              onSelect(label)
              close()
            }}
          >
            {label}
          </button>
        ))}
      </section>
    </Dialog>
  )
}

export function InfoDialog({ open, onClose }: DialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="关于疯四制造局">
      <p className="dialog-copy">写下一个灵感，选好文学风格，就能生成一段疯狂星期四文案。</p>
      <p className="dialog-copy">有想带进故事里的人物、作品或梗？加个 Tag，点开它就能查看和修改含义。</p>
      <div className="dialog-actions">
        <button type="button" className="dialog-button dialog-button--primary" onClick={onClose}>知道了</button>
      </div>
    </Dialog>
  )
}

interface TagDialogProps {
  tag: Tag | null
  onSave: (label: string, meaning: string) => void
  onClose: () => void
  onRetry: (label: string) => void
}

export function TagDialog({ tag, ...callbacks }: TagDialogProps) {
  if (!tag) return null
  return <TagDetails key={tag.label} tag={tag} {...callbacks} />
}

function TagDetails({ tag, onSave, onClose, onRetry }: Omit<TagDialogProps, 'tag'> & { tag: Tag }) {
  const [draft, setDraft] = useState<string | null>(null)
  const meaning = draft ?? tag.meaning ?? ''
  const needsConfirmation = tag.status === 'needs-confirmation'
  const canRetry = tag.status === 'error' || tag.status === 'idle'
  const messages: Record<Tag['status'], string> = {
    idle: '等待 AI 识别。你也可以直接填写含义。',
    loading: 'AI 正在识别这个 Tag…',
    ready: tag.source === 'manual' ? '这是你确认的含义。' : 'AI 将按以下含义使用这个 Tag。',
    'needs-confirmation': '这个 Tag 可能有多种解释。请选择一个含义或自行填写。',
    error: tag.error ?? '暂时无法识别。你可以重试，或手动填写含义。',
  }
  const suggestions = needsConfirmation && tag.meaning ? [tag.meaning, ...(tag.alternatives ?? [])] : []

  return (
    <Dialog open onClose={onClose} title={`#${tag.label}`}>
      <p className={`dialog-status${tag.status === 'error' ? ' dialog-status--error' : ''}`} role="status">
        {messages[tag.status]}
      </p>
      <form onSubmit={(event) => {
        event.preventDefault()
        if (meaning.trim()) onSave(tag.label, meaning.trim())
      }}>
        {suggestions.length > 1 && (
          <div className="dialog-suggestions" role="group" aria-label="可选含义">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                className="dialog-suggestion"
                aria-pressed={meaning === suggestion}
                onClick={() => setDraft(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        <label className="dialog-field">
          Tag 含义
          <textarea
            value={meaning}
            onChange={(event) => setDraft(event.target.value)}
            maxLength={maxTagMeaningLength}
            rows={3}
            placeholder="这个 Tag 在你的故事里指什么？"
          />
        </label>
        <div className="dialog-actions">
          {canRetry && (
            <button type="button" className="dialog-button" onClick={() => onRetry(tag.label)}>重新识别</button>
          )}
          <button type="submit" className="dialog-button dialog-button--primary" disabled={!meaning.trim()}>
            {needsConfirmation ? '确认含义' : '保存含义'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
