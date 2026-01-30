import React, { useState } from 'react';
import useAudioRecorder from '../hooks/useAudioRecorder';

const QuestionCard = ({ questions, onSubmitAnswers }) => {
  const [answers, setAnswers] = useState(questions.map(() => ''));
  const [audioAnswers, setAudioAnswers] = useState(questions.map(() => null));
  const { isRecording, audioBlob, startRecording, stopRecording } = useAudioRecorder();

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleAudioRecord = (index) => {
    if (isRecording) {
      stopRecording();
      // Assume audioBlob is set after stop
      setTimeout(() => {
        const newAudio = [...audioAnswers];
        newAudio[index] = audioBlob;
        setAudioAnswers(newAudio);
      }, 100);
    } else {
      startRecording();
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
            {audioAnswers[index] && <p>Audio recorded</p>}
          </div>
        ))}
        <button type="submit">Submit Answers</button>
      </form>
    </div>
  );
};

export default QuestionCard;