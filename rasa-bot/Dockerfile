
FROM rasa/rasa:3.6.21-full

WORKDIR /app

COPY . .

# Verify that trained models are included
RUN echo "Checking Rasa models..." && \
    ls -lh /app/models/ && \
    find /app/models -maxdepth 1 -name "*.tar.gz" \
    | grep -q .

EXPOSE 10000

ENTRYPOINT ["/bin/bash", "start.sh"]
