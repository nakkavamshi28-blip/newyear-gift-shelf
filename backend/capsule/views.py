from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Capsule, Wish
from .serializers import CapsuleSerializer, WishSerializer


@api_view(['POST'])
def create_capsule(request):
    serializer = CapsuleSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        capsule = serializer.save()
        return Response(CapsuleSerializer(capsule, context={'request': request}).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
def get_capsule(request, slug):
    capsule = get_object_or_404(Capsule, slug=slug)
    serializer = CapsuleSerializer(capsule, context={'request': request})
    return Response(serializer.data)


@api_view(['POST'])
def add_wish(request, slug):
    capsule = get_object_or_404(Capsule, slug=slug)
    data = request.data.copy()
    if not data.get('sender_name', '').strip():
        data['sender_name'] = 'Anonymous'
    serializer = WishSerializer(data=data, context={'request': request})
    if serializer.is_valid():
        serializer.save(capsule=capsule)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
def react_wish(request, wish_id):
    wish = get_object_or_404(Wish, id=wish_id)
    reaction = request.data.get('type')
    if reaction == 'likes':
        wish.likes += 1
    elif reaction == 'fires':
        wish.fires += 1
    wish.save()
    return Response({'likes': wish.likes, 'fires': wish.fires})
