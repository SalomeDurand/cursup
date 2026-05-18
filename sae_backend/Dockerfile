FROM python:3.12-slim

WORKDIR /

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "app.main:router", "--host", "0.0.0.0", "--port", "8000", "--ssl-keyfile", "/certs/localhost.key", "--ssl-certfile", "/certs/localhost.crt"]