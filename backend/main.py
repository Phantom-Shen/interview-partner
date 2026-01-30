from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langgraph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import StrOutputParser
import os

app = FastAPI()

# Set OpenAI API key
os.environ["OPENAI_API_KEY"] = "your-openai-api-key-here"  # Replace with actual key

# Define state
class InterviewState(BaseModel):
    job_aim: str
    topic: str
    num_questions: int
    questions: list[str] = []
    answers: list[str] = []
    evaluation: str = ""

# Initialize LLM
llm = ChatOpenAI(model="gpt-4", temperature=0.7)

# Prompt for question generation
question_prompt = PromptTemplate(
    input_variables=["job_aim", "topic", "num_questions"],
    template="""
    Generate {num_questions} interview questions for a {job_aim} position, focusing on {topic}.
    Questions should be appropriate for an interview setting.
    Return only the list of questions, one per line.
    """
)

# Node for generating questions
def generate_questions(state: InterviewState):
    # Mock questions for testing
    mock_questions = [
        "Tell me about a time you faced a challenge at work.",
        "How do you handle tight deadlines?",
        "What are your strengths and weaknesses?"
    ]
    state.questions = mock_questions[:state.num_questions]
    return state

# Node for evaluating answers
def evaluate_answers(state: InterviewState):
    # Mock evaluation
    state.evaluation = "Good job! Your answers show strong communication skills. Improvement: Be more specific with examples."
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
    job_aim: str
    topic: str
    num_questions: int

@app.post("/generate-questions")
async def generate_questions_endpoint(request: InterviewRequest):
    if request.num_questions > 5:
        raise HTTPException(status_code=400, detail="Maximum 5 questions allowed")
    state = InterviewState(
        job_aim=request.job_aim,
        topic=request.topic,
        num_questions=request.num_questions
    )
    result = graph.invoke(state)
    return {"questions": result.questions}

# API endpoint for evaluation
class EvaluationRequest(BaseModel):
    answers: list[str]

@app.post("/evaluate")
async def evaluate_answers_endpoint(request: EvaluationRequest):
    state = InterviewState(
        job_aim="",  # Not needed for evaluation
        topic="",
        num_questions=len(request.answers),
        answers=request.answers
    )
    result = graph.invoke(state)
    return {"evaluation": result.evaluation}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)