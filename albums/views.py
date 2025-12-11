from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Album, Image, Revision
from .serializers import AlbumSerializer
from .tasks import generate_auto_layout
from PIL import Image as PILImage
import requests  # For Zenfolio

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Album, Image, Revision
from .serializers import AlbumSerializer
from .tasks import generate_auto_layout
import requests

class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.all()
    serializer_class = AlbumSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(user=self.request.user)

    # THIS IS THE CRITICAL FIX
    def perform_create(self, serializer):
        """Auto-assign the authenticated user to the new album"""
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'])
    def upload_images(self, request):
        album_id = request.data['album_id']
        files = request.FILES.getlist('files')
        album = Album.objects.get(id=album_id, user=request.user)  # Security check
        for file in files:
            Image.objects.create(album=album, file=file)
        print(f"Notification: Images uploaded to album {album.title}")
        return Response({'status': 'images uploaded'})

    @action(detail=True, methods=['post'])
    def request_revision(self, request, pk=None):
        album = self.get_object()  # Already filtered by user
        comment = request.data.get('comment', '').strip()
        if not comment:
            return Response({'error': 'Comment is required'}, status=status.HTTP_400_BAD_REQUEST)
        Revision.objects.create(album=album, comment=comment, user=request.user)
        print(f"Notification: Revision requested for album {album.title}")
        return Response({'status': 'revision requested'})

    @action(detail=True, methods=['post'])
    def generate_auto(self, request, pk=None):
        album = self.get_object()
        if album.is_manual:
            return Response({'error': 'This is a manual album'}, status=status.HTTP_400_BAD_REQUEST)
        generate_auto_layout.delay(album.id)
        return Response({'status': 'generation started'})

    @action(detail=True, methods=['post'])
    def archive(self, request, pk=None):
        album = self.get_object()
        album.archived = True
        album.save()
        return Response({'status': 'archived'})

    @action(detail=False, methods=['post'])
    def import_zenfolio(self, request):
        gallery_url = request.data.get('gallery_url')
        if not gallery_url:
            return Response({'error': 'gallery_url required'}, status=400)
        # Stub for Zenfolio API
        print(f"Importing from Zenfolio: {gallery_url}")
        # In real implementation: fetch and save images
        return Response({'status': 'import queued'})