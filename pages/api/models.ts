import type { NextApiRequest, NextApiResponse } from 'next';
import { getAvailableModels } from '../../lib/ai';
import { AIProvider } from '../../lib/types';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' });
    return;
  }

  const { provider, apiKey, baseUrl, cloudflareAccountId } = req.body as {
    provider?: AIProvider;
    apiKey?: string;
    baseUrl?: string;
    cloudflareAccountId?: string;
  };

  try {
    const models = await getAvailableModels({ provider, apiKey, baseUrl, cloudflareAccountId });
    res.status(200).json({ models });
  } catch (error: any) {
    console.error('Error in /api/models:', error);
    res.status(500).json({ error: error.message || 'モデル一覧の取得に失敗しました。' });
  }
}
