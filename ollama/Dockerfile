# Start from the official Ollama image
FROM ollama/ollama:latest

# Pull the model after starting the server in the background
RUN nohup ollama serve > /dev/null 2>&1 & \
    sleep 10 && \
    ollama pull mistral:7b
    # maybe put here ollama serve ?

# Expose any ports (if needed)
EXPOSE 11434

# Set the default command (if needed)
#CMD ["ollama", "serve"]
CMD ["serve"]