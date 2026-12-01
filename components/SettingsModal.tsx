import React, { useState } from 'react';
import { FaTimes, FaPlus, FaTrash, FaSyncAlt } from 'react-icons/fa';
import { AIProvider, CustomEndpoint, AvailableModel } from '../lib/types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  provider?: AIProvider;
  setProvider?: (provider: AIProvider) => void;
  customEndpoints?: CustomEndpoint[];
  setCustomEndpoints?: React.Dispatch<React.SetStateAction<CustomEndpoint[]>>;
  selectedCustomEndpointId?: string;
  setSelectedCustomEndpointId?: (id: string) => void;
  providerApiKey?: string;
  providerBaseUrl?: string;
  geminiApiKey?: string;
  setGeminiApiKey?: (key: string) => void;
  groqApiKey?: string;
  setGroqApiKey?: (key: string) => void;
  numesApiKey?: string;
  setNumesApiKey?: (key: string) => void;
  aihubmixApiKey?: string;
  setAihubmixApiKey?: (key: string) => void;
  logfareApiKey?: string;
  setLogfareApiKey?: (key: string) => void;
  cloudflareApiKey?: string;
  setCloudflareApiKey?: (key: string) => void;
  cloudflareAccountId?: string;
  setCloudflareAccountId?: (id: string) => void;
  model: string;
  setModel: (model: string) => void;
  temperature: number;
  setTemperature: (temperature: number) => void;
  useCensorship: boolean;
  setUseCensorship: (useCensorship: boolean) => void;
  streamResponse?: boolean;
  setStreamResponse?: (streamResponse: boolean) => void;
  lineThemeActive: boolean;
  setLineThemeActive: (lineThemeActive: boolean) => void;
  allowAICustomTextColor: boolean;
  setAllowAICustomTextColor: (allowAICustomTextColor: boolean) => void;
  chatFontSize: string;
  setChatFontSize: (chatFontSize: string) => void;
  modelOptions?: any;
}

const SettingSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="space-y-4">
    <h3 className="text-lg font-semibold text-indigo-400 mb-3">{title}</h3>
    <div className="space-y-5 pl-2">{children}</div>
  </div>
);

