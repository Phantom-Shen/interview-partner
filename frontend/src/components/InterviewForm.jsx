import React, { useState } from 'react';

const InterviewForm = ({ onSubmit }) => {
  const [jobAim, setJobAim] = useState('');
  const [topic, setTopic] = useState('behavioral');
  const [numQuestions, setNumQuestions] = useState(3);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ jobAim, topic, numQuestions });
  };

  return (
    <div className="interview-form">
      <h2>Configure Your Interview</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Job Aim:</label>
          <input
            type="text"
            value={jobAim}
            onChange={(e) => setJobAim(e.target.value)}
            required
          />
        </div>
        <div>
          <label>Topic:</label>
          <select value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="behavioral">Behavioral</option>
            <option value="technical">Technical</option>
            <option value="system design">System Design</option>
          </select>
        </div>
        <div>
          <label>Number of Questions (1-5):</label>
          <input
            type="number"
            min="1"
            max="5"
            value={numQuestions}
            onChange={(e) => setNumQuestions(parseInt(e.target.value))}
          />
        </div>
        <button type="submit">Generate Questions</button>
      </form>
    </div>
  );
};

export default InterviewForm;