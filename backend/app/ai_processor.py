import os
import json
import asyncio
from google import genai
from google.genai import types
from sqlalchemy.orm import Session
from . import models

# Background task to process an uploaded exam
async def process_exam_file_task(file_id: int, file_path: str, db: Session):
    try:
        # Mark as processing
        db_file = db.query(models.File).filter(models.File.id == file_id).first()
        if not db_file:
            return
        
        db_file.exam_status = "processing"
        db.commit()

        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            # Maybe check system settings
            setting = db.query(models.SystemSettings).filter(models.SystemSettings.key == "gemini_api_key").first()
            if setting and setting.value:
                api_key = setting.value
            else:
                db_file.exam_status = "failed"
                db.commit()
                print("Missing GEMINI_API_KEY")
                return
                
        client = genai.Client(api_key=api_key)

        print(f"Uploading {file_path} to Gemini...")
        file_mime_type = "application/pdf"
        if file_path.lower().endswith('.jpg') or file_path.lower().endswith('.jpeg'):
            file_mime_type = "image/jpeg"
        elif file_path.lower().endswith('.png'):
            file_mime_type = "image/png"
            
        uploaded_file = client.files.upload(file=file_path, config={"mime_type": file_mime_type, "display_name": f"exam_{file_id}"})
        print(f"Uploaded file as {uploaded_file.name}")

        prompt = """
        You are an expert exam parser. Read this exam file and extract all multiple-choice questions.
        Return the exact output as a JSON array of objects.
        Each object MUST have these exact string keys:
        - "question_text": The full text of the question
        - "option_a": Text for option A
        - "option_b": Text for option B
        - "option_c": Text for option C
        - "option_d": Text for option D
        - "correct_option": The correct option strictly as a single uppercase letter "A", "B", "C", or "D". If you are unsure, provide your best guess based on the context. If extremely unsure or not present, assign "A". Do not leave empty.
        - "explanation": A very brief explanation of the correct answer, if apparent. Otherwise "No explanation provided."
        """

        response = client.models.generate_content(
            model='gemini-2.5-flash',
            contents=[uploaded_file, prompt],
            config=types.GenerateContentConfig(
                temperature=0.0,
                response_mime_type="application/json"
            )
        )

        output = response.text
        questions = json.loads(output)
        
        print(f"Extracted {len(questions)} questions from {file_path}")

        for q in questions:
            new_q = models.Question(
                file_id=file_id,
                question_text=q.get("question_text", "Unknown Question"),
                option_a=q.get("option_a", ""),
                option_b=q.get("option_b", ""),
                option_c=q.get("option_c", ""),
                option_d=q.get("option_d", ""),
                correct_option=q.get("correct_option", "A"),
                explanation=q.get("explanation", "")
            )
            db.add(new_q)
            
        db_file.exam_status = "ready"
        db.commit()
        
    except Exception as e:
        print(f"Error processing exam {file_id}: {e}")
        db_file = db.query(models.File).filter(models.File.id == file_id).first()
        if db_file:
            db_file.exam_status = "failed"
            db.commit()
