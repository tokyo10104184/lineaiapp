import { ChutesApiRequestBody, AIProvider, AvailableModel } from './types'; // Assuming this type exists and is relevant
import { extractThinking } from './thinking';

export function normalizeMessages(messages: Array<{ role: string; content: any; [key: string]: any }>) {
  if (!messages || messages.length === 0) return messages;

  const systemContents: string[] = [];
  const nonSystemMessages: typeof messages = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      const textContent = typeof msg.content === 'string' ? msg.content.trim() : extractTextContent(msg.content).trim();
      if (textContent) {
        systemContents.push(textContent);
      }
    } else {
      nonSystemMessages.push(msg);
    }
  }

  const normalized: typeof messages = [];
  if (systemContents.length > 0) {
    normalized.push({
      role: 'system',
      content: systemContents.join('\n\n'),
    });
  }

  normalized.push(...nonSystemMessages);
  return normalized;
}

// Builds an OpenAI-compatible URL from a user-supplied base URL. Accepts either
// a base (e.g. https://api.example.com/v1) or a full chat completions URL.
function buildOpenAICompatibleUrl(baseUrl: string, path: string): string {
  const normalizedBaseUrl = baseUrl.trim().replace(/\/+$/, '');
  const withoutChatCompletions = normalizedBaseUrl.replace(/\/chat\/completions$/i, '');
  return `${withoutChatCompletions}${path}`;
}

// Helper to get raw Response object (for streaming or non-streaming)
export async function getAiResponseRaw(payload: ChutesApiRequestBody, stream: boolean = false): Promise<Response> {
  const { messages: rawMessages, model, temperature = 0.7, provider, cloudflareAccountId } = payload;

  if (!rawMessages || !model) {
    throw new Error('messages and model are required for AI call');
  }

  const messages = normalizeMessages(rawMessages);

  const selectedProvider = provider || (model.toLowerCase().startsWith('gemini') ? 'gemini' : 'openrouter');

  if (selectedProvider === 'gemini') {
    const apiKey = payload.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("Gemini APIキーが設定されていません。設定画面からGemini APIキーを入力してください。");
    }

    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Gemini API Error:", response.status, errorText);
      throw new Error(`Gemini API error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'groq') {
    const apiKey = payload.apiKey || process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("Groq APIキーが設定されていません。設定画面からGroq APIキーを入力してください。");
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Groq API Error:", response.status, errorText);
      throw new Error(`Groq API error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'numes') {
    const apiKey = payload.apiKey || process.env.NUMES_API_KEY;
    if (!apiKey) {
      throw new Error("Numes APIキーが設定されていません。設定画面からNumes APIキーを入力してください。");
    }

    const response = await fetch("https://api.numes.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Numes API Error:", response.status, errorText);
      throw new Error(`Numes API error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'cloudflare') {
    const apiKey = payload.apiKey || process.env.CLOUDFLARE_API_TOKEN;
    const accountId = cloudflareAccountId || process.env.CLOUDFLARE_ACCOUNT_ID;

    if (!apiKey) {
      throw new Error("Cloudflare APIトークンが設定されていません。設定画面からCloudflare APIトークンを入力してください。");
    }
    if (!accountId) {
      throw new Error("Cloudflare Account IDが設定されていません。設定画面からCloudflare Account IDを入力してください。");
    }

    const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/v1/chat/completions`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Cloudflare Workers AI Error:", response.status, errorText);
      throw new Error(`Cloudflare Workers AI error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'aihubmix') {
    const apiKey = payload.apiKey || process.env.AIHUBMIX_API_KEY;
    if (!apiKey) {
      throw new Error("AIHubMix APIキーが設定されていません。設定画面からAIHubMix APIキーを入力してください。");
    }

    const response = await fetch("https://aihubmix.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AIHubMix API Error:", response.status, errorText);
      throw new Error(`AIHubMix API error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'logfare') {
    const apiKey = payload.apiKey || process.env.LOGFARE_API_KEY;
    if (!apiKey) {
      throw new Error("Logfare APIキーが設定されていません。設定画面からLogfare APIキーを入力してください。");
    }

    const response = await fetch("https://logfare.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Logfare API Error:", response.status, errorText);
      throw new Error(`Logfare API error: ${errorText}`);
    }

    return response;
  } else if (selectedProvider === 'custom') {
    const apiKey = payload.apiKey;
    const baseUrl = payload.baseUrl?.trim();

    if (!apiKey) {
      throw new Error("カスタムエンドポイントのAPIキーが設定されていません。設定画面からAPIキーを入力してください。");
    }
    if (!baseUrl) {
      throw new Error("カスタムエンドポイントのURLが設定されていません。設定画面からエンドポイントURLを入力してください。");
    }

    // Accept either a base URL (e.g. https://api.example.com/v1) or a full
    // chat completions URL. Everything else is treated as OpenAI-compatible.
    const endpointUrl = buildOpenAICompatibleUrl(baseUrl, '/chat/completions');

    const response = await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Custom endpoint API Error:", response.status, errorText);
      throw new Error(`カスタムエンドポイント API error: ${errorText}`);
    }

    return response;
  } else {
    const apiKey = payload.apiKey || process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      throw new Error("OpenRouter APIキー (OPENROUTER_API_KEY) が設定されていません。");
    }

    const siteUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000";
    const siteName = "Kint";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": siteUrl,
        "X-Title": siteName,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: model,
        messages: messages,
        temperature: temperature,
        stream: stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenRouter API Error:", response.status, errorText);
      throw new Error(`OpenRouter API error: ${errorText}`);
    }

    return response;
  }
}

