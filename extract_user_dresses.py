import os
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

image_path = Path(r"C:\Users\AnishBagwan\.gemini\antigravity-ide\brain\7dcba0b7-2ba7-4b4b-841b-244b5ff75737\.user_uploaded\media_1787639044973.png")
target_dir = Path(r"C:\Users\AnishBagwan\Desktop\fashion\Anish\virtual-try-on\frontend\public\dresses")
backend_dir = Path(r"C:\Users\AnishBagwan\Desktop\fashion\Anish\virtual-try-on\backend\static\dresses")

target_dir.mkdir(parents=True, exist_ok=True)
backend_dir.mkdir(parents=True, exist_ok=True)

with Image.open(image_path) as source:
    # 7 Cards bounding boxes: (left, top, right, bottom)
    card_boxes = [
        (16, 36, 149, 208),    # 1: Periwinkle Ruched Dress
        (158, 36, 291, 208),   # 2: Red Bubble Flared Dress
        (301, 36, 434, 208),   # 3: Floral Cowl Neck Mini Dress
        (443, 36, 576, 208),   # 4: Denim Button-Down Dress
        (586, 36, 719, 208),   # 5: Cowl Neck Light Blue Ruffle Dress
        (728, 36, 861, 208),   # 6: Pink Pleated Waist Flared Dress
        (870, 36, 1003, 208),  # 7: Burgundy Belted Trench Dress
    ]
    
    # Save the 7 cropped dress images
    for i, box in enumerate(card_boxes, start=1):
        cropped = source.crop(box)
        
        # Upscale with high-quality resampling to 600x800 portrait
        # Create clean white/light studio background
        canvas = Image.new("RGB", (600, 800), (248, 248, 250))
        
        # Clean upscale
        upscaled = cropped.resize((560, 740), Image.Resampling.LANCZOS)
        
        # Slight contrast and sharpness enhancement for crisp studio presentation
        enhancer = ImageEnhance.Sharpness(upscaled)
        upscaled = enhancer.enhance(1.25)
        
        offset = ((600 - 560) // 2, (800 - 740) // 2)
        canvas.paste(upscaled, offset)
        
        dest_front = target_dir / f"dress-{i}.jpg"
        dest_back = backend_dir / f"dress-{i}.jpg"
        
        canvas.save(dest_front, "JPEG", quality=95)
        canvas.save(dest_back, "JPEG", quality=95)
        print(f"Saved Dress #{i} -> {dest_front}")

print("7 user dresses successfully extracted and saved!")
