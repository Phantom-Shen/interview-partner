import { useState } from 'react'
import Home from './components/Home'
import InterviewForm from './components/InterviewForm'
import QuestionCard from './components/QuestionCard'
import './App.css'

function App() {
  const [currentView, setCurrentView] = useState('home');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleStart = () => {
    setCurrentView('form');
  };

  const handleFormSubmit = async (formData) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/generate-questions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      setQuestions(data.questions);
      setCurrentView('questions');
    } catch (error) {
      console.error('Error generating questions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswersSubmit = async (answers, audioAnswers) => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/evaluate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ answers }),
      });
      const data = await response.json();
      setCurrentView('results');
      // TODO: Show evaluation
      alert(data.evaluation);
    } catch (error) {
      console.error('Error evaluating answers:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      {currentView === 'home' && <Home onStart={handleStart} />}
      {currentView === 'form' && <InterviewForm onSubmit={handleFormSubmit} />}
      {loading && <p>Loading questions...</p>}
      {currentView === 'questions' && (
        <QuestionCard questions={questions} onSubmitAnswers={handleAnswersSubmit} />
      )}
    </div>
  )
}

export default App
