from rest_framework import serializers
from .models import Capsule, Wish


class WishSerializer(serializers.ModelSerializer):
    class Meta:
        model = Wish
        fields = ['id', 'sender_name', 'message', 'card_color', 'badge', 'likes', 'fires', 'created_at']

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        secret_key = request.query_params.get('key') if request else None
        is_owner = secret_key == instance.capsule.secret_key

        # Hide message text if capsule is still locked and viewer is not the owner
        if not instance.capsule.is_unlocked and not is_owner:
            data['message'] = "🔒 Locked until New Year 2027!"
        return data


class CapsuleSerializer(serializers.ModelSerializer):
    wishes = WishSerializer(many=True, read_only=True)
    is_unlocked = serializers.ReadOnlyField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Capsule
        fields = ['id', 'owner_name', 'theme', 'slug', 'secret_key', 'unlock_at', 'is_unlocked', 'is_owner', 'wishes']
        extra_kwargs = {
            'secret_key': {'read_only': True}
        }

    def get_is_owner(self, obj):
        request = self.context.get('request')
        secret_key = request.query_params.get('key') if request else None
        return secret_key == obj.secret_key

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get('request')
        # Only expose secret_key right after creation (POST)
        if request and request.method != 'POST':
            data.pop('secret_key', None)
        return data
