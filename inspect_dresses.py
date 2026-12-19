import os
from PIL import Image

image_path = r"C:\Users\AnishBagwan\.gemini\antigravity-ide\brain\7dcba0b7-2ba7-4b4b-841b-244b5ff75737\.user_uploaded\media_1787639044973.png"

with Image.open(image_path) as img:
    print(f"Original image size: {img.size}")
    w, h = img.size
    
    # Let's inspect the cards
    # Top bar has "Sponsored Products" and cards start below around y=150 or so
    # Let's crop test slices
