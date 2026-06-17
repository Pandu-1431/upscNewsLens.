# Upload & Extract Content - Backend Implementation Guide

## Overview

```
USER UPLOADS FILE
    ↓
BACKEND RECEIVES FILE
    ↓
EXTRACT TEXT (by file type)
    ↓
ANALYZE WITH CLAUDE AI
    ↓
STORE IN DATABASE
    ↓
DISPLAY RESULTS TO USER
```

---

## 1. FILE UPLOAD HANDLING (Backend)

### Python Implementation with Flask

```python
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
import os
from datetime import datetime

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024  # 50MB max
app.config['UPLOAD_FOLDER'] = 'uploads'

ALLOWED_EXTENSIONS = {'pdf', 'docx', 'doc', 'txt', 'png', 'jpg', 'jpeg'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@app.route('/upload', methods=['POST'])
def upload_file():
    """Handle file upload"""
    
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed'}), 400
    
    # Save file
    filename = secure_filename(file.filename)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], timestamp + filename)
    file.save(filepath)
    
    # Extract content based on file type
    file_ext = filename.rsplit('.', 1)[1].lower()
    content = extract_content(filepath, file_ext)
    
    # Store metadata in database
    store_upload_metadata({
        'filename': filename,
        'filepath': filepath,
        'file_type': file_ext,
        'upload_time': datetime.now(),
        'extracted_words': len(content.split()),
        'status': 'extracted'
    })
    
    return jsonify({
        'success': True,
        'filename': filename,
        'file_type': file_ext,
        'content_preview': content[:200],  # First 200 chars
        'full_content': content,
        'word_count': len(content.split())
    })
```

---

## 2. CONTENT EXTRACTION BY FILE TYPE

### A. **PDF Extraction**

```python
import PyPDF2
from pdf2image import convert_from_path
import pytesseract
from PIL import Image

def extract_from_pdf(filepath):
    """
    Extract text from PDF.
    Handles both digital PDFs and scanned PDFs using OCR.
    """
    
    extracted_text = ""
    
    # First try PyPDF2 (fast for digital PDFs)
    try:
        with open(filepath, 'rb') as file:
            pdf_reader = PyPDF2.PdfReader(file)
            for page_num in range(len(pdf_reader.pages)):
                page = pdf_reader.pages[page_num]
                extracted_text += page.extract_text()
        
        # If we got text, return it
        if len(extracted_text.strip()) > 100:
            return extracted_text
    
    except Exception as e:
        print(f"PyPDF2 failed: {e}")
    
    # Fallback to OCR for scanned PDFs
    try:
        images = convert_from_path(filepath)
        for image in images:
            extracted_text += pytesseract.image_to_string(image)
            extracted_text += "\n---PAGE BREAK---\n"
        return extracted_text
    
    except Exception as e:
        return f"Error extracting PDF: {str(e)}"

# Installation:
# pip install PyPDF2 pdf2image pytesseract pillow
```

### B. **Word Document Extraction**

```python
from docx import Document

def extract_from_docx(filepath):
    """Extract text from Word documents (.docx)"""
    
    doc = Document(filepath)
    extracted_text = ""
    
    # Extract from paragraphs
    for para in doc.paragraphs:
        if para.text.strip():
            extracted_text += para.text + "\n"
    
    # Extract from tables
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    extracted_text += cell.text + " | "
            extracted_text += "\n"
    
    return extracted_text

# For older .doc files:
from docx import Document
import subprocess

def extract_from_doc(filepath):
    """Convert .doc to .docx then extract"""
    docx_filepath = filepath.replace('.doc', '.docx')
    subprocess.run(['libreoffice', '--headless', '--convert-to', 'docx', 
                   '--outdir', os.path.dirname(filepath), filepath])
    return extract_from_docx(docx_filepath)

# Installation:
# pip install python-docx
```

### C. **Text File Extraction**

```python
def extract_from_txt(filepath, encoding='utf-8'):
    """Extract text from .txt files"""
    
    try:
        with open(filepath, 'r', encoding=encoding) as file:
            content = file.read()
        return content
    
    except UnicodeDecodeError:
        # Try different encodings
        for enc in ['latin-1', 'iso-8859-1', 'cp1252']:
            try:
                with open(filepath, 'r', encoding=enc) as file:
                    return file.read()
            except:
                continue
        return "Error: Could not decode file"
```

### D. **Image/Screenshot Extraction (OCR)**

```python
import pytesseract
from PIL import Image
import cv2
import numpy as np

def extract_from_image(filepath):
    """
    Extract text from images using Tesseract OCR.
    Handles regular images and handwritten text.
    """
    
    # Open image
    image = Image.open(filepath)
    
    # Preprocess for better OCR accuracy
    img_cv = cv2.imread(filepath)
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    
    # Apply threshold for cleaner text
    _, thresh = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
    
    # Denoise
    denoised = cv2.fastNlMeansDenoising(thresh)
    
    # Extract text using Tesseract
    extracted_text = pytesseract.image_to_string(
        denoised,
        lang='eng',
        config='--psm 6'  # Assume single block of text
    )
    
    return extracted_text

# Installation:
# pip install pytesseract pillow opencv-python
# Also need: https://github.com/UB-Mannheim/tesseract/wiki
```

