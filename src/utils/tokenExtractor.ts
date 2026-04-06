// Token format patterns with category mapping
export const formatPatterns = [
  { name: 'OpenAI Project', category: 'aiModels', regex: /sk-proj-[a-zA-Z0-9_\-]{40,}/g },
  { name: 'OpenAI', category: 'aiModels', regex: /sk-[a-zA-Z0-9]{30,}/g },
  { name: 'Claude', category: 'aiModels', regex: /sk-ant-(?:api03-)?[a-zA-Z0-9-]{40,}/g },
  { name: 'Gemini', category: 'aiModels', regex: /AIza[a-zA-Z0-9_-]{35}/g },
  { name: 'DeepSeek/SiliconFlow/Aliyun', category: 'aiModels', regex: /sk-[a-fA-F0-9]{32}/g },
  { name: 'Qwen/DashScope/Baichuan', category: 'aiModels', regex: /sk-[a-zA-Z0-9]{28,32}/g },
  { name: 'Zhipu/ChatGLM', category: 'aiModels', regex: /[a-zA-Z0-9]{32}\.[a-zA-Z0-9]{8,}/g },
  { name: 'OpenRouter', category: 'aiModels', regex: /sk-or-v1-[a-f0-9]{64}/g },
  { name: 'Kimi', category: 'aiModels', regex: /sk-[a-zA-Z0-9]{45,}/g },
  { name: 'Context7', category: 'devTools', regex: /ctx7sk-[a-zA-Z0-9\-]{32,}/g },
  { name: 'Groq', category: 'aiModels', regex: /gsk_[a-zA-Z0-9]{50,}/g },
  { name: 'X-Grok', category: 'aiModels', regex: /xai-[a-zA-Z0-9]{60,}/g },
  { name: 'ElevenLabs', category: 'apiServices', regex: /sk_[a-fA-F0-9]{48}/g },
  { name: 'MongoDB URI', category: 'database', regex: /mongodb\+srv:\/\/[a-zA-Z0-9._-]+:[a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-z]{2,}/g },
  { name: 'UUID/Doubao/Volcengine', category: 'aiModels', regex: /(?<![a-zA-Z0-9\-_])[a-fA-F0-9]{8}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{4}-[a-fA-F0-9]{12}(?![a-zA-Z0-9\-_])/g },
  { name: 'AWS Access Key', category: 'cloudServices', regex: /(?<![a-zA-Z0-9\-_])AKIA[0-9A-Z]{16}(?![a-zA-Z0-9\-_])/g },
  { name: 'GitHub', category: 'devTools', regex: /gh[pous]_[a-zA-Z0-9]{36,}/g },
  { name: 'Stripe Key', category: 'payment', regex: /[ps]k_(?:live|test)_[a-zA-Z0-9]{24,}/g },
  { name: 'Telegram Bot Token', category: 'communication', regex: /[0-9]{8,15}:[a-zA-Z0-9_-]{35}/g },
  { name: 'MD5/Weather API', category: 'apiServices', regex: /(?<![a-zA-Z0-9\-_])[a-fA-F0-9]{32}(?![a-zA-Z0-9\-_])/g },
];

