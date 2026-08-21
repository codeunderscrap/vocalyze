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
          content: `You are an expert translator. Translate the user's text from ${sourceLang} to ${targetLang}. Return your response strictly as a JSON object with two keys: "text" (the translated text in the native script) and "pronunciation" (the phonetic English/Hinglish pronunciation of the translated text). Output NOTHING else, just the JSON.`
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
    return { text: result, pronunciation: '' };
  }
};
