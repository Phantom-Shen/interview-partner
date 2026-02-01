import React, { useState } from 'react';
import useAudioRecorder from '../hooks/useAudioRecorder';

const QuestionCard = ({ questions, onSubmitAnswers }) => {
  const [answers, setAnswers] = useState(questions.map(() => ''));
  const [audioAnswers, setAudioAnswers] = useState(questions.map(() => null));
  const [isTranscribing, setIsTranscribing] = useState(questions.map(() => false));
  const [transcriptionError, setTranscriptionError] = useState(questions.map(() => null));
  const { isRecording, audioBlob, startRecording, stopRecording, transcribeAudio } = useAudioRecorder();

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleAudioRecord = async (index) => {
    if (isRecording) {
      await stopRecording();
      const newAudio = [...audioAnswers];
      newAudio[index] = audioBlob;
      setAudioAnswers(newAudio);
    } else {
      startRecording();
    }
  };

  const handleSpeechToText = async (index) => {
    if (audioAnswers[index]) {
      setIsTranscribing(prev => prev.map((t, i) => i === index ? true : t));
      setTranscriptionError(prev => prev.map((t, i) => i === index ? null : t));
      
      try {
        const transcription = await transcribeAudio(audioAnswers[index]);
        
        if (transcription.includes('Error') || transcription.includes('not supported')) {
          setTranscriptionError(prev => prev.map((t, i) => i === index ? transcription : t));
        } else {
          const newAnswers = [...answers];
          newAnswers[index] = transcription;
          setAnswers(newAnswers);
          setTranscriptionError(prev => prev.map((t, i) => i === index ? null : t));
        }
      } catch (error) {
        console.error('Transcription error:', error);
        setTranscriptionError(prev => prev.map((t, i) => i === index ? 'Error transcribing audio. Please try again.' : t));
      } finally {
        setIsTranscribing(prev => prev.map((t, i) => i === index ? false : t));
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswers(answers, audioAnswers);
  };

  return (
    <div className="question-card">
      <h2>Answer the Questions</h2>
      <form onSubmit={handleSubmit}>
        {questions.map((question, index) => (
          <div key={index}>
            <p>{question}</p>
            <textarea
              value={answers[index]}
              onChange={(e) => handleAnswerChange(index, e.target.value)}
              placeholder="Type your answer..."
            />
            <button type="button" onClick={() => handleAudioRecord(index)}>
              {isRecording ? 'Stop Recording' : 'Record Audio'}
            </button>
            {audioAnswers[index] && (
              <>
                <button type="button" onClick={() => handleSpeechToText(index)} disabled={isTranscribing[index]}>
                  {isTranscribing[index] ? 'Transcribing...' : 'Speech to Text'}
                </button>
                {transcriptionError[index] && <p className="error">{transcriptionError[index]}</p>}
                <p>Audio recorded</p>
              </>
            )}
          </div>
        ))}
        <button type="submit">Submit Answers</button>
      </form>
    </div>
  );
};

export default QuestionCard;