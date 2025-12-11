from celery import shared_task
from .models import Album, Image
from PIL import Image as PILImage

@shared_task
def generate_auto_layout(album_id):
    album = Album.objects.get(id=album_id)
    images = album.images.all()
    base_pages = album.num_pages - 2
    expected_images = {
        16: 50,
        20: 62,
        30: 92,
        40: 122
    }.get(base_pages, 50)
    # Mock auto layout
    for idx, img in enumerate(images):
        pil_img = PILImage.open(img.file.path)
        pil_img.thumbnail((200, 200))
        pil_img.save(img.file.path)
        img.position = idx
        img.save()
    album.image_count = expected_images
    album.layout_style = '{"layouts": "auto-generated"}'
    album.save()
    print(f"Notification: Auto layout generated for album {album.title}")