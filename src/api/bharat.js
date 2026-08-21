export const bharatTranslate = async (text, sourceLang, targetLang) => {
  const response = await fetch('https://api.bharatrouter.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_BHARAT_ROUTER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: `You are an expert translator. The user has provided a text in ${sourceLang}. Translate it to ${targetLang}. Return your response strictly as a JSON object with two keys: "translation" (the translated text in the native script of ${targetLang}) and "transcript_pronunciation" (the phonetic English/Hinglish pronunciation of the ORIGINAL ${sourceLang} text). Output NOTHING else, just the JSON.`
        },
        {
          role: 'user',
          content: text
        }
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
