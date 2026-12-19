# AI Job Scam Detection API

## Overview
A Python-based API that analyses job and internship
descriptions for potential scam warning signs.

## Technologies
- Python
- FastAPI
- Pydantic
- Uvicorn
- Pytest

## Current Features
- Job analysis request validation
- Registration fee detection
- Training fee detection
- Certificate fee detection
- Security deposit detection
- Risk score generation
- Evidence and reason generation

## Run the API

Install dependencies:

pip install -r ../requirements.txt

Start the server from the scam_detection directory:

python -m uvicorn app.main:app --reload

Open API documentation:

http://127.0.0.1:8000/docs

## Run Tests

python -m pytest -v

## Important Note
Detection results are risk assessments and do not
establish proof of fraud.