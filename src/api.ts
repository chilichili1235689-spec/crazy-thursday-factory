export type CopyLength = 'short' | 'medium' | 'long'

export interface GenerationInput {
  inspiration: string
  style: string
  length: CopyLength
  tags: { label: string; meaning?: string }[]
}

export interface TagInterpretation {
  meaning: string
  alternatives?: string[]
  uncertain?: boolean
}

export class ApiError extends Error {
  readonly status: number | undefined

  constructor(message: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const unavailable = 'AI 服务尚未连接，请在启用了 AI 的部署环境中重试。'

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
}

async function post(path: string, body: unknown, signal?: AbortSignal) {
  let response: Response
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new ApiError('连接 AI 服务失败，请检查网络后重试。')
  }

  const payload: unknown = await response.json().catch(() => null)
  signal?.throwIfAborted()
  const data = asRecord(payload)

  if (!response.ok) {
    if (typeof data?.error === 'string' && data.error.trim()) {
      throw new ApiError(data.error, response.status)
    }
    if ([404, 405, 503].includes(response.status)) {
      throw new ApiError(unavailable, response.status)
    }
    if (response.status === 429) {
      throw new ApiError('操作太频繁，请稍后再试。', response.status)
    }
    throw new ApiError('AI 服务请求失败，请稍后重试。', response.status)
  }

  if (response.headers.get('Content-Type')?.includes('text/html')) {
    throw new ApiError(unavailable)
  }
  return data
}

export async function generateCopy(input: GenerationInput, signal?: AbortSignal) {
  const data = await post('/api/generate', input, signal)
  if (typeof data?.text !== 'string' || !data.text.trim()) {
    throw new ApiError('AI 服务未返回文案，请重试。')
  }
  return { text: data.text.trim() }
}

export async function interpretTag(label: string, signal?: AbortSignal): Promise<TagInterpretation> {
  const data = await post('/api/tags/interpret', { label }, signal)
  if (typeof data?.meaning !== 'string' || !data.meaning.trim()) {
    throw new ApiError('AI 服务未返回标签含义，可重试或手动填写。')
  }

  const meaning = data.meaning.trim()
  const alternatives: string[] = Array.isArray(data.alternatives)
    ? data.alternatives.filter((value): value is string => typeof value === 'string')
      .map((value) => value.trim()).filter((value) => value && value !== meaning)
    : []

  return { meaning, alternatives: Array.from(new Set(alternatives)), uncertain: data.uncertain === true }
}
