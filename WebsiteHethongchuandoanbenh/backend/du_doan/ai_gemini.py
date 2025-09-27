import os
import google.generativeai as genai

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

def ask_gemini(prompt):
    model = genai.GenerativeModel("gemini-2.0-flash")  # hoặc gemini-1.5-flash tùy version
    response = model.generate_content(prompt)
    return response.text