function extractTextContent(content: any): string {
  if (typeof content === 'string') {
    return content;
  }
  if (Array.isArray(content)) {
    return content
      .map((part: any) => {
        if (typeof part === 'string') return part;
        if (part && typeof part === 'object') {
          return part.text || part.content || part.value || '';
        }
        return '';
      })
      .join('');
  }
  if (content && typeof content === 'object') {
    return content.text || content.content || content.value || '';
  }
  return '';
}

// This function encapsulates the logic for calling AI APIs (OpenRouter / Gemini / Groq / Numes / Cloudflare).
// It also returns the model's reasoning when the response exposes it.
export async function getAiResponseWithReasoning(
  payload: ChutesApiRequestBody
): Promise<{ reply: string; reasoning?: string }> {
  const response = await getAiResponseRaw(payload, false);
  const data = await response.json();

  if (data.error) {
    const errMsg = typeof data.error === 'string' ? data.error : data.error.message || JSON.stringify(data.error);
    console.error("API error in payload:", data.error);
    throw new Error(`API error: ${errMsg}`);
  }

  const choice = data.choices?.[0];
  const candidate = data.candidates?.[0];
  const result = data.result;

  const rawContent =
    choice?.message?.content ??
    choice?.text ??
    result?.response ??
    result?.choices?.[0]?.message?.content ??
    candidate?.content?.parts?.[0]?.text ??
    data.output ??
    data.response ??
    data.text;

  const split = extractThinking(extractTextContent(rawContent));
  const reply = split.text.trim();

  const messageReasoning =
    choice?.message?.reasoning ??
    choice?.message?.reasoning_content ??
    choice?.message?.reasoning_text ??
    result?.choices?.[0]?.message?.reasoning;

  const reasoning =
    [split.reasoning, typeof messageReasoning === 'string' ? messageReasoning : undefined]
      .filter(Boolean)
      .join('\n\n')
      .trim() || undefined;

  if (!reply && !reasoning) {
    console.error("No reply from API:", JSON.stringify(data));
    if (choice?.finish_reason) {
      throw new Error(`API returned empty response (finish_reason: ${choice.finish_reason}).`);
    }
    throw new Error("No reply from API.");
  }

  return { reply, reasoning };
}

export async function getAiResponse(payload: ChutesApiRequestBody): Promise<string> {
  const { reply } = await getAiResponseWithReasoning(payload);
  return reply;
}

interface ModelListRequest {
  provider?: AIProvider;
  apiKey?: string;
  baseUrl?: string;
  cloudflareAccountId?: string;
}

// Models that are not usable for chat completions are hidden from the picker.
const NON_CHAT_MODEL_PATTERN = /embed|whisper|(^|[\/_-])tts([\/_-]|$)|rerank|moderation/i;

