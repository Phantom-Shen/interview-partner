import React from 'react';

const Results = ({ evaluation }) => {
  return (
    <div className="results">
      <h2>Interview Evaluation</h2>
      <div className="evaluation-content">
        <p>{evaluation}</p>
      </div>
      <button onClick={() => window.location.reload()}>Start New Interview</button>
    </div>
  );
};

export default Results;