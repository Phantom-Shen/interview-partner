import React from 'react';

const Home = ({ onStart }) => {
  return (
    <div className="home">
      <h1>Interview Partner</h1>
      <p>Practice your interview skills with AI-generated questions.</p>
      <button onClick={onStart}>Start Interview</button>
    </div>
  );
};

export default Home;