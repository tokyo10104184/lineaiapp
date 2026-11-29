// Helpers for models that expose their reasoning/thinking process separately
// from the final answer (either as tagged text or as streaming delta fields).

export interface ThinkingResult {
  text: string;
  reasoning?: string;
}

const TAGGED_PATTERNS: RegExp[] = [
  /<think>([\s\S]*?)<\/think>/gi,
  /<thinking>([\s\S]*?)<\/thinking>/gi,
  /\[思考\]([\s\S]*?)\[\/思考\]/gi,
  /（思考中）([\s\S]*?)（ここまで）/g,
];

// Splits inline thinking tags out of a reply so the answer can be displayed
// normally while the reasoning is stored for the collapsible "思考過程" view.
export function extractThinking(raw: string): ThinkingResult {
  if (!raw) return { text: '' };

  let text = raw;
  const parts: string[] = [];
  const push = (value: string) => {
    const trimmed = value.trim();
    if (trimmed) parts.push(trimmed);
  };

  for (const pattern of TAGGED_PATTERNS) {
    text = text.replace(pattern, (_match, captured) => {
      push(captured || '');
      return '';
    });
  }

  text = text.replace(
    /\*\*思考過程\*\*([\s\S]*?)(?:\*\*(?:回答|返答)\*\*|$)/gi,
    (_match, captured) => {
      push(captured || '');
      return '';
    }
  );

  text = text.replace(
    /^\s*\[思考プロセス\]([\s\S]*?)(?=(\r?\n){2}|$)/gim,
    (_match, captured) => {
      push(captured || '');
      return '';
    }
  );

  text = text.replace(/\*\*(?:回答|返答)\*\*/g, '').trim();

  return {
    text,
    reasoning: parts.length > 0 ? parts.join('\n\n') : undefined,
  };
}

// Reasoning field names differ between OpenAI-compatible providers.
export function extractDeltaReasoning(delta: any): string {
  if (!delta) return '';

  const candidates = [
    delta.reasoning,
    delta.reasoning_content,
    delta.reasoning_text,
    delta.partial_reasoning,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim()) return candidate;
  }

  return '';
}