### E. **Master Extraction Function**

```python
def extract_content(filepath, file_type):
    """
    Main extraction function that routes to appropriate extractor.
    """
    
    extractors = {
        'pdf': extract_from_pdf,
        'docx': extract_from_docx,
        'doc': extract_from_doc,
        'txt': extract_from_txt,
        'png': extract_from_image,
        'jpg': extract_from_image,
        'jpeg': extract_from_image
    }
    
    extractor = extractors.get(file_type)
    
    if not extractor:
        return f"Unsupported file type: {file_type}"
    
    try:
        return extractor(filepath)
    except Exception as e:
        return f"Error extracting content: {str(e)}"
```

---

## 3. TEXT CLEANING & PREPROCESSING

```python
import re

def clean_extracted_text(text):
    """
    Clean extracted text:
    - Remove extra whitespace
    - Fix line breaks
    - Normalize text
    """
    
    # Remove extra whitespace
    text = re.sub(r'\s+', ' ', text)
    
    # Remove special characters but keep punctuation
    text = re.sub(r'[^\w\s\.\,\!\?\-]', '', text)
    
    # Fix multiple periods
    text = re.sub(r'\.{2,}', '.', text)
    
    # Add proper line breaks at sentence ends
    text = re.sub(r'(\.\s+)', '.\n', text)
    
    return text.strip()

def split_into_paragraphs(text, max_length=500):
    """Split text into manageable paragraphs"""
    
    sentences = re.split(r'(?<=[.!?])\s+', text)
    paragraphs = []
    current_para = ""
    
    for sentence in sentences:
        if len(current_para) + len(sentence) < max_length:
            current_para += " " + sentence
        else:
            if current_para:
                paragraphs.append(current_para.strip())
            current_para = sentence
    
    if current_para:
        paragraphs.append(current_para.strip())
    
    return paragraphs
```

---

## 4. CLAUDE AI ANALYSIS OF EXTRACTED CONTENT

```python
from anthropic import Anthropic

client = Anthropic()

def analyze_with_claude(extracted_text, analysis_type='full'):
    """
    Analyze extracted content using Claude AI.
    
    analysis_type:
    - 'full': Complete text analysis
    - 'key_points': Extract key points
    - 'summary': Summarize content
    - 'exam_angle': UPSC relevance
    """
    
    prompts = {
        'full': f"""Analyze this text in detail:
{extracted_text}

Provide:
1. Overall summary
2. Key topics
3. Important facts
4. Potential questions""",
        
        'key_points': f"""Extract the 5 most important points from this text:
{extracted_text}

Format as a numbered list.""",
        
        'summary': f"""Summarize this text in 2-3 sentences:
{extracted_text}""",
        
        'exam_angle': f"""Analyze this from an IAS exam perspective:
{extracted_text}

Identify:
1. Relevant GS papers
2. Constitutional articles
3. UPSC exam potential
4. Related topics
5. Possible essay topics"""
    }
    
    prompt = prompts.get(analysis_type, prompts['full'])
    
    message = client.messages.create(
        model="claude-opus-4-8",
        max_tokens=1024,
        messages=[
            {"role": "user", "content": prompt}
        ]
    )
    
    return message.content[0].text

@app.route('/analyze', methods=['POST'])
def analyze_content():
    """API endpoint for Claude analysis"""
    
    data = request.json
    content = data.get('content')
    analysis_type = data.get('type', 'full')
    
    if not content:
        return jsonify({'error': 'No content provided'}), 400
    
    analysis = analyze_with_claude(content, analysis_type)
    
    return jsonify({
        'success': True,
        'analysis': analysis,
        'type': analysis_type
    })
```

---

## 5. STORE IN DATABASE

```python
from sqlalchemy import create_engine, Column, String, Integer, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

Base = declarative_base()

class UploadedFile(Base):
    __tablename__ = 'uploaded_files'
    
    id = Column(Integer, primary_key=True)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)
    file_type = Column(String(50), nullable=False)
    upload_time = Column(DateTime, default=datetime.now)
    extracted_text = Column(Text)
    word_count = Column(Integer)
    character_count = Column(Integer)
    analysis_results = Column(Text)  # JSON stored as text
    status = Column(String(50))  # 'extracted', 'analyzed', 'archived'

# Initialize database
engine = create_engine('sqlite:///upsc_news_lens.db')
Base.metadata.create_all(engine)
Session = sessionmaker(bind=engine)

def store_upload_metadata(metadata):
    """Store uploaded file metadata in database"""
    
    session = Session()
    
    file_record = UploadedFile(
        filename=metadata['filename'],
        filepath=metadata['filepath'],
        file_type=metadata['file_type'],
        upload_time=metadata['upload_time'],
        extracted_text=metadata.get('content', ''),
        word_count=metadata.get('word_count', 0),
        character_count=metadata.get('char_count', 0),
        status=metadata['status']
    )
    
    session.add(file_record)
    session.commit()
    session.close()

def get_uploaded_files():
    """Retrieve all uploaded files"""
    
    session = Session()
    files = session.query(UploadedFile).all()
    session.close()
    return files

def update_file_analysis(file_id, analysis_results):
    """Update file with analysis results"""
    
    session = Session()
    file = session.query(UploadedFile).filter_by(id=file_id).first()
    
    if file:
        file.analysis_results = analysis_results
        file.status = 'analyzed'
        session.commit()
    
    session.close()
```

