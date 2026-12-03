
#!/bin/bash

set -e

MODEL_DIR="/app/models"

echo "Searching for the latest Rasa model..."

# Find the newest .tar.gz model based on modification time
LATEST_MODEL=$(find "$MODEL_DIR" -maxdepth 1 -type f -name "*.tar.gz" \
    -printf '%T@ %p\n' | sort -nr | head -n 1 | cut -d' ' -f2-)

# Check whether a model exists
if [ -z "$LATEST_MODEL" ]; then
    echo "ERROR: No trained Rasa model found in $MODEL_DIR"
    exit 1
fi

echo "Latest model found: $LATEST_MODEL"
echo "Starting Rasa server..."

rasa run \
    --model "$LATEST_MODEL" \
    --enable-api \
    --cors "*" \
    --interface 0.0.0.0 \
    --port "${PORT:-10000}"
