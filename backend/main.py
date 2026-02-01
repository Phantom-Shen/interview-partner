from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv
load_dotenv()
import os
import re

app = FastAPI()

selected_model = None
client = None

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
api_key = os.getenv("OPENROUTER_FREE_MODEL")
api_available = bool(api_key)

@app.on_event("startup")
async def startup_event():
    global api_available, client
    if api_available:
        try:
            from openai import OpenAI
            client = OpenAI(
                base_url="https://openrouter.ai/api/v1",
                api_key=api_key,
            )
            selected_model = 'tngtech/deepseek-r1t2-chimera:free'
            # from ollama import Client
            # client = Client(
            #     host='http://localhost:11434',
            #     # headers={'Authorization': 'Bearer ' + os.environ.get('OLLAMA_API_KEY')}
            # )
            # selected_model = 'gemma3:1b'
            app.state.selected_model = selected_model
            print("✅ OpenRouter API key is valid - using real AI responses!")
        except Exception as e:
            print(f"❌ Invalid DeepSeek API key: {e}")
            print("Falling back to mock responses.")
            api_available = False
    else:
        print("Using mock responses (no API key provided).")

class GenerateQuestionsRequest(BaseModel):
    jobAim: str
    topic: str
    numQuestions: int

class EvaluateRequest(BaseModel):
    answers: list[str]

@app.post("/generate-questions")
async def generate_questions(request: GenerateQuestionsRequest):
    if not api_available:
        # Return mock questions when API is not available
        mock_questions = [
            "Can you describe your experience with software development?",
            "How do you approach problem-solving in coding?"
        ]
        return {"questions": mock_questions[:request.numQuestions]}
    
    try:
        prompt = f"""
        Generate {request.numQuestions} interview questions for a {request.jobAim} position, focusing on {request.topic}. 
        Questions should be appropriate for an interview setting.
        Return only the list of questions, one per line, numbered.
        """
        print(f"Using model: {app.state.selected_model}")
        response = client.chat.completions.create(
            model=app.state.selected_model,
            messages=[{ 'role': 'user', 'content': prompt }]
        )
        # response = client.chat(
        #     'gemma3:1b',
        #     messages=[{'role': 'user', 'content': prompt}]
        # )
        questions_text = response.choices[0].message.content
        # questions_text = response.message.content
        # Parse the response into a list
        questions = [line.strip().lstrip('0123456789. ') for line in questions_text.split('\n') if line.strip()]
        return {"questions": questions[:request.numQuestions]}
    except Exception as e:
        print(f"LLM generate_questions error: {e}")
        # Fallback to mock questions on error
        mock_questions = [
            "Can you describe your experience with software development?",
            "How do you approach problem-solving in coding?"
        ]
        return {"questions": mock_questions[:request.numQuestions]}

@app.post("/evaluate")
async def evaluate_answers(request: EvaluateRequest):
    if not api_available:
        # Return mock evaluation when API is not available
        return {"evaluation": "Mock Evaluation: Your answers demonstrate good understanding of software development concepts. You provided clear and thoughtful responses. Areas for improvement include providing more specific examples from your experience."}
    
    try:
        answers_text = "\n".join([f"Answer {i+1}: {answer}" for i, answer in enumerate(request.answers)])
        prompt = f"""
        Consider you are an experienced HR professional, being critical but fair.
        Evaluate the following interview answers. Provide constructive feedback, strengths, and areas for improvement. Provide a out-of-10 rating at end
        {answers_text}
        """
        response = client.chat.completions.create(
                model=app.state.selected_model,
                messages=[{ 'role': 'user', 'content': prompt }]
            )
        # response = client.chat(
        #     'gemma3:1b',
        #     messages=[{'role': 'user', 'content': prompt}]
        # )
        evaluation = response.choices[0].message.content
        # evaluation = response.message.content
        
        return {"evaluation": evaluation}
    except Exception as e:
        print(f"LLM evaluate error: {e}")
        # Fallback to mock evaluation on error
        return {"evaluation": "Mock Evaluation: Your answers demonstrate good understanding of software development concepts. You provided clear and thoughtful responses. Areas for improvement include providing more specific examples from your experience."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8009)