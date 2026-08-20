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
          content: `You are an expert translator. Translate the user's text from ${sourceLang} to ${targetLang}. Output ONLY the translated text, with no extra conversation.`
        },
        {
          role: 'user',
          content: text
        }
      ]
    })
  });
  
  if (!response.ok) throw new Error('Bharat Router Translation failed');
  const data = await response.json();
  return data.choices[0].message.content.trim();
};
