const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MAX_BODY_BYTES = 64 * 1024;

type ModelInput = {
  messages: Array<{ role: "system" | "user"; content: string }>;
  chat_template_kwargs: { enable_thinking: false };
  max_completion_tokens: number;
  temperature: number;
};

type AIBinding = {
  run(model: string, input: ModelInput, options: { rejectIfBusy: boolean }): Promise<unknown>;
};

type EndpointContext = { request: Request; env: { AI?: AIBinding } };

class RequestError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function textWithin(value: unknown, maximum: number): string | undefined {
  if (typeof value !== "string") return;
  const text = value.trim();
  if (text.length > 0 && text.length <= maximum) return text;
}

export function badRequest(message: string): never {
  throw new RequestError(message, 400);
}

function json(payload: unknown, status = 200, headers?: HeadersInit) {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json(payload, { status, headers: responseHeaders });
}

async function readJson(request: Request): Promise<unknown> {
  const contentType = request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new RequestError("请使用 JSON 格式提交。", 415);
  }

  const reader = request.body?.getReader();
  if (!reader) badRequest("请求内容为空。");

  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) {
        void reader.cancel().catch(() => undefined);
        throw new RequestError("提交的内容过长。", 413);
      }
      body += decoder.decode(value, { stream: true });
    }
    return JSON.parse(body + decoder.decode());
  } catch (error) {
    if (error instanceof RequestError) throw error;
    badRequest("请求内容不是有效的 JSON。");
  } finally {
    reader.releaseLock();
  }
}

export function aiEndpoint<T>(
  parse: (payload: unknown) => T,
  run: (payload: T, ai: AIBinding) => Promise<unknown>,
  failureMessage: string,
) {
  return async ({ request, env }: EndpointContext) => {
    if (request.method !== "POST") {
      return json({ error: "请使用 POST 提交。" }, 405, { Allow: "POST" });
    }

    try {
      const payload = parse(await readJson(request));
      if (!env.AI) {
        return json({ error: "AI 服务尚未配置，当前无法生成或识别。" }, 503);
      }
      return json(await run(payload, env.AI));
    } catch (error) {
      if (error instanceof RequestError) return json({ error: error.message }, error.status);
      return json({ error: failureMessage }, 502);
    }
  };
}

export async function askModel(
  ai: AIBinding,
  system: string,
  payload: unknown,
  maxTokens: number,
  temperature = 0.9,
): Promise<string> {
  const result = await ai.run(MODEL, {
    messages: [
      { role: "system", content: system },
      { role: "user", content: JSON.stringify(payload) },
    ],
    chat_template_kwargs: { enable_thinking: false },
    max_completion_tokens: maxTokens,
    temperature,
  }, { rejectIfBusy: true });

  if (isRecord(result)) {
    const choice: unknown = Array.isArray(result.choices) ? result.choices[0] : undefined;
    if (isRecord(choice) && isRecord(choice.message)) {
      if (choice.finish_reason === "length") throw new Error("AI output exceeded its token limit");
      const content = textWithin(choice.message.content, 4000);
      if (content) return content;
    }
    const response = textWithin(result.response, 4000);
    if (response) return response;
  }

  throw new Error("AI returned an empty or unsupported response");
}
