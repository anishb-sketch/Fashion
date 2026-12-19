import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

output_dir = Path("virtual-try-on/frontend/public/dresses")
output_dir.mkdir(parents=True, exist_ok=True)

# Also create static/dresses in backend for fallback safety
backend_dir = Path("virtual-try-on/backend/static/dresses")
backend_dir.mkdir(parents=True, exist_ok=True)

dresses_meta = [
    (1, "Cider Square Neck Dress", (192, 128, 104), (251, 248, 245), "CASUAL CHIC"),
    (2, "Staud Loren Ruched Dress", (70, 95, 78), (242, 246, 243), "MODERN LUXE"),
    (3, "Ruched Floral Mini Dress", (214, 110, 138), (254, 245, 248), "FLORAL GARDEN"),
    (4, "Self-Portrait Denim Dress", (45, 75, 115), (240, 244, 250), "DENIM COUTURE"),
    (5, "Cowl Neck Blue Dress", (30, 90, 160), (238, 245, 255), "SILK SAPPHIRE"),
    (6, "Pink Flared Dress", (225, 135, 165), (255, 242, 247), "PASTEL ELEGANCE"),
    (7, "Norma Kamali Belted Dress", (185, 140, 90), (252, 247, 240), "BELTED STATEMENT"),
    (8, "Elegant Black Dress", (35, 35, 40), (245, 245, 248), "LITTLE BLACK DRESS"),
    (9, "Red Evening Dress", (185, 40, 45), (254, 240, 242), "EVENING GALA"),
    (10, "Classic White Dress", (140, 145, 155), (255, 255, 255), "PURE MINIMALIST"),
]

for dress_id, name, main_color, bg_color, tag in dresses_meta:
    img = Image.new("RGB", (600, 800), bg_color)
    draw = ImageDraw.Draw(img)

    # Gradient-like background backdrop
    draw.rectangle([(20, 20), (580, 780)], outline=(220, 215, 210), width=2)
    
    # Outer decorative frame
    draw.rectangle([(35, 35), (565, 765)], outline=main_color, width=1)
    
    # Studio mannequin / dress hanger silhouette
    # Hanger
    draw.line([(300, 140), (220, 200)], fill=main_color, width=4)
    draw.line([(300, 140), (380, 200)], fill=main_color, width=4)
    draw.line([(220, 200), (380, 200)], fill=main_color, width=3)
    draw.arc([(285, 105), (315, 140)], start=180, end=0, fill=main_color, width=4)

    # Stylized Dress Silhouette
    neck_left = (250, 210)
    neck_right = (350, 210)
    waist_left = (260, 360)
    waist_right = (340, 360)
    bottom_left = (190, 560)
    bottom_right = (410, 560)

    # Dress polygon body
    dress_points = [
        neck_left, (220, 250), (250, 270),
        waist_left, bottom_left,
        (300, 580),
        bottom_right, waist_right,
        (350, 270), (380, 250), neck_right
    ]
    draw.polygon(dress_points, fill=main_color)

    # Waist accent / belt
    draw.line([(waist_left[0] - 5, waist_left[1]), (waist_right[0] + 5, waist_right[1])], fill=(255, 255, 255), width=4)

    # Tag Badge
    badge_w = 160
    badge_x = (600 - badge_w) // 2
    draw.rounded_rectangle([(badge_x, 600), (badge_x + badge_w, 626)], radius=13, fill=main_color)
    
    # Text info
    draw.text((300, 613), tag, fill=(255, 255, 255), anchor="mm")
    draw.text((300, 655), f"DRESS #{dress_id:02d}", fill=(130, 130, 130), anchor="mm")
    draw.text((300, 685), name, fill=(30, 30, 30), anchor="mm")
    draw.text((300, 725), "Virtual Try-On Sample Asset", fill=(160, 160, 160), anchor="mm")

    # Save to frontend/public/dresses/
    target_path = output_dir / f"dress-{dress_id}.jpg"
    img.save(target_path, "JPEG", quality=95)
    
    # Also save to backend static
    img.save(backend_dir / f"dress-{dress_id}.jpg", "JPEG", quality=95)
    print(f"Generated {target_path}")

print("All 10 placeholder dress images successfully generated!")