const ToggleSwitch: React.FC<{ label: string; description: string; enabled: boolean; onToggle: () => void; }> = ({ label, description, enabled, onToggle }) => (
  <div className="flex items-center justify-between">
    <div>
      <label className="text-sm font-medium">{label}</label>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>
    </div>
    <div
      onClick={onToggle}
      className={`relative inline-flex items-center h-6 rounded-full w-11 cursor-pointer transition-colors duration-300 ease-in-out ${
        enabled ? 'bg-indigo-500' : 'bg-slate-400 dark:bg-slate-600'
      }`}
    >
      <span
        className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ease-in-out duration-200 ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </div>
  </div>
);

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  provider = 'openrouter',
  setProvider,
  customEndpoints = [],
  setCustomEndpoints,
  selectedCustomEndpointId = '',
  setSelectedCustomEndpointId,
  providerApiKey,
  providerBaseUrl,
  geminiApiKey = '',
  setGeminiApiKey,
  groqApiKey = '',
  setGroqApiKey,
  numesApiKey = '',
  setNumesApiKey,
  aihubmixApiKey = '',
  setAihubmixApiKey,
  logfareApiKey = '',
  setLogfareApiKey,
  cloudflareApiKey = '',
  setCloudflareApiKey,
  cloudflareAccountId = '',
  setCloudflareAccountId,
  model,
  setModel,
  temperature,
  setTemperature,
  useCensorship,
  setUseCensorship,
  streamResponse = true,
  setStreamResponse,
  lineThemeActive,
  setLineThemeActive,
  allowAICustomTextColor,
  setAllowAICustomTextColor,
  chatFontSize,
  setChatFontSize,
}) => {

  const [availableModels, setAvailableModels] = useState<AvailableModel[]>([]);
  const [modelsSourceKey, setModelsSourceKey] = useState('');
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [modelsError, setModelsError] = useState('');

  if (!isOpen) return null;

  const panelBgColor = isDarkMode ? 'bg-[#1a222d]' : 'bg-white';
  const textColor = isDarkMode ? 'text-[#dbe3ec]' : 'text-slate-700';
  const inputBgColor = isDarkMode ? 'bg-[#232d3a]' : 'bg-slate-100';
  const borderColor = isDarkMode ? 'border-[#3b4a5d]' : 'border-slate-300';

  const selectedEndpoint = customEndpoints.find((ep) => ep.id === selectedCustomEndpointId) || null;

  const addCustomEndpoint = () => {
    if (!setCustomEndpoints) return;
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `custom-${Date.now()}`;
    const newEndpoint: CustomEndpoint = {
      id,
      name: `カスタム ${customEndpoints.length + 1}`,
      baseUrl: '',
      apiKey: '',
      model: '',
    };
    setCustomEndpoints((prev) => [...prev, newEndpoint]);
    if (setSelectedCustomEndpointId) setSelectedCustomEndpointId(id);
  };

  const updateCustomEndpoint = (id: string, patch: Partial<CustomEndpoint>) => {
    if (!setCustomEndpoints) return;
    setCustomEndpoints((prev) => prev.map((ep) => (ep.id === id ? { ...ep, ...patch } : ep)));
  };

  const removeCustomEndpoint = (id: string) => {
    if (!setCustomEndpoints) return;
    const next = customEndpoints.filter((ep) => ep.id !== id);
    setCustomEndpoints(next);
    if (selectedCustomEndpointId === id && setSelectedCustomEndpointId) {
      setSelectedCustomEndpointId(next[0]?.id || '');
    }
  };

  const modelSourceKey = `${provider}|${providerBaseUrl || ''}|${
    provider === 'cloudflare' ? cloudflareAccountId : ''
  }`;

  const handleFetchModels = async () => {
    setIsLoadingModels(true);
    setModelsError('');
    try {
      const response = await fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          apiKey: providerApiKey,
          baseUrl: providerBaseUrl,
          cloudflareAccountId,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || `モデル一覧の取得に失敗しました (${response.status})`);
      }

      const models: AvailableModel[] = Array.isArray(data.models) ? data.models : [];
      if (models.length === 0) {
        throw new Error('利用可能なモデルが見つかりませんでした。');
      }

      setAvailableModels(models);
      setModelsSourceKey(modelSourceKey);
    } catch (error: any) {
      setAvailableModels([]);
      setModelsSourceKey('');
      setModelsError(error?.message || 'モデル一覧の取得に失敗しました。');
    } finally {
      setIsLoadingModels(false);
    }
  };

  const fetchedModelsForCurrentSource =
    modelsSourceKey === modelSourceKey && availableModels.length > 0 ? availableModels : [];


  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`${panelBgColor} ${textColor} p-6 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col`}>
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">設定</h2>
          <button onClick={onClose} className={`p-1.5 rounded-full hover:${isDarkMode?'bg-[#232d3a]/70':'bg-slate-200/70'} transition-colors`}>
            <FaTimes size={22} />
          </button>
        </div>
        <div className="space-y-8 overflow-y-auto custom-scrollbar pr-3 pb-2">
          <SettingSection title="AI設定">
            <div>
              <label className="block text-sm font-medium mb-1.5">APIプロバイダー</label>
              <div className="grid grid-cols-3 gap-1.5 mb-3">
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('openrouter');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'openrouter'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  OpenRouter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('gemini');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'gemini'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  Gemini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('groq');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'groq'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  Groq
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('numes');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'numes'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  Numes
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('aihubmix');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'aihubmix'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  AIHubMix
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('logfare');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'logfare'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  Logfare
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('cloudflare');
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'cloudflare'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  Cloudflare
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (setProvider) setProvider('custom');
                    if (customEndpoints.length === 0) {
                      addCustomEndpoint();
                    } else if (!selectedCustomEndpointId && setSelectedCustomEndpointId) {
                      setSelectedCustomEndpointId(customEndpoints[0].id);
                    }
                  }}
                  className={`py-1.5 px-2 text-xs font-medium rounded-lg border transition-colors ${
                    provider === 'custom'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${inputBgColor} ${textColor} ${borderColor}`
                  }`}
                >
                  カスタム
                </button>
              </div>
            </div>
            {provider === 'gemini' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Gemini APIキー</label>
                <input
                  type="password"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={geminiApiKey}
                  onChange={(e) => setGeminiApiKey && setGeminiApiKey(e.target.value)}
                  placeholder="AIzaSy..."
                />
                <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Google AI Studioで取得したGemini APIキーを入力してください。ブラウザに保存されます。
                </div>
              </div>
            )}
            {provider === 'groq' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Groq APIキー</label>
                <input
                  type="password"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={groqApiKey}
                  onChange={(e) => setGroqApiKey && setGroqApiKey(e.target.value)}
                  placeholder="gsk_..."
                />
                <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Groq Console (console.groq.com) で取得したAPIキーを入力してください。ブラウザに保存されます。
                </div>
              </div>
            )}
            {provider === 'numes' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Numes APIキー</label>
                <input
                  type="password"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={numesApiKey}
                  onChange={(e) => setNumesApiKey && setNumesApiKey(e.target.value)}
                  placeholder="sk-..."
                />
                <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Numesダッシュボード (numes.ai/dashboard/keys) で取得したAPIキーを入力してください。ブラウザに保存されます。
                </div>
              </div>
            )}
            {provider === 'logfare' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Logfare APIキー</label>
                <input
                  type="password"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={logfareApiKey}
                  onChange={(e) => setLogfareApiKey && setLogfareApiKey(e.target.value)}
                  placeholder="ログフェアのAPIキーを入力..."
                />
                <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Logfare (logfare.ai) で取得したAPIキーを入力してください。モデル一覧はキーなしでも取得できます。ブラウザに保存されます。
                </div>
              </div>
            )}
            {provider === 'aihubmix' && (
              <div>
                <label className="block text-sm font-medium mb-1.5">AIHubMix APIキー</label>
                <input
                  type="password"
                  className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={aihubmixApiKey}
                  onChange={(e) => setAihubmixApiKey && setAihubmixApiKey(e.target.value)}
                  placeholder="sk-gateway-..."
                />
                <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  AIHubMixコンソールで発行したAPIキーを入力してください。ブラウザに保存されます。
                </div>
              </div>
            )}
            {provider === 'cloudflare' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Cloudflare APIトークン</label>
                  <input
                    type="password"
                    className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                    value={cloudflareApiKey}
                    onChange={(e) => setCloudflareApiKey && setCloudflareApiKey(e.target.value)}
                    placeholder="APIトークンを入力..."
                  />
                  <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Cloudflareダッシュボードで発行したWorkers AIアクセス用APIトークンを入力してください。
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Cloudflare Account ID</label>
                  <input
                    type="text"
                    className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                    value={cloudflareAccountId}
                    onChange={(e) => setCloudflareAccountId && setCloudflareAccountId(e.target.value)}
                    placeholder="アカウントID (32桁の16進数)"
                  />
                  <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    CloudflareダッシュボードのURLまたは右サイドバーにあるAccount IDを入力してください。
                  </div>
                </div>
              </div>
            )}
            {provider === 'custom' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium">カスタムエンドポイント</label>
                  <button
                    type="button"
                    onClick={addCustomEndpoint}
                    className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                  >
                    <FaPlus size={10} /> 追加
                  </button>
                </div>
                {customEndpoints.length === 0 ? (
                  <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    まだエンドポイントがありません。「追加」からOpenAI互換APIを登録してください。
                  </p>
                ) : (
                  <div className="space-y-2">
                    {customEndpoints.map((ep) => {
                      const isSelected = ep.id === selectedCustomEndpointId;
                      return (
                        <div
                          key={ep.id}
                          className={`flex items-center gap-2 rounded-lg border transition-colors ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-500/10'
                              : `${borderColor} ${isDarkMode ? 'hover:bg-[#2b3745]/60' : 'hover:bg-slate-50'}`
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCustomEndpointId && setSelectedCustomEndpointId(ep.id)}
                            className="flex-1 min-w-0 text-left px-3 py-2"
                          >
                            <span className={`block text-sm font-medium truncate ${isSelected ? 'text-indigo-400' : ''}`}>
                              {ep.name || '名称未設定'}
                            </span>
                            <span className={`block text-xs truncate ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              {ep.baseUrl || 'URL未設定'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => removeCustomEndpoint(ep.id)}
                            aria-label={`${ep.name || 'エンドポイント'}を削除`}
                            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <FaTrash size={12} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
                {selectedEndpoint && (
                  <div className="space-y-3 pt-1">
                    <div>
                      <label className="block text-sm font-medium mb-1.5">表示名</label>
                      <input
                        type="text"
                        className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                        value={selectedEndpoint.name}
                        onChange={(e) => updateCustomEndpoint(selectedEndpoint.id, { name: e.target.value })}
                        placeholder="例: 自宅サーバー / Ollama"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">エンドポイントURL</label>
                      <input
                        type="text"
                        inputMode="url"
                        className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                        value={selectedEndpoint.baseUrl}
                        onChange={(e) => updateCustomEndpoint(selectedEndpoint.id, { baseUrl: e.target.value })}
                        placeholder="https://api.example.com/v1"
                      />
                      <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        OpenAI互換APIのベースURL。末尾の /chat/completions は自動で補完されます。
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5">APIキー</label>
                      <input
                        type="password"
                        className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                        value={selectedEndpoint.apiKey}
                        onChange={(e) => updateCustomEndpoint(selectedEndpoint.id, { apiKey: e.target.value })}
                        placeholder="sk-..."
                      />
                      <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                        このエンドポイント専用のAPIキーです。ブラウザ（localStorage）にのみ保存されます。
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={`block text-sm font-medium`}>AIモデル</label>
                <button
                  type="button"
                  onClick={handleFetchModels}
                  disabled={isLoadingModels}
                  className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <FaSyncAlt size={10} className={isLoadingModels ? 'animate-spin' : ''} />
                  {isLoadingModels ? '取得中...' : '一覧を取得'}
                </button>
              </div>
              <input
                type="text"
                className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder={
                  provider === 'gemini'
                    ? "例: gemini-2.5-flash"
                    : provider === 'groq'
                    ? "例: llama-3.3-70b-versatile"
                    : provider === 'numes'
                    ? "例: openai/gpt-6-luna"
                    : provider === 'aihubmix'
                    ? "例: gpt-4o-mini / gemini-2.5-flash"
                    : provider === 'logfare'
                    ? "例: logfare/auto / kimi-k2.5"
                    : provider === 'cloudflare'
                    ? "例: @cf/meta/llama-3.1-8b-instruct"
                    : provider === 'custom'
                    ? "例: gpt-4o-mini / llama3.1"
                    : "例: xiaomi/mimo-v2-flash:free"
                }
              />
              {fetchedModelsForCurrentSource.length > 0 && (
                <select
                  className={`w-full mt-2 px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                  value={fetchedModelsForCurrentSource.some((m) => m.id === model) ? model : ''}
                  onChange={(e) => {
                    if (e.target.value) setModel(e.target.value);
                  }}
                >
                  <option value="">モデルを選択 ({fetchedModelsForCurrentSource.length}件)</option>
                  {fetchedModelsForCurrentSource.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name ? `${m.name} — ${m.id}` : m.id}
                    </option>
                  ))}
                </select>
              )}
              {modelsError && (
                <div className="text-xs mt-1.5 text-red-500 break-words">{modelsError}</div>
              )}
              <div className={`text-xs mt-1.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {provider === 'gemini'
                  ? 'Geminiのモデル名を入力してください (例: gemini-2.5-flash, gemini-1.5-flash)'
                  : provider === 'groq'
                  ? 'Groqのモデル名を入力してください (例: llama-3.3-70b-versatile, llama-3.1-8b-instant)'
                  : provider === 'numes'
                  ? 'NumesのモデルIDを入力してください (例: openai/gpt-6-luna)'
                  : provider === 'aihubmix'
                  ? 'AIHubMixのモデルIDを入力してください (例: gpt-4o-mini, gemini-2.5-flash)'
                  : provider === 'logfare'
                  ? 'LogfareのモデルIDを入力してください (例: logfare/auto, kimi-k2.5)'
                  : provider === 'cloudflare'
                  ? 'Cloudflare Workers AIのモデル名を入力してください (例: @cf/meta/llama-3.1-8b-instruct)'
                  : provider === 'custom'
                  ? '選択中のカスタムエンドポイントで使うモデルIDを入力してください。'
                  : 'OpenRouterなどのモデルIDを直接入力してください。'}
                {' '}「一覧を取得」でエンドポイントからモデル一覧を読み込み、選択できます。
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                  <label className={`block text-sm font-medium`}>Temperature (創造性)</label>
                  <span className="text-sm font-mono text-indigo-400">{temperature.toFixed(1)}</span>
              </div>
              <input type="range" min="0.1" max="1.5" step="0.1" value={temperature} onChange={(e) => setTemperature(parseFloat(e.target.value))} className={`w-full h-2 rounded-lg appearance-none cursor-pointer ${isDarkMode ? 'bg-[#232d3a] accent-indigo-500' : 'bg-slate-200 accent-indigo-500'}`} />
            </div>
            <ToggleSwitch
              label="検閲を使用"
              description="AIの応答に検閲を適用します。"
              enabled={useCensorship}
              onToggle={() => setUseCensorship(!useCensorship)}
            />
            <ToggleSwitch
              label="ストリーミング応答"
              description="AIの返答をリアルタイムに流し込み表示します。"
              enabled={streamResponse}
              onToggle={() => setStreamResponse && setStreamResponse(!streamResponse)}
            />
          </SettingSection>

          <SettingSection title="表示設定">
            <ToggleSwitch
                label="LINE風テーマ"
                description="チャット画面をLINEのようなデザインに変更します。"
                enabled={lineThemeActive}
                onToggle={() => setLineThemeActive(!lineThemeActive)}
              />
            <ToggleSwitch
              label="AIによる文字色指定を許可"
              description="AIが応答にC(red)[テキスト]Cのような形式で色を指定できるようにします。"
              enabled={allowAICustomTextColor}
              onToggle={() => setAllowAICustomTextColor(!allowAICustomTextColor)}
            />
            <div>
              <label className={`block text-sm font-medium mb-1.5`}>チャットフォントサイズ</label>
              <select
                className={`w-full px-3 py-2.5 border rounded-lg text-sm shadow-sm ${inputBgColor} ${textColor} ${borderColor} focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors`}
                value={chatFontSize}
                onChange={(e) => setChatFontSize(e.target.value)}
              >
                <option value="text-xs">極小</option>
                <option value="text-sm">小</option>
                <option value="text-base">標準</option>
                <option value="text-lg">大</option>
              </select>
            </div>
          </SettingSection>
        </div>
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
            <button onClick={onClose} className={`w-full px-6 py-2.5 rounded-lg text-white font-medium bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition-colors duration-150 shadow-md`}>
                閉じる
            </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
