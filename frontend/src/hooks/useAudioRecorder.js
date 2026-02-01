import { useState, useRef } from 'react';

const useAudioRecorder = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const [transcription, setTranscription] = useState('');
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    return new Promise((resolve) => {
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.onstop = () => {
          setIsRecording(false);
          resolve(audioBlob);
        };
        mediaRecorderRef.current.stop();
      } else {
        resolve(null);
      }
    });
  };

  const transcribeAudio = async (audioBlob) => {
    try {
      // Check if browser supports Web Speech API
      if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
        return 'Speech recognition not supported in this browser. Please use Chrome or Edge.';
      }

      // Using Web Speech API for transcription
      const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      recognition.continuous = false;
      recognition.lang = 'en-US';
      recognition.interimResults = false;

      let finalTranscript = '';
      
      recognition.onresult = (event) => {
        finalTranscript = event.results[0][0].transcript;
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        return 'Error during speech recognition. Please try again.';
      };

      recognition.onend = () => {
        // No need to revoke URL since we're not creating one
      };

      // Start speech recognition
      recognition.start();
      
      // Wait for recognition to complete
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      return finalTranscript;
    } catch (error) {
      console.error('Error transcribing audio:', error);
      return 'Error transcribing audio. Please try again.';
    }
  };

  return {
    isRecording,
    audioBlob,
    startRecording,
    stopRecording,
    transcribeAudio
  };
};

export default useAudioRecorder;