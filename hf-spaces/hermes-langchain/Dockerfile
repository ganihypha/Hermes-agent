FROM python:3.11-slim
WORKDIR /app

# layer cache: deps first
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# HF Spaces must expose 7860
ENV PORT=7860
ENV ENGINE=langchain
EXPOSE 7860

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "7860"]
