const openAiEndpoint = 'https://api.openai.com/v1/chat/completions';

const buildPrompt = (transcript) => `You are an expert meeting notes assistant.
Analyze the transcript below and return ONLY valid JSON with this exact shape:
{
  "summary": "string",
  "actionItems": [
    {
      "task": "string",
      "assignee": "string",
      "deadline": "string",
      "status": "open"
    }
  ],
  "importantPoints": ["string"],
  "decisions": ["string"],
  "detectedPeople": ["string"]
}

Rules:
- Keep the summary concise and useful.
- Include action items even if the assignee or deadline is not explicit. Use empty strings when missing.
- Extract deadlines exactly when present.
- Do not include markdown fences.
- Do not add extra keys.

Transcript:
${transcript}`;

const stripCodeFences = (text) => text.replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();

const safeJsonParse = (text) => {
  const cleaned = stripCodeFences(text);
  const jsonStart = cleaned.indexOf('{');
  const jsonEnd = cleaned.lastIndexOf('}');

  if (jsonStart === -1 || jsonEnd === -1) {
    throw new Error('No JSON object found in AI response');
  }

  const candidate = cleaned.slice(jsonStart, jsonEnd + 1);
  return JSON.parse(candidate);
};

const splitSentences = (text) =>
  text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

const extractNames = (text) => {
  const matches = text.match(/\b[A-Z][a-z]+\s[A-Z][a-z]+\b/g) || [];
  return [...new Set(matches)].slice(0, 8);
};

const extractDeadline = (sentence) => {
  const deadlinePatterns = [
    /\bby\s+(?:the\s+end\s+of\s+)?(?:today|tomorrow|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i,
    /\bby\s+[A-Z][a-z]+(?:\s\d{1,2}(?:st|nd|rd|th)?(?:,\s*\d{4})?)?/i,
    /\bnext\s+(?:week|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\b/i,
    /\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/
  ];

  for (const pattern of deadlinePatterns) {
    const match = sentence.match(pattern);
    if (match) {
      return match[0];
    }
  }

  return '';
};

const isActionSentence = (sentence) =>
  /\b(should|need to|needs to|must|follow up|follow-up|action item|action required|please|assign|complete|deliver|send|prepare|review|update)\b/i.test(sentence);

const extractAssignee = (sentence, names) => {
  for (const name of names) {
    if (sentence.includes(name)) {
      return name;
    }
  }

  const directAssign = sentence.match(/\b([A-Z][a-z]+\s[A-Z][a-z]+)\s+(?:to|will|should|needs to|must)\b/);
  return directAssign ? directAssign[1] : '';
};

const localAnalyzeTranscript = (transcript) => {
  const sentences = splitSentences(transcript);
  const names = extractNames(transcript);
  const actionItems = [];
  const importantPoints = [];
  const decisions = [];

  sentences.forEach((sentence) => {
    if (isActionSentence(sentence) && actionItems.length < 8) {
      actionItems.push({
        task: sentence.replace(/^[-*•]\s*/, '').trim(),
        assignee: extractAssignee(sentence, names),
        deadline: extractDeadline(sentence),
        status: 'open'
      });
      return;
    }

    if (/\b(decided|decision|agreed|approved|confirmed)\b/i.test(sentence) && decisions.length < 6) {
      decisions.push(sentence.trim());
      return;
    }

    if (importantPoints.length < 8) {
      importantPoints.push(sentence.trim());
    }
  });

  return {
    summary: sentences.slice(0, 3).join(' '),
    actionItems,
    importantPoints: importantPoints.slice(0, 6),
    decisions: decisions.slice(0, 6),
    detectedPeople: names
  };
};

const parseAIResponse = (text) => {
  try {
    const parsed = safeJsonParse(text);
    return {
      summary: parsed.summary || '',
      actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
      importantPoints: Array.isArray(parsed.importantPoints) ? parsed.importantPoints : [],
      decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      detectedPeople: Array.isArray(parsed.detectedPeople) ? parsed.detectedPeople : []
    };
  } catch (error) {
    return null;
  }
};

const callOpenAI = async (transcript) => {
  const response = await fetch(openAiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.2,
      messages: [
        { role: 'system', content: 'You extract meeting summaries and tasks in strict JSON only.' },
        { role: 'user', content: buildPrompt(transcript) }
      ]
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI request failed with status ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || '';
  const parsed = parseAIResponse(content);

  if (!parsed) {
    throw new Error('Unable to parse OpenAI response');
  }

  return parsed;
};

const callGemini = async (transcript) => {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${process.env.GEMINI_MODEL || 'gemini-1.5-flash'}:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildPrompt(transcript) }]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json'
        }
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Gemini request failed with status ${response.status}`);
  }

  const data = await response.json();
  const content = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || '';
  const parsed = parseAIResponse(content);

  if (!parsed) {
    throw new Error('Unable to parse Gemini response');
  }

  return parsed;
};

export const analyzeTranscript = async (transcript) => {
  const provider = (process.env.AI_PROVIDER || '').toLowerCase();
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);

  try {
    if ((provider === 'openai' || !provider) && hasOpenAI) {
      return await callOpenAI(transcript);
    }

    if (provider === 'gemini' && hasGemini) {
      return await callGemini(transcript);
    }

    if (hasOpenAI) {
      return await callOpenAI(transcript);
    }

    if (hasGemini) {
      return await callGemini(transcript);
    }
  } catch (error) {
    console.warn('AI provider failed, falling back to local extraction:', error.message);
  }

  return localAnalyzeTranscript(transcript);
};