---

## 6. COMPLETE WORKFLOW ENDPOINT

```python
@app.route('/upload-and-analyze', methods=['POST'])
def upload_and_analyze():
    """
    Complete workflow:
    1. Upload file
    2. Extract content
    3. Clean text
    4. Analyze with Claude
    5. Store in database
    6. Return results
    """
    
    start_time = datetime.now()
    
    # Step 1: Upload
    if 'file' not in request.files:
        return jsonify({'error': 'No file provided'}), 400
    
    file = request.files['file']
    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed'}), 400
    
    # Save file
    filename = secure_filename(file.filename)
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S_')
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], timestamp + filename)
    file.save(filepath)
    file_ext = filename.rsplit('.', 1)[1].lower()
    
    # Step 2: Extract
    raw_content = extract_content(filepath, file_ext)
    
    # Step 3: Clean
    cleaned_content = clean_extracted_text(raw_content)
    
    # Step 4: Analyze
    analysis_type = request.form.get('analysis_type', 'full')
    analysis = analyze_with_claude(cleaned_content, analysis_type)
    
    # Step 5: Store
    word_count = len(cleaned_content.split())
    char_count = len(cleaned_content)
    
    store_upload_metadata({
        'filename': filename,
        'filepath': filepath,
        'file_type': file_ext,
        'upload_time': datetime.now(),
        'content': cleaned_content,
        'word_count': word_count,
        'char_count': char_count,
        'status': 'analyzed'
    })
    
    processing_time = (datetime.now() - start_time).total_seconds()
    
    # Step 6: Return
    return jsonify({
        'success': True,
        'filename': filename,
        'file_type': file_ext,
        'word_count': word_count,
        'character_count': char_count,
        'extracted_text': cleaned_content[:500] + '...',  # Preview
        'analysis': analysis,
        'processing_time': f'{processing_time:.2f}s'
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
```

---

## 7. FRONTEND → BACKEND INTEGRATION

```javascript
// Frontend JavaScript to send file to backend

async function uploadAndAnalyze(file, analysisType = 'full') {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('analysis_type', analysisType);
    
    try {
        const response = await fetch('/upload-and-analyze', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            console.log('Extraction successful:', result);
            displayResults(result);
        } else {
            console.error('Error:', result.error);
        }
    } catch (error) {
        console.error('Upload failed:', error);
    }
}

// Usage
const fileInput = document.getElementById('fileInput');
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    uploadAndAnalyze(file, 'exam_angle');
});
```

---

## 8. INSTALLATION REQUIREMENTS

```bash
# Core dependencies
pip install Flask
pip install werkzeug

# PDF extraction
pip install PyPDF2 pdf2image pytesseract

# Word document extraction
pip install python-docx

# Image/OCR extraction
pip install pillow opencv-python pytesseract

# Database
pip install SQLAlchemy

# Claude AI
pip install anthropic

# System requirement for OCR
# Windows: Download from https://github.com/UB-Mannheim/tesseract/wiki
# Mac: brew install tesseract
# Linux: sudo apt-get install tesseract-ocr
```

---

## 9. EXAMPLE RESPONSES

### Upload Success:
```json
{
    "success": true,
    "filename": "news_article.pdf",
    "file_type": "pdf",
    "word_count": 1250,
    "character_count": 7845,
    "processing_time": "2.45s",
    "analysis": {
        "summary": "...",
        "key_points": [...],
        "exam_angle": "..."
    }
}
```

### Database Record:
```
ID: 42
Filename: news_article.pdf
Type: PDF
Upload Time: 2026-06-15 07:30:45
Word Count: 1250
Status: analyzed
Analysis: {JSON analysis results}
```

---

## 10. SECURITY BEST PRACTICES

```python
# Validate file size
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

# Validate file type
ALLOWED_MIMETYPES = {
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/png',
    'image/jpeg'
}

# Scan files for malware (optional)
import magic
def validate_file_type(filepath, filename):
    mime = magic.Magic(mime=True)
    file_mime = mime.from_file(filepath)
    
    if file_mime not in ALLOWED_MIMETYPES:
        raise ValueError(f"Invalid file type: {file_mime}")

# Rate limiting
from flask_limiter import Limiter
limiter = Limiter(app, key_func=lambda: request.remote_addr)

@app.route('/upload', methods=['POST'])
@limiter.limit("5 per minute")
def upload_file():
    # ... upload logic
```

---

## Summary

**Frontend:** Drag & drop files → Select extraction type → View results

**Backend:** Extract (PDF/Word/Text/Image) → Clean → Analyze with Claude → Store → Return

**Output:** Full text, key points, summary, exam angle all available

