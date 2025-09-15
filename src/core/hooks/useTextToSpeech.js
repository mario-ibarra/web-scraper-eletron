import { useState, useEffect, useCallback } from 'react';

export const useTextToSpeech = () => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const synth = window.speechSynthesis;

  // 1. Effect to load and select voices when they become available
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = synth.getVoices();
      setVoices(availableVoices);

      // 2. Find and set a preferred female voice
      // We look for a high-quality US English female voice first
      const femaleVoice =
        availableVoices.find(v => v.name === 'Google US English' && v.lang.startsWith('en')) ||
        availableVoices.find(v => v.name.includes('Female') && v.lang.startsWith('en')) ||
        availableVoices.find(v => v.lang.startsWith('en-US')); // Fallback to any US voice

      setSelectedVoice(femaleVoice || availableVoices[0]);
    };

    // The 'voiceschanged' event fires when the voice list is ready
    synth.onvoiceschanged = loadVoices;
    loadVoices(); // Also call it once initially

    return () => {
      synth.onvoiceschanged = null;
    };
  }, [synth]);

  // Helper function to clean the text before speaking
  const sanitizeTextForSpeech = (text) => {
    // Removes markdown characters like *, #, _, and trims whitespace
    return text.replace(/[*_#>]/g, '').trim();
  };

  const speak = useCallback((text) => {
    if (synth.speaking || !text || !selectedVoice) {
      return;
    }

    // 3. Sanitize the text to remove artifacts
    const cleanText = sanitizeTextForSpeech(text);
    const utterance = new SpeechSynthesisUtterance(cleanText);

    // 4. Apply the selected voice to the utterance
    utterance.voice = selectedVoice;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    synth.speak(utterance);
  }, [synth, selectedVoice]);

  const stop = useCallback(() => {
    if (synth.speaking) {
      synth.cancel();
      setIsSpeaking(false);
    }
  }, [synth]);

  // Cleanup effect
  useEffect(() => {
    return () => stop();
  }, [stop]);

  return { isSpeaking, speak, stop };
};