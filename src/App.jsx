import { useState, useRef } from 'react'
import { groqSTT } from './api/groq'
import { bharatTranslate } from './api/bharat'

const LANGUAGES = [
  { code: 'hi-IN', label: 'Hindi' },
  { code: 'kn-IN', label: 'Kannada' },
  { code: 'en-IN', label: 'English' },
  { code: 'te-IN', label: 'Telugu' },
  { code: 'ta-IN', label: 'Tamil' },
  { code: 'mr-IN', label: 'Marathi' },
]

function App() {
  const [sourceLang, setSourceLang] = useState('kn-IN')
  const [targetLang, setTargetLang] = useState('en-IN')
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [transcriptPronunciation, setTranscriptPronunciation] = useState('')
  const [translation, setTranslation] = useState('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [autoPlayAudio, setAutoPlayAudio] = useState(true)
  const [conversationHistory, setConversationHistory] = useState([])
  
  const clearHistory = () => setConversationHistory([])
  
  const mediaRecorder = useRef(null)
  const audioChunks = useRef([])

  const startRecording = async () => {
    try {
      // Unlock Web Speech API
      if ('speechSynthesis' in window) {
        const dummy = new SpeechSynthesisUtterance('');
        dummy.volume = 0;
        window.speechSynthesis.speak(dummy);
        window.speechSynthesis.cancel();
        window.speechSynthesis.getVoices();
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      })
      mediaRecorder.current = new MediaRecorder(stream)
      
      mediaRecorder.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunks.current.push(event.data)
        }
      }

      mediaRecorder.current.onstop = async () => {
        const audioBlob = new Blob(audioChunks.current, { type: 'audio/wav' })
        audioChunks.current = []
        await processAudio(audioBlob)
      }

      mediaRecorder.current.start()
      setIsRecording(true)
      setTranscript('')
      setTranscriptPronunciation('')
      setTranslation('')
    } catch (err) {
      console.error('Error accessing microphone:', err)
      alert('Microphone access is required for Vocalyze.')
    }
  }

  const stopRecording = () => {
    if (mediaRecorder.current && mediaRecorder.current.state === 'recording') {
      mediaRecorder.current.stop()
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop())
      setIsRecording(false)
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const processAudio = async (blob) => {
    setIsProcessing(true)
    try {
      setTranscript('Analyzing audio...')
      const transcribedText = await groqSTT(blob, sourceLang, conversationHistory)
      setTranscript(transcribedText)
      
      if (!transcribedText || transcribedText.trim() === '') {
        setIsProcessing(false)
        return
      }

      setTranslation('Generating translation...')
      const sourceLabel = LANGUAGES.find(l => l.code === sourceLang)?.label || sourceLang
      const targetLabel = LANGUAGES.find(l => l.code === targetLang)?.label || targetLang
      
      const translatedData = await bharatTranslate(transcribedText, sourceLabel, targetLabel, conversationHistory)
      
      const finalTranslation = typeof translatedData === 'string' ? translatedData : (translatedData.translation || translatedData.text || '')
      setTranslation(finalTranslation)
      
      if (translatedData.transcript_pronunciation) {
        setTranscriptPronunciation(translatedData.transcript_pronunciation)
      }

      // Keep only the last 10 exchanges for context memory
      setConversationHistory(prev => [
        ...prev,
        { role: 'user', content: transcribedText },
        { role: 'assistant', content: finalTranslation }
      ].slice(-10))

      if (autoPlayAudio && 'speechSynthesis' in window) {
        const playSpeech = () => {
          const utterance = new SpeechSynthesisUtterance(finalTranslation)
          utterance.lang = targetLang
          
          const voices = window.speechSynthesis.getVoices()
          const targetVoice = voices.find(v => v.lang === targetLang)
                           || voices.find(v => v.lang.startsWith(targetLang.split('-')[0])) 
                           || voices[0]
                           
          if (targetVoice) utterance.voice = targetVoice
          
          window.speechSynthesis.cancel() 
          window.speechSynthesis.speak(utterance)
        }

        if (window.speechSynthesis.getVoices().length === 0) {
          window.speechSynthesis.addEventListener('voiceschanged', playSpeech, { once: true })
        } else {
          playSpeech()
        }
      }
      
    } catch (error) {
      console.error('Pipeline error:', error)
      setTranscript('Error processing audio.')
      setTranslation(`Error: ${error.message}`)
    } finally {
      setIsProcessing(false)
    }
  }

  const swapLanguages = () => {
    setSourceLang(targetLang)
    setTargetLang(sourceLang)
  }

  return (
    <>
      <header>
        <h1>Vocalyze</h1>
        <p className="subtitle">Real-time AI Voice Translation</p>
      </header>

      <main className="glass-card">
        <div className="lang-row">
          <div className="select-wrapper">
            <select value={sourceLang} onChange={(e) => setSourceLang(e.target.value)}>
              {LANGUAGES.map(lang => (
                <option key={`src-${lang.code}`} value={lang.code}>{lang.label}</option>
              ))}
            </select>
          </div>
          
          <button className="swap-btn" onClick={swapLanguages} aria-label="Swap languages">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 10L12 15L17 10"/>
              <path d="M7 14L12 9L17 14"/>
            </svg>
          </button>

          <div className="select-wrapper">
            <select value={targetLang} onChange={(e) => setTargetLang(e.target.value)}>
              {LANGUAGES.map(lang => (
                <option key={`tgt-${lang.code}`} value={lang.code}>{lang.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="transcript-container">
          <div className="message-bubble">
            <span className="message-label">Transcript</span>
            <div className="message-content">
              {transcript ? (
                <>
                  <div>{transcript}</div>
                  {transcriptPronunciation && (
                    <div className="pronunciation">
                      {typeof transcriptPronunciation === 'string' ? transcriptPronunciation : JSON.stringify(transcriptPronunciation)}
                    </div>
                  )}
                </>
              ) : (
                <span style={{opacity: 0.5}}>Waiting for speech...</span>
              )}
            </div>
          </div>
          
          <div className="message-bubble">
            <span className="message-label">Translation</span>
            <div className="message-content highlight">
              {translation || <span style={{opacity: 0.5}}>Translation will appear here...</span>}
            </div>
          </div>
        </div>

      </main>

      <div className="action-bar">
        <div className="status-indicator">
          {isRecording ? 'Listening now...' : isProcessing ? 'Processing AI...' : 'Tap to speak'}
        </div>
        
        <button 
          className={`record-btn ${isRecording ? 'recording' : ''}`}
          onClick={toggleRecording}
          disabled={isProcessing && !isRecording}
          aria-label={isRecording ? "Stop recording" : "Start recording"}
        >
          {isRecording ? (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="2"></rect></svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>
          )}
        </button>

        <div className="settings-row">
          <label className="switch-label">
            <input 
              type="checkbox" 
              checked={autoPlayAudio}
              onChange={(e) => setAutoPlayAudio(e.target.checked)}
            />
            Auto-play Voice
          </label>
        </div>

        {conversationHistory.length > 0 && (
          <button 
            onClick={clearHistory}
            style={{
              marginTop: '1rem',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'var(--text-muted)',
              padding: '0.4rem 0.8rem',
              borderRadius: '8px',
              fontSize: '0.8rem',
              cursor: 'pointer'
            }}
          >
            Clear Context Memory
          </button>
        )}
      </div>
    </>
  )
}

export default App
