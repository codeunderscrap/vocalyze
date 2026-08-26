export const groqSTT = async (audioBlob, languageCode, history = []) => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.wav');
  formData.append('model', 'whisper-large-v3');
  
  if (languageCode) {
    formData.append('language', languageCode.split('-')[0]); // e.g., 'kn' from 'kn-IN'
  }
  
  if (history && history.length > 0) {
    const recentContext = history
      .filter(msg => msg.role === 'user')
      .map(msg => msg.content)
      .join('. ');
    if (recentContext) {
      formData.append('prompt', recentContext.slice(-200));
    }
  }
  
  formData.append('temperature', '0'); // Force deterministic output
  formData.append('response_format', 'json');
  
  const response = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${import.meta.env.VITE_GROQ_API_KEY}`
    },
    body: formData
  });
  
  if (!response.ok) throw new Error('Groq STT failed');
  const data = await response.json();
  return data.text;
};
