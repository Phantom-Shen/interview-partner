import React, { useState } from 'react';

const QuestionCard = ({ questions, onSubmitAnswers }) => {
  const [answers, setAnswers] = useState(questions.map(() => ''));

  const handleAnswerChange = (index, value) => {
    const newAnswers = [...answers];
    newAnswers[index] = value;
    setAnswers(newAnswers);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitAnswers(answers);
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
              required
            />
            {/* TODO: Add audio button */}
          </div>
        ))}
        <button type="submit">Submit Answers</button>
      </form>
    </div>
  );
};

export default QuestionCard;