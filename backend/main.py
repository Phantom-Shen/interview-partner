from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langgraph.graph import StateGraph, END
import google.generativeai as genai
import os

app = FastAPI()

# Add CORS
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Set API keys
genai.configure(api_key="your-gemini-api-key-here")  # Replace with actual Gemini API key

# Define state
class InterviewState(BaseModel):
    jobAim: str
    topic: str
    numQuestions: int
    questions: list[str] = []
    answers: list[str] = []
    evaluation: str = ""

# Initialize Gemini model
model = genai.GenerativeModel('gemini-1.5-flash')

# Node for generating questions
def generate_questions(state: InterviewState):
    prompt = f"""
    Generate {state.numQuestions} interview questions for a {state.jobAim} position, focusing on {state.topic}.
    Questions should be appropriate for an interview setting.
    Return only the list of questions, one per line, numbered.
    """
    response = model.generate_content(prompt)
    questions_text = response.text.strip()
    # Parse the response into a list
    questions = [line.strip().lstrip('0123456789. ') for line in questions_text.split('\n') if line.strip()]
    state.questions = questions[:state.numQuestions]
    return state

# Node for evaluating answers
def evaluate_answers(state: InterviewState):
    answers_text = "\n".join([f"Q{i+1}: {state.questions[i] if i < len(state.questions) else 'Unknown'}\nA{i+1}: {answer}" for i, answer in enumerate(state.answers)])
    prompt = f"""
    Evaluate the following interview answers. Provide constructive feedback, strengths, and areas for improvement.
    {answers_text}
    """
    response = model.generate_content(prompt)
    state.evaluation = response.text.strip()
    return state

# Define graph
workflow = StateGraph(InterviewState)
workflow.add_node("generate_questions", generate_questions)
workflow.add_node("evaluate_answers", evaluate_answers)
workflow.set_entry_point("generate_questions")
workflow.add_edge("generate_questions", "evaluate_answers")
workflow.add_edge("evaluate_answers", END)

graph = workflow.compile()

# API endpoint
class InterviewRequest(BaseModel):
    jobAim: str
    topic: str
    numQuestions: int

@app.post("/generate-questions")
async def generate_questions_endpoint(request: InterviewRequest):
    if request.numQuestions > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 questions allowed")
    state = InterviewState(
        jobAim=request.jobAim,
        topic=request.topic,
        numQuestions=request.numQuestions
    )
    result = graph.invoke(state)
    return {"questions": result["questions"]}

# API endpoint for evaluation
class EvaluationRequest(BaseModel):
    answers: list[str]

@app.post("/evaluate")
async def evaluate_answers_endpoint(request: EvaluationRequest):
    state = InterviewState(
        jobAim="",  # Not needed for evaluation
        topic="",
        numQuestions=len(request.answers),
        answers=request.answers
    )
    result = graph.invoke(state)
    return {"evaluation": result["evaluation"]}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8006)