import {
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
  Hash,
  Info,
  Pencil,
  PencilLine,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { generateCopy, interpretTag } from "./api";
import type { CopyLength, GenerationInput } from "./api";
import { copyLengths, moreStyles, primaryStyles, recommendationBatches } from "./content";
import type { Recommendation } from "./content";
import { InfoDialog, MoreStylesDialog, TagDialog } from "./Dialogs";
import type { Tag } from "./Dialogs";

const DEFAULT_STYLE = primaryStyles[0].label;
const MAX_TAGS = 20;
const MAX_TAG_LENGTH = 80;

function Sparkles({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 64 56" fill="currentColor" aria-hidden="true">
      <path d="M17 19c1 0 1.4 1 1.8 2.8 1.6 7.4 4.9 10.8 12.3 12.4 1.7.4 2.9.9 2.9 1.8s-1.2 1.4-2.9 1.8c-7.4 1.6-10.7 5-12.3 12.4-.4 1.8-.8 2.8-1.8 2.8s-1.4-1-1.8-2.8C13.6 42.8 10.3 39.4 2.9 37.8 1.2 37.4 0 36.9 0 36s1.2-1.4 2.9-1.8c7.4-1.6 10.7-5 12.3-12.4.4-1.8.8-2.8 1.8-2.8Z" />
      <path d="M49 0c.9 0 1.3 1 1.7 2.7 1.5 6.8 4.6 9.9 11.3 11.4 1.6.4 2.6.8 2.6 1.7s-1 1.3-2.6 1.7c-6.7 1.5-9.8 4.6-11.3 11.4-.4 1.7-.8 2.7-1.7 2.7s-1.3-1-1.7-2.7c-1.5-6.8-4.6-9.9-11.3-11.4-1.6-.4-2.6-.8-2.6-1.7s1-1.3 2.6-1.7c6.7-1.5 9.8-4.6 11.3-11.4C47.7 1 48.1 0 49 0Z" />
    </svg>
  );
}

function Underline({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 220 28" fill="currentColor" aria-hidden="true" preserveAspectRatio="none">
      <path d="M4 13C44 2 103-1 155 2c26 1 43 4 61 8 5 1 5 6 0 6-36-4-64-6-99-6C83 11 46 14 12 22c-8 2-16-4-8-9Z" />
      <path d="M44 20c15-5 34-6 48-4 5 1 6 4 1 5-14 0-29 2-42 6-7 2-14-4-7-7Z" />
    </svg>
  );
}

function GenerateSparkle() {
  return (
    <svg className="generate-sparkle" viewBox="0 0 34 32" fill="currentColor" aria-hidden="true">
      <path d="M14 2c.9 0 1.2 1.4 1.6 3.1 1.2 5.9 3.8 8.5 9.7 9.8 1.7.4 2.7.8 2.7 1.6s-1 1.2-2.7 1.6c-5.9 1.3-8.5 3.9-9.7 9.8-.4 1.7-.7 3.1-1.6 3.1s-1.2-1.4-1.6-3.1c-1.2-5.9-3.8-8.5-9.7-9.8C1 17.7 0 17.3 0 16.5s1-1.2 2.7-1.6c5.9-1.3 8.5-3.9 9.7-9.8C12.8 3.4 13.1 2 14 2Z" />
      <path d="M29 1c.5 0 .7.7.9 1.2.5 1.8 1.3 2.7 3.1 3.2.6.2 1 .4 1 .8s-.4.6-1 .8c-1.8.5-2.6 1.4-3.1 3.2-.2.5-.4 1.2-.9 1.2s-.7-.7-.9-1.2c-.5-1.8-1.3-2.7-3.1-3.2-.6-.2-1-.4-1-.8s.4-.6 1-.8c1.8-.5 2.6-1.4 3.1-3.2.2-.5.4-1.2.9-1.2Z" />
    </svg>
  );
}

function Die() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m12 2 10 4.5v11L12 22 2 17.5v-11L12 2Zm10 4.5L12 11 2 6.5M12 11v11" />
      <path d="M11.7 6.4h.1M6 11l.1.1m2 4.1.1.1m8.3.2.1-.1m2.2-4.2.1-.1" strokeWidth="2.3" />
    </svg>
  );
}

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return <h2 className="section-title" id={id}>{children}</h2>;
}

