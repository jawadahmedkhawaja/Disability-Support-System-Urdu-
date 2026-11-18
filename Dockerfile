# Dockerfile
FROM ubuntu:latest

# Update the package list
RUN apt-get update && apt-get install -y software-properties-common

# Install necessary packages
RUN apt-get install -y sudo

# Set environment variables
ENV HTTP_PORT 8080

# Create a new user
RUN useradd -m -G sudo -s /bin/bash

# Mount the current directory
WORKDIR /myapp

# Copy application code
COPY . /myapp

# Start the application
CMD "npm run build && npm run start$HTTP_PORT"

