from PIL import Image, ImageDraw
from pathlib import Path

target_dir = Path(r"C:\Users\AnishBagwan\Desktop\fashion\Anish\virtual-try-on\frontend\public\dresses")
backend_dir = Path(r"C:\Users\AnishBagwan\Desktop\fashion\Anish\virtual-try-on\backend\static\dresses")

remaining = [
    (8, "Elegant Black Evening Dress", (25, 25, 28), (248, 248, 250), "LITTLE BLACK DRESS"),
    (9, "Emerald Green Silk Slip Dress", (22, 90, 65), (245, 250, 247), "SILK SATIN"),
    (10, "Classic White Minimalist Dress", (210, 215, 220), (255, 255, 255), "PURE MINIMALIST"),
]

for dress_id, name, main_color, bg_color, tag in remaining:
    img = Image.new("RGB", (600, 800), bg_color)
    draw = ImageDraw.Draw(img)

    # Frame & Silhouette
    draw.rectangle([(20, 20), (580, 780)], outline=(225, 225, 230), width=2)
    draw.rectangle([(35, 35), (565, 765)], outline=main_color, width=1)
    
    # Hanger
    draw.line([(300, 140), (220, 200)], fill=main_color, width=4)
    draw.line([(300, 140), (380, 200)], fill=main_color, width=4)
    draw.line([(220, 200), (380, 200)], fill=main_color, width=3)
    draw.arc([(285, 105), (315, 140)], start=180, end=0, fill=main_color, width=4)

    # Silhouette
    neck_left = (250, 210)
    neck_right = (350, 210)
    waist_left = (260, 360)
    waist_right = (340, 360)
    bottom_left = (200, 560)
    bottom_right = (400, 560)

    dress_points = [
        neck_left, (220, 250), (250, 270),
        waist_left, bottom_left,
        (300, 580),
        bottom_right, waist_right,
        (350, 270), (380, 250), neck_right
    ]
    draw.polygon(dress_points, fill=main_color)

    # Tag Badge
    badge_w = 160
    badge_x = (600 - badge_w) // 2
    draw.rounded_rectangle([(badge_x, 600), (badge_x + badge_w, 626)], radius=13, fill=main_color)
    
    draw.text((300, 613), tag, fill=(255, 255, 255) if main_color[0] < 200 else (30, 30, 30), anchor="mm")
    draw.text((300, 655), f"DRESS #{dress_id:02d}", fill=(130, 130, 130), anchor="mm")
    draw.text((300, 685), name, fill=(30, 30, 30), anchor="mm")

    target_path = target_dir / f"dress-{dress_id}.jpg"
    backend_path = backend_dir / f"dress-{dress_id}.jpg"
    img.save(target_path, "JPEG", quality=95)
    img.save(backend_path, "JPEG", quality=95)

print("Remaining dresses generated!")
