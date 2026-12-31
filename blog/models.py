from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone


class Post(models.Model):

    CATEGORY_CHOICES = [
        ("technology", "Technology"),
        ("artificial-intelligence", "Artificial Intelligence"),
        ("programming", "Programming"),
        ("science-nature", "Science & Nature"),
        ("cybersecurity", "Cybersecurity"),
        ("gaming-anime", "Gaming & Anime"),
        ("sports", "Sports"),
        ("music-entertainment", "Music & Entertainment"),
        ("travel-adventure", "Travel & Adventure"),
        ("food-lifestyle", "Food & Lifestyle"),
        ("arts-culture", "Arts & Culture"),
        ("business-startups", "Business & Startups"),
    ]

    title = models.CharField(max_length=200)
    content = models.TextField()

    category = models.CharField(
        max_length=40,
        choices=CATEGORY_CHOICES,
        default="technology"
    )

    created_at = models.DateTimeField(default=timezone.now)

    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="posts"
    )

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


class Comment(models.Model):
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="comments"
    )
    author = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="comments"
    )
    content = models.TextField()
    created_at = models.DateTimeField(default=timezone.now)
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="replies"
    )

    def __str__(self):
        return f"Comment by {self.author.username} on {self.post.title}"


class Bookmark(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="bookmarks"
    )
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="bookmarks"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "post")
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} bookmarked {self.post.title}"


class Like(models.Model):
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="likes"
    )
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="likes"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "post")

    def __str__(self):
        return f"{self.user.username} likes {self.post.title}"


class Notification(models.Model):
    recipient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="notifications"
    )
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="sent_notifications"
    )
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="notifications"
    )
    notification_type = models.CharField(
        max_length=20,
        choices=[
            ("like", "Like"),
            ("comment", "Comment"),
        ]
    )
    message = models.CharField(max_length=255)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.sender.username} - {self.notification_type}"