function normalizeModelList(data: any, provider: AIProvider): AvailableModel[] {
  const raw = Array.isArray(data)
    ? data
    : data?.data ?? data?.models ?? data?.result ?? [];

  if (!Array.isArray(raw)) return [];

  const seen = new Set<string>();
  const models: AvailableModel[] = [];

  for (const item of raw) {
    if (!item) continue;

    let id: string;
    let name: string | undefined;

    if (typeof item === 'string') {
      id = item;
    } else if (provider === 'cloudflare') {
      id = item.name || item.id || item.model || '';
      name = item.name;
    } else {
      id = item.id || item.name || item.model || '';
      name = item.name || item.display_name;
    }

    if (!id || typeof id !== 'string') continue;

    // Gemini's OpenAI-compatible list returns IDs prefixed with "models/".
    if (provider === 'gemini') id = id.replace(/^models\//, '');
    if (!id || seen.has(id) || NON_CHAT_MODEL_PATTERN.test(id)) continue;

    seen.add(id);
    models.push({
      id,
      name: name && name !== id ? String(name) : undefined,
    });
  }

  // Free models first, then alphabetical by id.
  const isFree = (model: AvailableModel) =>
    /free/i.test(model.id) || /free/i.test(model.name || '');

  return models.sort((a, b) => {
    const freeDiff = Number(isFree(b)) - Number(isFree(a));
    if (freeDiff !== 0) return freeDiff;
    return a.id.localeCompare(b.id);
  });
}

// Fetches the list of models available for the given provider / endpoint.
export async function getAvailableModels(payload: ModelListRequest): Promise<AvailableModel[]> {
  const provider: AIProvider = payload.provider || 'openrouter';
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  let urls: string[] = [];

  if (provider === 'gemini') {
    const apiKey = payload.apiKey || process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      throw new Error("Gemini APIキーが設定されていません。設定画面からGemini APIキーを入力してください。");
    }
    headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://generativelanguage.googleapis.com/v1beta/openai/models'];
  } else if (provider === 'groq') {
    const apiKey = payload.apiKey || process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("Groq APIキーが設定されていません。設定画面からGroq APIキーを入力してください。");
    }
    headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://api.groq.com/openai/v1/models'];
  } else if (provider === 'numes') {
    const apiKey = payload.apiKey || process.env.NUMES_API_KEY;
    if (!apiKey) {
      throw new Error("Numes APIキーが設定されていません。設定画面からNumes APIキーを入力してください。");
    }
    headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://api.numes.ai/api/v1/models', 'https://api.numes.ai/v1/models'];
  } else if (provider === 'logfare') {
    // /v1/models is public; sending the key also exposes private models.
    const apiKey = payload.apiKey || process.env.LOGFARE_API_KEY;
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://logfare.ai/v1/models'];
  } else if (provider === 'aihubmix') {
    const apiKey = payload.apiKey || process.env.AIHUBMIX_API_KEY;
    if (!apiKey) {
      throw new Error("AIHubMix APIキーが設定されていません。設定画面からAIHubMix APIキーを入力してください。");
    }
    headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://aihubmix.com/v1/models'];
  } else if (provider === 'cloudflare') {
    const apiKey = payload.apiKey || process.env.CLOUDFLARE_API_TOKEN;
    const accountId = payload.cloudflareAccountId || process.env.CLOUDFLARE_ACCOUNT_ID;
    if (!apiKey) {
      throw new Error("Cloudflare APIトークンが設定されていません。設定画面からCloudflare APIトークンを入力してください。");
    }
    if (!accountId) {
      throw new Error("Cloudflare Account IDが設定されていません。設定画面からCloudflare Account IDを入力してください。");
    }
    headers.Authorization = `Bearer ${apiKey}`;
    const base = `https://api.cloudflare.com/client/v4/accounts/${accountId}`;
    urls = [
      `${base}/ai/v1/models`,
      `${base}/ai/models/search?per_page=1000&hide_experimental=true`,
    ];
  } else if (provider === 'custom') {
    if (!payload.apiKey) {
      throw new Error("カスタムエンドポイントのAPIキーが設定されていません。設定画面からAPIキーを入力してください。");
    }
    if (!payload.baseUrl) {
      throw new Error("カスタムエンドポイントのURLが設定されていません。設定画面からエンドポイントURLを入力してください。");
    }
    headers.Authorization = `Bearer ${payload.apiKey}`;
    urls = [buildOpenAICompatibleUrl(payload.baseUrl, '/models')];
  } else {
    const apiKey = payload.apiKey || process.env.OPENROUTER_API_KEY;
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;
    urls = ['https://openrouter.ai/api/v1/models'];
  }

  let lastError: Error | null = null;

  for (const url of urls) {
    try {
      const response = await fetch(url, { headers });
      if (!response.ok) {
        const errorText = await response.text().catch(() => '');
        lastError = new Error(`${response.status}${errorText ? `: ${errorText.slice(0, 300)}` : ''}`);
        continue;
      }

      const data = await response.json();
      const models = normalizeModelList(data, provider);
      if (models.length > 0) return models;

      lastError = new Error('利用可能なモデルが見つかりませんでした。');
    } catch (error: any) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw new Error(`モデル一覧の取得に失敗しました。${lastError ? ` (${lastError.message})` : ''}`);
}
