#!/bin/bash

# Audio Fragment Extraction Script
# Gegenereerd op: 27-3-2026, 23:58:53

INPUT="./assets/EVERY Numberblocks Song EVER.mp3"
OUTPUT_DIR="./assets"

echo "Starting audio extraction..."

# Fragment 1: 1a
echo "Extracting: 1a..."
ffmpeg -i "${INPUT}" -ss 0.00 -t 1.19 -acodec copy "${OUTPUT_DIR}/1a.mp3" -y

# Fragment 2: 1b
echo "Extracting: 1b..."
ffmpeg -i "${INPUT}" -ss 12.02 -t 0.38 -acodec copy "${OUTPUT_DIR}/1b.mp3" -y

# Fragment 3: 1c
echo "Extracting: 1c..."
ffmpeg -i "${INPUT}" -ss 19.26 -t 0.92 -acodec copy "${OUTPUT_DIR}/1c.mp3" -y

# Fragment 4: 1wonderfulworldandoneme
echo "Extracting: 1wonderfulworldandoneme..."
ffmpeg -i "${INPUT}" -ss 23.03 -t 4.70 -acodec copy "${OUTPUT_DIR}/1wonderfulworldandoneme.mp3" -y

# Fragment 5: 2a
echo "Extracting: 2a..."
ffmpeg -i "${INPUT}" -ss 320.10 -t 0.60 -acodec copy "${OUTPUT_DIR}/2a.mp3" -y

# Fragment 6: 2b
echo "Extracting: 2b..."
ffmpeg -i "${INPUT}" -ss 407.77 -t 3.20 -acodec copy "${OUTPUT_DIR}/2b.mp3" -y

# Fragment 7: 3c
echo "Extracting: 3c..."
ffmpeg -i "${INPUT}" -ss 561.50 -t 1.75 -acodec copy "${OUTPUT_DIR}/3c.mp3" -y

# Fragment 8: 3everybody look at me
echo "Extracting: 3everybody look at me..."
ffmpeg -i "${INPUT}" -ss 522.50 -t 1.77 -acodec copy "${OUTPUT_DIR}/3everybody-look-at-me.mp3" -y

# Fragment 9: 3l
echo "Extracting: 3l..."
ffmpeg -i "${INPUT}" -ss 524.30 -t 3.98 -acodec copy "${OUTPUT_DIR}/3l.mp3" -y

echo "All fragments extracted!"
