from django.db import models
from django.contrib.auth.models import User

class Album(models.Model):
    STYLE_CHOICES = [
        ('modern', 'Modern'), ('classic', 'Classic'), ('vintage', 'Vintage'),
    ]
    SIZE_CHOICES = [
        ('10x10', '10x10 Square'), ('12x12', '12x12 Square'),
        ('11x14', '11x14 Portrait'), ('14x11', '14x11 Landscape'),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='albums')
    title = models.CharField(max_length=255)
    style = models.CharField(max_length=50, choices=STYLE_CHOICES, default='modern')
    cover_design = models.TextField(blank=True)
    num_pages = models.IntegerField(default=20)
    image_count = models.IntegerField(default=62)
    layout_style = models.TextField(blank=True)  # JSON for layouts
    is_manual = models.BooleanField(default=True)
    size = models.CharField(max_length=50, choices=SIZE_CHOICES, default='10x10')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    archived = models.BooleanField(default=False)

class Image(models.Model):
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='images')
    file = models.ImageField(upload_to='images/')
    position = models.IntegerField(default=0)

class Revision(models.Model):
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='revisions')
    comment = models.TextField()
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)