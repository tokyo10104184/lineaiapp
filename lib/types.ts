export interface Message {
  id: string;
  sender: 'user' | string
  text: string
  timestamp: Date
  isRead?: boolean
  imageUrl?: string
  isEditing?: boolean;
  originalText?: string;
  editHistory?: string[];
  reasoning?: string;
  appliedScenario?: string;
}

// Summary of messages that fell outside the recent-message window.
export interface ConversationMemory {
  summary: string;
  messageCount: number;
}

export interface EmotionGauges {
  intimacy: number;
  trust: number;
  mood: number;
  dependence: number;
  excitement: number;
  jealousy: number;
  curiosity: number;
  comfort: number;
  pleasure: number;
}

export interface Character {
  id: string; // Local ID
  public_id?: string | null; // DB UUID for public characters
  name: string
  description: string
  systemPrompt: string
  icon: string
  isPublic: boolean
  author_id?: string; // Anonymous User ID of the creator
  parent_id?: string | null; // For remixes: ID of the original public character
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  characterId: string
  isCharToCharConversation?: boolean
  participantCharacterIds?: [string, string]
  charToCharMode?: 'auto' | 'battle' | 'debate';
  debateTheme?: string;
  participantModels?: [string, string];
  isGroupChat?: boolean;
  groupParticipantIds?: string[];
}

export type AIProvider = 'openrouter' | 'gemini' | 'groq' | 'numes' | 'cloudflare' | 'aihubmix' | 'logfare' | 'custom';

// User-defined OpenAI-compatible endpoint. Each entry keeps its own API key,
// which is persisted locally in the browser (localStorage).
export interface CustomEndpoint {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
}

export interface AvailableModel {
  id: string;
  name?: string;
}

export interface ChutesApiRequestBody {
  model: string;
  messages: Array<{ role: string; content: string }>;
  temperature: number;
  useCensorship: boolean;
  imageDataUrl?: string;
  provider?: AIProvider;
  apiKey?: string;
  cloudflareAccountId?: string;
  baseUrl?: string;
  stream?: boolean;
}