// Key-value patterns for environment variable style detection
export const kvPatterns = [
  { name: 'OpenAI', category: 'aiModels', regex: /(?:OPENAI_API_KEY|API_KEY|API-KEY)\s*[:=]\s*['"]?([a-zA-Z0-9-]{20,})['"]?/gi },
  { name: 'DeepSeek', category: 'aiModels', regex: /(?:DEEPSEEK_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9-]{20,})['"]?/gi },
  { name: 'Qwen/DashScope', category: 'aiModels', regex: /(?:DASHSCOPE_API_KEY|QWEN_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9-]{20,})['"]?/gi },
  { name: 'Doubao/Volcengine', category: 'aiModels', regex: /(?:ARK_API_KEY|VOLCENGINE_API_KEY)\s*[:=]\s*['"]?([a-fA-F0-9-]{20,})['"]?/gi },
  { name: 'Zhipu', category: 'aiModels', regex: /(?:ZHIPUAI_API_KEY|ZHIPU_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9.]{20,})['"]?/gi },
  { name: 'SiliconFlow', category: 'aiModels', regex: /(?:SILICON_FLOW_KEY|SILICON_FLOW_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9]{32})['"]?/gi },
  { name: 'Kimi', category: 'aiModels', regex: /(?:KIMI_API_KEY|MOONSHOT_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9]{40,})['"]?/gi },
  { name: 'Groq', category: 'aiModels', regex: /(?:GROQ_API_KEY)\s*[:=]\s*['"]?([a-zA-Z0-9_]{40,})['"]?/gi },
  { name: 'MongoDB', category: 'database', regex: /(?:MONGODB_URI|MONGO_URI|DATABASE_URL)\s*[:=]\s*['"]?([a-zA-Z0-9+:/.@_-]+)['"]?/gi },
  { name: 'Telegram', category: 'communication', regex: /(?:TELEGRAM_BOT_TOKEN|BOT_TOKEN)\s*[:=]\s*['"]?([0-9]{8,15}:[a-zA-Z0-9_-]{35})['"]?/gi },
  { name: 'AWS', category: 'cloudServices', regex: /(?:AWS_ACCESS_KEY_ID)\s*[:=]\s*['"]?(AKIA[0-9A-Z]{16})['"]?/gi },
  { name: 'GitHub', category: 'devTools', regex: /(?:GITHUB_TOKEN|GH_TOKEN)\s*[:=]\s*['"]?(gh[pous]_[a-zA-Z0-9]{36,})['"]?/gi },
  { name: 'Stripe', category: 'payment', regex: /(?:STRIPE_SECRET_KEY)\s*[:=]\s*['"]?([ps]k_(?:live|test)_[a-zA-Z0-9]{24,})['"]?/gi },
];

export interface ExtractedToken {
  provider: string;
  token: string;
  category: string;
  filePath?: string;
  source: 'clipboard' | 'image' | 'manual';
}

export function performIntelligentScan(content: string, source: ExtractedToken['source'] = 'clipboard', filePath = ''): ExtractedToken[] {
  const results = new Map<string, ExtractedToken>();
  const lines = content.split('\n');

  for (const line of lines) {
    if (line.trim().length === 0) continue;

    // Format pattern matching
    for (const pattern of formatPatterns) {
      const globalRegex = new RegExp(pattern.regex.source, 'g');
      let match: RegExpExecArray | null;
      while ((match = globalRegex.exec(line)) !== null) {
        const tokenValue = match[0];
        
        // Skip if substring of already found token
        let isSubString = false;
        for (const existingToken of results.keys()) {
          if (existingToken.includes(tokenValue)) {
            isSubString = true;
            break;
          }
        }

        if (!isSubString && !results.has(tokenValue)) {
          let extractedName = pattern.name;

          // Look backward to find variable/key name
          const beforeToken = line.substring(0, match.index);
          const keyMatch = beforeToken.match(/([a-zA-Z0-9_\-\s\.]{1,50})\s*[:=]\s*['"]?\s*$/) 
                           || beforeToken.match(/([a-zA-Z0-9_\-\s\.]{1,50})\s+['"]?\s*$/);
          if (keyMatch && keyMatch[1]) {
            let extracted = keyMatch[1].trim();
            extracted = extracted.replace(/^(const|let|var|export|default)\s+/, '');
            if (extracted) {
              extractedName = extracted;
            }
          }

          results.set(tokenValue, {
            provider: extractedName,
            token: tokenValue,
            category: pattern.category,
            filePath,
            source
          });
        }
      }
    }

    // Key-value pattern matching
    for (const pattern of kvPatterns) {
      const globalRegex = new RegExp(pattern.regex.source, 'gi');
      let match: RegExpExecArray | null;
      while ((match = globalRegex.exec(line)) !== null) {
        const tokenValue = match[1];
        
        let isSubString = false;
        for (const existingToken of results.keys()) {
          if (existingToken.includes(tokenValue)) {
            isSubString = true;
            break;
          }
        }

        if (!isSubString && !results.has(tokenValue)) {
          let extractedName = pattern.name;
          const lineStr = line.substring(0, match.index + match[0].indexOf(tokenValue));
          const keyMatch = lineStr.match(/([a-zA-Z0-9_\-\s\.]{1,50})\s*[:=]\s*['"]?\s*$/) 
                           || lineStr.match(/([a-zA-Z0-9_\-\s\.]{1,50})\s+['"]?\s*$/);
          if (keyMatch && keyMatch[1]) {
            let extracted = keyMatch[1].trim();
            extracted = extracted.replace(/^(const|let|var|export|default)\s+/, '');
            if (extracted) {
              extractedName = extracted;
            }
          }

          results.set(tokenValue, {
            provider: extractedName,
            token: tokenValue,
            category: pattern.category,
            filePath,
            source
          });
        }
      }
    }
  }

  // Fallback for short texts without newlines
  if (results.size === 0 && content.length >= 10 && content.length < 500 && !content.includes('\n')) {
    results.set(content.trim(), {
      provider: 'Unknown Context',
      token: content.trim(),
      category: 'aiModels',
      filePath,
      source
    });
  }

  return Array.from(results.values());
}
