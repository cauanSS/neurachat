// Hook para gravar voz (entrada) e falar (saída)
import { useState, useRef } from 'react'

export function useSpeechInput(onResult) {
  const [listening, setListening] = useState(false)
  const recognitionRef = useRef(null)

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return alert('Seu navegador não suporta voz.')
    const rec = new SpeechRecognition()
    rec.lang = 'pt-BR'
    rec.interimResults = false
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      onResult(transcript)
    }
    rec.onend = () => setListening(false)
    rec.start()
    recognitionRef.current = rec
    setListening(true)
  }

  const stopListening = () => {
    recognitionRef.current?.stop()
    setListening(false)
  }

  return { listening, startListening, stopListening }
}

export function speakText(text, voiceName = '') {
  const synth = window.speechSynthesis
  synth.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = 'pt-BR'
  if (voiceName) {
    const voices = synth.getVoices()
    const found = voices.find(v => v.name === voiceName)
    if (found) utter.voice = found
  }
  synth.speak(utter)
}
