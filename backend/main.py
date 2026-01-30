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
    chain = question_prompt | llm | StrOutputParser()
    response = chain.invoke({
        "job_aim": state.job_aim,
        "topic": state.topic,
        "num_questions": state.num_questions
    })
    questions = [q.strip() for q in response.split('\n') if q.strip()]
    state.questions = questions[:state.num_questions]  # Limit to requested number
    return state

# Define graph
workflow = StateGraph(InterviewState)
workflow.add_node("generate_questions", generate_questions)
workflow.set_entry_point("generate_questions")
workflow.add_edge("generate_questions", END)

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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)