from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate

from .models import Post, Comment, Bookmark, Like, Notification
from .serializers import PostSerializer, CommentSerializer, BookmarkSerializer


# REGISTER

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')

    if not username or not email or not password:
        return Response(
            {'error': 'Please provide username, email, and password'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {'error': 'Username already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {'error': 'Email already exists'},
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password
    )

    token, _ = Token.objects.get_or_create(user=user)

    return Response({
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email
        },
        'token': token.key
    }, status=status.HTTP_201_CREATED)


# LOGIN

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    username = request.data.get('username')
    password = request.data.get('password')

    user = authenticate(
        request,
        username=username,
        password=password
    )

    if user:
        token, _ = Token.objects.get_or_create(user=user)

        return Response({
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email
            },
            'token': token.key
        })

    return Response(
        {'error': 'Invalid credentials'},
        status=status.HTTP_401_UNAUTHORIZED
    )


# LOGOUT

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    try:
        request.user.auth_token.delete()
    except:
        pass

    return Response(
        {'message': 'Successfully logged out'},
        status=status.HTTP_200_OK
    )


# GET ALL POSTS WITH CATEGORY FILTERING

@api_view(['GET'])
@permission_classes([AllowAny])
def get_posts(request):
    posts = Post.objects.all().select_related('author')

    category = request.query_params.get('category')

    if category:
        posts = posts.filter(category=category)

    serializer = PostSerializer(
        posts,
        many=True,
        context={'request': request}
    )

    return Response(serializer.data)


# CREATE POST

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_post(request):
    serializer = PostSerializer(
        data=request.data,
        context={'request': request}
    )

    if serializer.is_valid():
        serializer.save(author=request.user)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


# GET POST DETAIL

@api_view(['GET'])
@permission_classes([AllowAny])
def get_post_detail(request, pk):
    try:
        post = Post.objects.get(pk=pk)

        serializer = PostSerializer(
            post,
            context={'request': request}
        )

        return Response(serializer.data)

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


# UPDATE POST

@api_view(['PUT'])
@permission_classes([IsAuthenticated])
def update_post(request, pk):
    try:
        post = Post.objects.get(pk=pk)

        if post.author != request.user:
            return Response(
                {'error': 'You can only edit your own posts.'},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = PostSerializer(
            post,
            data=request.data,
            partial=True,
            context={'request': request}
        )

        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


# DELETE POST

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_post(request, pk):
    try:
        post = Post.objects.get(pk=pk)

        if post.author != request.user:
            return Response(
                {'error': 'You can only delete your own posts.'},
                status=status.HTTP_403_FORBIDDEN
            )

        post.delete()

        return Response(
            {'message': 'Post deleted successfully.'},
            status=status.HTTP_204_NO_CONTENT
        )

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


# COMMENTS

@api_view(['GET'])
@permission_classes([AllowAny])
def get_comments(request, post_id):
    try:
        post = Post.objects.get(pk=post_id)

        comments = post.comments.all().select_related('author')

        serializer = CommentSerializer(
            comments,
            many=True
        )

        return Response(serializer.data)

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_comment(request, post_id):
    try:
        post = Post.objects.get(pk=post_id)

        data = request.data.copy()
        data['post'] = post.id

        if data.get('parent'):
            try:
                parent = Comment.objects.get(pk=data['parent'])

                if parent.post != post:
                    return Response(
                        {'error': 'Invalid parent comment'},
                        status=status.HTTP_400_BAD_REQUEST
                    )

            except Comment.DoesNotExist:
                return Response(
                    {'error': 'Parent comment not found'},
                    status=status.HTTP_400_BAD_REQUEST
                )

        serializer = CommentSerializer(
            data=data,
            context={'request': request}
        )

        if serializer.is_valid():
            comment = serializer.save(author=request.user)

            if post.author != request.user:
                Notification.objects.create(
                    recipient=post.author,
                    sender=request.user,
                    post=post,
                    notification_type='comment',
                    message=f'{request.user.username} commented on your post.'
                )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


# BOOKMARKS

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_bookmarks(request):
    bookmarks = Bookmark.objects.filter(
        user=request.user
    ).select_related('post', 'post__author')

    serializer = BookmarkSerializer(bookmarks, many=True)

    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def add_bookmark(request, post_id):
    try:
        post = Post.objects.get(pk=post_id)

        bookmark, created = Bookmark.objects.get_or_create(
            user=request.user,
            post=post
        )

        return Response(
            {
                'message': 'Bookmark saved' if created else 'Already bookmarked',
                'bookmarked': True
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK
        )

    except Post.DoesNotExist:
        return Response(
            {'error': 'Post not found'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_bookmark(request, post_id):
    deleted, _ = Bookmark.objects.filter(
        user=request.user,
        post_id=post_id
    ).delete()

    if deleted:
        return Response({'message': 'Bookmark removed'})

    return Response(
        {'error': 'Bookmark not found'},
        status=status.HTTP_404_NOT_FOUND
    )


# LIKES

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def like_post(request, post_id):
    try:
        post = Post.objects.get(pk=post_id)

        like, created = Like.objects.get_or_create(
            user=request.user,
            post=post
        )

        if created and post.author != request.user:
            Notification.objects.create(
                recipient=post.author,
                sender=request.user,
                post=post,
                notification_type='like',
                message=f'{request.user.username} liked your post.'
            )

        return Response({
            "liked": True,
            "likes_count": post.likes.count()
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    except Post.DoesNotExist:
        return Response(
            {"error": "Post not found"},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def unlike_post(request, post_id):
    try:
        post = Post.objects.get(pk=post_id)

        Like.objects.filter(
            user=request.user,
            post=post
        ).delete()

        return Response({
            "liked": False,
            "likes_count": post.likes.count()
        })

    except Post.DoesNotExist:
        return Response(
            {"error": "Post not found"},
            status=status.HTTP_404_NOT_FOUND
        )


# NOTIFICATIONS

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_notifications(request):
    notifications = Notification.objects.filter(
        recipient=request.user
    ).select_related('sender', 'post')

    data = []

    for notification in notifications:
        data.append({
            'id': notification.id,
            'sender': notification.sender.username,
            'post_id': notification.post.id,
            'post_title': notification.post.title,
            'type': notification.notification_type,
            'message': notification.message,
            'is_read': notification.is_read,
            'created_at': notification.created_at,
        })

    unread_count = notifications.filter(is_read=False).count()

    return Response({
        'notifications': data,
        'unread_count': unread_count
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_notification_read(request, notification_id):
    try:
        notification = Notification.objects.get(
            id=notification_id,
            recipient=request.user
        )

        notification.is_read = True
        notification.save(update_fields=['is_read'])

        return Response({'message': 'Notification marked as read'})

    except Notification.DoesNotExist:
        return Response(
            {'error': 'Notification not found'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def mark_all_notifications_read(request):
    Notification.objects.filter(
        recipient=request.user,
        is_read=False
    ).update(is_read=True)

    return Response({'message': 'All notifications marked as read'})