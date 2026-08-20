export const sarvamSTT = async (audioBlob, languageCode) => {
  const formData = new FormData();
  formData.append('file', audioBlob, 'audio.wav');
  formData.append('model', 'saaras:v3'); 
  
  const response = await fetch('https://api.sarvam.ai/speech-to-text', {
    method: 'POST',
    headers: {
      'api-subscription-key': import.meta.env.VITE_SARVAM_API_KEY
    },
    body: formData
  });
  
  if (!response.ok) throw new Error('STT failed');
  const data = await response.json();
  return data.transcript;
};

export const sarvamTranslate = async (text, sourceLang, targetLang) => {
  const response = await fetch('https://api.sarvam.ai/translate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': import.meta.env.VITE_SARVAM_API_KEY
    },
    body: JSON.stringify({
      input: [text],
      source_language_code: sourceLang,
      target_language_code: targetLang,
      speaker_gender: 'Male',
      mode: 'formal',
      model: 'mayura:v1'
    })
  });
  
  if (!response.ok) throw new Error('Translation failed');
  const data = await response.json();
  return data.translations[0].translated_text;
};

export const sarvamTTS = async (text, targetLang) => {
  const response = await fetch('https://api.sarvam.ai/text-to-speech', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': import.meta.env.VITE_SARVAM_API_KEY
    },
    body: JSON.stringify({
      inputs: [text],
      target_language_code: targetLang,
      speaker: 'meera',
      pitch: 0,
      pace: 1.0,
      loudness: 1.5,
      speech_sample_rate: 8000,
      enable_preprocessing: true,
      model: 'bulbul:v3'
    })
  });
  
  if (!response.ok) throw new Error('TTS failed');
  const data = await response.json();
  // returns base64 audio
  return data.audios[0];
};
