import uuid
import secrets
from django.db import models
from django.utils import timezone


def generate_slug():
    return uuid.uuid4().hex[:6]


def generate_secret_key():
    return secrets.token_urlsafe(8)


class Capsule(models.Model):
    owner_name = models.CharField(max_length=100)
    theme = models.CharField(max_length=30, default='neon_midnight')
    slug = models.CharField(max_length=12, unique=True, default=generate_slug)
    secret_key = models.CharField(max_length=20, default=generate_secret_key)
    unlock_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def is_unlocked(self):
        return timezone.now() >= self.unlock_at

    def __str__(self):
        return f"{self.owner_name} ({self.slug})"


class Wish(models.Model):
    capsule = models.ForeignKey(Capsule, related_name='wishes', on_delete=models.CASCADE)
    sender_name = models.CharField(max_length=80, blank=True, default='Anonymous')
    message = models.TextField()
    card_color = models.CharField(max_length=30, default='purple')
    badge = models.CharField(max_length=10, default='🥂')
    likes = models.PositiveIntegerField(default=0)
    fires = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Wish for {self.capsule.owner_name} from {self.sender_name}"
