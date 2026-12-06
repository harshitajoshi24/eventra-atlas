FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN python build.py && mkdir -p /app/data && chown -R nobody:nogroup /app/data
ENV PORT=8000
EXPOSE 8000
USER nobody
HEALTHCHECK --interval=30s CMD python -c "import urllib.request;urllib.request.urlopen('http://127.0.0.1:8000/api/health')"
CMD ["python","server.py"]
