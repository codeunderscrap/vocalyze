export const bharatTranslate = async (text, sourceLang, targetLang, history = []) => {
  const apiKey = import.meta.env.VITE_BHARAT_ROUTER_API_KEY;

  const historyMessages = history.map(msg => ({
    role: msg.role,
    content: msg.content
  }));

  const systemPrompt = `You are a world-class, human-like linguistic translator.
The user is speaking in ${sourceLang} and you must translate to ${targetLang}.
You will be provided with the ongoing conversation history for context.

CRITICAL INSTRUCTIONS:
1. Deeply analyze the slang, colloquialisms, tone, and cultural context of the new sentence just as a bilingual human brain would.
2. Evaluate the sentence IN RELATION to the provided conversation history to understand the correct pronouns, subject, and topic.
3. Formulate the most accurate translation based on INTENT and MEANING, strictly avoiding robotic, literal word-for-word translations.

Return your response strictly as a JSON object with the following keys:
- "cultural_analysis": Identify any slang, idioms, or cultural context.
- "draft_translation": Create a literal initial translation.
- "critique": Evaluate why the draft sounds unnatural or misses the context.
- "translation": the final context-aware translated text in the native script of ${targetLang}.
- "transcript_pronunciation": the phonetic English/Hinglish pronunciation of the ORIGINAL ${sourceLang} text just spoken.

Output NOTHING else, just the JSON.`;

  const response = await fetch('https://api.bharatrouter.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-oss-120b',
      messages: [
        { role: 'system', content: systemPrompt },
        ...historyMessages,
        { role: 'user', content: text }
      ]
    })
  });
  
  if (!response.ok) {
    throw new Error(`Bharat Router Translation failed with status ${response.status}`);
  }

  const data = await response.json();
  const result = data.choices[0].message.content;
  
  try {
    const cleanJson = result.replace(/```json/gi, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson);
  } catch (e) {
    return { translation: result, transcript_pronunciation: '' };
  }
};
