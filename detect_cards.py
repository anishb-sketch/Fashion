import os
from PIL import Image

image_path = r"C:\Users\AnishBagwan\.gemini\antigravity-ide\brain\7dcba0b7-2ba7-4b4b-841b-244b5ff75737\.user_uploaded\media_1787639044973.png"

with Image.open(image_path) as img:
    w, h = img.size
    print(f"Size: {w}x{h}")
    # Sample a horizontal line across y=100 to find card edges
    pixels = img.load()
    row = [pixels[x, 100] for x in range(w)]
    
    # Check brightness across the row
    brightness = [(r + g + b) // 3 for r, g, b, *a in row]
    
    in_card = False
    card_starts = []
    card_ends = []
    for x, b in enumerate(brightness):
        if b > 100 and not in_card:
            in_card = True
            card_starts.append(x)
        elif b <= 100 and in_card:
            in_card = False
            card_ends.append(x)
    if in_card:
        card_ends.append(w)
        
    print("Detected card intervals:")
    for i, (s, e) in enumerate(zip(card_starts, card_ends)):
        print(f"Card {i+1}: x=[{s}, {e}], width={e-s}")