function tagKey(label: string) {
  return label.normalize("NFC").toLowerCase();
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

export default function App() {
  const [inspiration, setInspiration] = useState("");
  const [style, setStyle] = useState<string>(DEFAULT_STYLE);
  const [copyLength, setCopyLength] = useState<CopyLength>("medium");
  const [tags, setTags] = useState<Tag[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [tagError, setTagError] = useState("");
  const [activeTagLabel, setActiveTagLabel] = useState<string | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [batchIndex, setBatchIndex] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [inspirationInvalid, setInspirationInvalid] = useState(false);
  const [result, setResult] = useState("");
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  const inspirationField = useRef<HTMLTextAreaElement>(null);
  const tagField = useRef<HTMLInputElement>(null);
  const resultHeading = useRef<HTMLSpanElement>(null);
  const generateFeedback = useRef<HTMLParagraphElement>(null);
  const editField = useRef<HTMLTextAreaElement>(null);
  const generationRequest = useRef<AbortController | null>(null);
  const tagRequests = useRef(new Map<string, AbortController>());
  const previousInput = useRef<GenerationInput | null>(null);
  const activeTag = tags.find((tag) => tag.label === activeTagLabel) ?? null;

  useEffect(() => {
    const requests = tagRequests.current;
    return () => {
      generationRequest.current?.abort();
      for (const request of requests.values()) request.abort();
      requests.clear();
    };
  }, []);

  function updateTag(label: string, update: Partial<Tag>) {
    setTags((current) => current.map((tag) => tag.label === label ? { ...tag, ...update } : tag));
  }

  async function identifyTag(label: string) {
    if (tagRequests.current.has(label)) return;
    const request = new AbortController();
    tagRequests.current.set(label, request);
    updateTag(label, { status: "loading", error: undefined });

    try {
      const interpretation = await interpretTag(label, request.signal);
      if (tagRequests.current.get(label) !== request) return;
      updateTag(label, {
        meaning: interpretation.meaning,
        alternatives: interpretation.alternatives,
        status: interpretation.uncertain ? "needs-confirmation" : "ready",
        source: "ai",
      });
    } catch (error) {
      if (tagRequests.current.get(label) !== request) return;
      updateTag(label, {
        status: "error",
        error: errorMessage(error, "暂时无法识别，可手动填写含义。"),
      });
    } finally {
      if (tagRequests.current.get(label) === request) tagRequests.current.delete(label);
    }
  }

  function cancelTagRequest(label: string) {
    tagRequests.current.get(label)?.abort();
    tagRequests.current.delete(label);
  }

  function handleTagKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter" || event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    addTag();
  }

  function addTag() {
    const label = tagInput.trim();
    if (!label) return;

    tagField.current?.focus({ preventScroll: true });
    if (tags.some((tag) => tagKey(tag.label) === tagKey(label))) {
      setTagError("这个 Tag 已经添加过了。");
      return;
    }
    if (tags.length >= MAX_TAGS) {
      setTagError(`最多可添加 ${MAX_TAGS} 个 Tag。`);
      return;
    }

    setTags((current) => [...current, { label, status: "idle" }]);
    setTagInput("");
    setTagError("");
    void identifyTag(label);
  }

  function viewTag(tag: Tag) {
    setActiveTagLabel(tag.label);
    if (tag.status === "idle") void identifyTag(tag.label);
  }

  function saveTag(label: string, meaning: string) {
    cancelTagRequest(label);
    updateTag(label, { meaning, status: "ready", source: "manual", alternatives: undefined, error: undefined });
    setActiveTagLabel(null);
  }

  function removeTag(label: string) {
    cancelTagRequest(label);
    setTags((current) => current.filter((tag) => tag.label !== label));
    setTagError("");
  }

  function applyRecommendation(recommendation: Recommendation) {
    setInspiration(recommendation.inspiration);
    setStyle(recommendation.style);
    setInspirationInvalid(false);
    setGenerateError("");
    inspirationField.current?.focus({ preventScroll: true });
    inspirationField.current?.scrollIntoView({ block: "nearest" });
  }

  async function requestGeneration(input: GenerationInput, fromResult = false) {
    if (generationRequest.current) return;
    const request = new AbortController();
    generationRequest.current = request;
    setGenerating(true);
    setGenerateError("");
    setCopyMessage("");

    try {
      const { text } = await generateCopy(input, request.signal);
      if (request.signal.aborted) return;
      previousInput.current = input;
      setResult(text);
      setEditing(false);
      requestAnimationFrame(() => {
        const heading = resultHeading.current;
        heading?.focus({ preventScroll: true });
        if (window.innerWidth < 1024) heading?.scrollIntoView({ block: "start" });
      });
    } catch (error) {
      if (request.signal.aborted) return;
      setGenerateError(errorMessage(error, "生成失败，请稍后再试。"));
      if (fromResult) requestAnimationFrame(() => generateFeedback.current?.scrollIntoView({ block: "nearest" }));
    } finally {
      if (generationRequest.current === request) {
        generationRequest.current = null;
        if (!request.signal.aborted) setGenerating(false);
      }
    }
  }

  function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inspiration.trim()) {
      setInspirationInvalid(true);
      setGenerateError("先写一点故事灵感吧。");
      inspirationField.current?.focus();
      return;
    }

    void requestGeneration({
      inspiration: inspiration.trim(),
      style,
      length: copyLength,
      tags: tags.map(({ label, meaning, status }) => status === "ready" && meaning ? { label, meaning } : { label }),
    });
  }

  function beginEditing() {
    setDraft(result);
    setEditing(true);
    setCopyMessage("");
    requestAnimationFrame(() => editField.current?.focus());
  }

  async function copyResult() {
    setCopyMessage("");
    try {
      await navigator.clipboard.writeText(result);
      setCopyMessage("已复制，快去整活 ✓");
    } catch {
      setCopyMessage("复制失败，可以选中文案手动复制。");
    }
  }

  const selectedExtraStyle = moreStyles.find(({ label }) => label === style);

  return (
    <main className="page">
      <header className="masthead flex items-center justify-between">
        <div className="brand flex items-center" role="img" aria-label="疯四制造局 Crazy Thursday Factory">
          <span className="brand-name" aria-hidden="true">
            疯四制造局
            <Underline className="brand-underline" />
          </span>
          <span className="brand-english" aria-hidden="true">CRAZY<br />THURSDAY<br />FACTORY</span>
        </div>
        <button type="button" className="info-button" aria-label="关于疯四制造局" onClick={() => setInfoOpen(true)}>
          <Info aria-hidden="true" />
        </button>
      </header>

      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-lockup">
          <h1 id="hero-heading">
            <span className="hero-line">一本正经地，</span>
            <span className="hero-line hero-last-line">
              胡说八道。
              <Underline className="hero-underline" />
            </span>
          </h1>
          <Sparkles className="hero-sparkles" />
        </div>
        <p className="hero-subtitle">输入灵感，生成一段疯狂星期四文学。</p>
      </section>

      <div className="workspace">
        <form className="creator" onSubmit={handleGenerate}>
          <section className="story-section" aria-labelledby="inspiration-heading">
            <SectionHeading id="inspiration-heading">故事灵感</SectionHeading>
            <div className="input-shell story-input">
              <Pencil className="input-icon" aria-hidden="true" />
              {!inspiration && (
                <div className="story-placeholder" aria-hidden="true">
                  <span>今天想编点什么故事？</span>
                  <span>例如：考试、追星、期末周、室友、异世界…</span>
                </div>
              )}
              <textarea
                ref={inspirationField}
                aria-labelledby="inspiration-heading"
                aria-describedby={inspirationInvalid ? "generation-feedback" : "inspiration-example"}
                aria-invalid={inspirationInvalid || undefined}
                id="inspiration"
                value={inspiration}
                onChange={(event) => {
                  setInspiration(event.target.value);
                  if (inspirationInvalid) {
                    setInspirationInvalid(false);
                    setGenerateError("");
                  }
                }}
                maxLength={2000}
              />
              <span className="sr-only" id="inspiration-example">今天想编点什么故事？例如考试、追星、期末周、室友、异世界。</span>
            </div>
          </section>

          <section className="style-section" aria-labelledby="style-heading">
            <div className="section-row flex items-center justify-between">
              <SectionHeading id="style-heading">文学风格</SectionHeading>
              <button type="button" className="text-button more-button" onClick={() => setMoreOpen(true)} aria-haspopup="dialog">
                更多 <ChevronRight aria-hidden="true" />
              </button>
            </div>
            <div className="style-grid grid grid-cols-3">
              {primaryStyles.map(({ label, icon: Icon }) => (
                <button type="button" key={label} className="style-pill" aria-pressed={style === label} onClick={() => setStyle(label)}>
                  <Icon aria-hidden="true" />
                  {label}
                </button>
              ))}
              {selectedExtraStyle && (
                <button type="button" className="style-pill extra-style" aria-pressed="true" aria-haspopup="dialog" aria-describedby={selectedExtraStyle.traits ? "style-help" : undefined} onClick={() => setMoreOpen(true)}>
                  {style} <ChevronRight aria-hidden="true" />
                </button>
              )}
            </div>
            {selectedExtraStyle?.traits && <p className="field-help" id="style-help">{selectedExtraStyle.traits}</p>}
          </section>

          <section className="length-section" aria-labelledby="length-heading">
            <SectionHeading id="length-heading">文案长度</SectionHeading>
            <div className="style-grid grid grid-cols-3" role="group" aria-labelledby="length-heading" aria-describedby="length-help">
              {copyLengths.map(({ value, label }) => (
                <button type="button" key={value} className="style-pill length-pill" aria-pressed={copyLength === value} onClick={() => setCopyLength(value)}>
                  {label}
                  {copyLength === value && <Check aria-hidden="true" />}
                </button>
              ))}
            </div>
            <p className="field-help" id="length-help" aria-live="polite">
              {copyLengths.find(({ value }) => value === copyLength)?.description}
            </p>
          </section>

          <section className="tag-section" aria-labelledby="tags-heading">
            <SectionHeading id="tags-heading">自由 Tag</SectionHeading>
            <div className="input-shell tag-input">
              <Hash className="input-icon" aria-hidden="true" />
              <input
                ref={tagField}
                type="text"
                aria-label="添加 Tag"
                aria-describedby={tagError ? "tag-help tag-feedback" : "tag-help"}
                aria-invalid={tagError ? true : undefined}
                autoComplete="off"
                enterKeyHint="done"
                maxLength={MAX_TAG_LENGTH}
                placeholder="输入作品、人物、网络梗或任意关键词…"
                value={tagInput}
                onChange={(event) => { setTagInput(event.target.value); setTagError(""); }}
                onKeyDown={handleTagKey}
              />
              <button type="button" className="tag-add-button" aria-label="添加标签" disabled={!tagInput.trim()} onClick={addTag}>
                <Plus aria-hidden="true" />
              </button>
            </div>
            <p className="field-help" id="tag-help"><span aria-hidden="true">↵</span> 输入后按 Enter 添加标签，AI 将自动理解其含义。</p>
            {tagError && <p className="field-error" id="tag-feedback" role="status">{tagError}</p>}
            {tags.length > 0 && <ul className="tag-list flex flex-wrap" aria-label="已添加的 Tag">
              {tags.map((tag) => (
                <li className="tag-chip" key={tag.label}>
                  <button type="button" onClick={() => viewTag(tag)} aria-label={`查看 Tag：${tag.label}`} aria-haspopup="dialog">
                    #{tag.label}
                  </button>
                  <button type="button" className="tag-remove" onClick={() => removeTag(tag.label)} aria-label={`删除 Tag：${tag.label}`}>
                    <X aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>}
          </section>

          <button type="submit" className="generate-button" disabled={generating}>
            {generating ? <span className="spinner" aria-hidden="true" /> : <GenerateSparkle />}
            <span>{generating ? "正在生成…" : "开始生成"}</span>
            {!generating && <ArrowRight aria-hidden="true" />}
          </button>
          {generateError && <p className="field-error generate-error" id="generation-feedback" ref={generateFeedback} role="alert">{generateError}</p>}
        </form>

        <section className="recommendations" aria-labelledby="recommendations-heading">
          <div className="recommendation-heading flex items-center justify-between">
            <h2 id="recommendations-heading"><Die />试试这些组合</h2>
            <button type="button" className="text-button refresh-button" onClick={() => setBatchIndex((index) => (index + 1) % recommendationBatches.length)}>
              <RotateCcw aria-hidden="true" /> 换一批
            </button>
          </div>
          <div className="recommendation-grid">
            {[0, 2].map((start) => (
              <div className="recommendation-row" key={start}>
                {recommendationBatches[batchIndex].slice(start, start + 2).map((recommendation) => (
                  <button type="button" key={recommendation.label} className="recommendation-pill" onClick={() => applyRecommendation(recommendation)}>
                    {recommendation.featured && <span aria-hidden="true">🔥</span>}
                    {recommendation.label}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className={`result-panel${result ? " result-panel--visible" : ""}`} aria-labelledby="result-heading" aria-busy={generating}>
          <SectionHeading id="result-heading"><span ref={resultHeading} tabIndex={-1}>生成文案</span></SectionHeading>
          {result ? (
            <>
              {editing ? (
                <textarea className="result-editor" ref={editField} value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="编辑生成的文案" />
              ) : (
                <p className="result-text">{result}</p>
              )}
              <div className="result-actions flex flex-wrap">
                {editing ? (
                  <>
                    <button type="button" className="result-button result-button--primary" disabled={!draft.trim()} onClick={() => { setResult(draft); setEditing(false); }}>保存文案</button>
                    <button type="button" className="result-button" onClick={() => setEditing(false)}>取消</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="result-button" disabled={generating} onClick={() => { if (previousInput.current) void requestGeneration(previousInput.current, true); }}>
                      <RotateCcw aria-hidden="true" /> {generating ? "生成中…" : "重新生成"}
                    </button>
                    <button type="button" className="result-button" disabled={generating} onClick={beginEditing}><PencilLine aria-hidden="true" /> 编辑文案</button>
                    <button type="button" className="result-button result-button--primary" onClick={() => void copyResult()}><Copy aria-hidden="true" /> 复制文案</button>
                  </>
                )}
              </div>
              <p className="copy-message" role="status">{copyMessage}</p>
            </>
          ) : (
            <p className="result-empty">{generating ? "正在组织故事…" : "生成的文案会出现在这里。"}</p>
          )}
        </section>
      </div>

      <MoreStylesDialog open={moreOpen} selected={style} onSelect={setStyle} onClose={() => setMoreOpen(false)} />
      <TagDialog tag={activeTag} onSave={saveTag} onClose={() => setActiveTagLabel(null)} onRetry={identifyTag} />
      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
    </main>
  );
}
