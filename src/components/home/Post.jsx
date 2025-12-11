import React, { useRef, useState, useCallback, useMemo, useEffect } from "react";
import axios from "axios";
import "../../styles/post.css";
import BASE_URL from "../../config";

export default function Post() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState({});
  const [expandedComments, setExpandedComments] = useState({});
  const [isExpanded, setIsExpanded] = useState(false);
  const [postContent, setPostContent] = useState("");
  const [postLocation, setPostLocation] = useState("");
  const [postImages, setPostImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef(null);
  const fileInputRef = useRef(null);

  // Fetch posts on component mount
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${BASE_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
      // Fallback to mock data if API fails
      setPosts(getMockPosts());
    } finally {
      setLoading(false);
    }
  };

  const handleLike = useCallback(async (postId) => {
    try {
      const response = await axios.post(`${BASE_URL}/posts/${postId}/like`);
      setPosts(prev =>
        prev.map(post =>
          post.id === postId
            ? {
                ...post,
                likesCount: response.data.likesCount,
                likedByUser: response.data.likedByUser,
              }
            : post
        )
      );
    } catch (error) {
      console.error("Error liking post:", error);
      setPosts(prev =>
        prev.map(post =>
          post.id === postId
            ? {
                ...post,
                likesCount: post.likedByUser ? post.likesCount - 1 : post.likesCount + 1,
                likedByUser: !post.likedByUser,
              }
            : post
        )
      );
    }
  }, []);

  const handleSave = useCallback((postId) => {
    setPosts(prev =>
      prev.map(post =>
        post.id === postId ? { ...post, isSaved: !post.isSaved } : post
      )
    );
  }, []);

  const handleAddComment = useCallback(
    async (postId) => {
      const text = commentText[postId]?.trim();
      if (!text) return;

      try {
        const response = await axios.post(`${BASE_URL}/posts/${postId}/comments`, {
          content: text,
        });

        setPosts(prev =>
          prev.map(post =>
            post.id === postId
              ? {
                  ...post,
                  comments: [response.data, ...post.comments],
                  commentsCount: post.commentsCount + 1,
                }
              : post
          )
        );

        setCommentText(prev => ({ ...prev, [postId]: "" }));
      } catch (error) {
        console.error("Error adding comment:", error);
        const newComment = {
          id: Date.now(),
          content: text,
          author: { username: "you" },
          likesCount: 0,
          likedByUser: false,
          createdAt: new Date().toISOString(),
        };

        setPosts(prev =>
          prev.map(post =>
            post.id === postId
              ? {
                  ...post,
                  comments: [newComment, ...post.comments],
                  commentsCount: post.commentsCount + 1,
                }
              : post
          )
        );

        setCommentText(prev => ({ ...prev, [postId]: "" }));
      }
    },
    [commentText]
  );

  const toggleComments = useCallback((postId) => {
    setExpandedComments(prev => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  }, []);

  const handleCommentChange = useCallback((postId, text) => {
    setCommentText(prev => ({ ...prev, [postId]: text }));
  }, []);

  const handleCommentLike = useCallback(async (postId, commentId) => {
    try {
      setPosts(prev =>
        prev.map(post => {
          if (post.id !== postId) return post;

          return {
            ...post,
            comments: post.comments.map(comment =>
              comment.id === commentId
                ? {
                    ...comment,
                    likedByUser: !comment.likedByUser,
                    likesCount: comment.likedByUser ? comment.likesCount - 1 : comment.likesCount + 1,
                  }
                : comment
            ),
          };
        })
      );
    } catch (error) {
      console.error("Error liking comment:", error);
    }
  }, []);

  const handleDoubleClick = useCallback(
    (postId) => {
      handleLike(postId);
      const likeElement = document.getElementById(`like-animation-${postId}`);
      if (!likeElement) return;

      likeElement.style.display = "flex";
      setTimeout(() => (likeElement.style.display = "none"), 900);
    },
    [handleLike]
  );

  const handleInputClick = useCallback(() => {
    setIsExpanded(true);
  }, []);

  const handleCancel = useCallback(() => {
    setIsExpanded(false);
    setPostContent("");
    setPostLocation("");
    setPostImages([]);
    setImagePreviews([]);
  }, []);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + postImages.length > 10) {
      alert("Maximum 10 images allowed");
      return;
    }
    
    setPostImages(prev => [...prev, ...files]);
    
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...previews]);
  };

  const removeImage = (index) => {
    setPostImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handlePostSubmit = useCallback(async () => {
    if (!postContent.trim()) return;

    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append("content", postContent);
      if (postLocation.trim()) {
        formData.append("location", postLocation);
      }
      
      postImages.forEach((image, index) => {
        formData.append("images", image);
      });

      const response = await axios.post(`${BASE_URL}/posts`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setPosts(prev => [response.data, ...prev]);
      handleCancel();
      alert("Post created successfully!");
    } catch (error) {
      console.error("Error creating post:", error);
      alert("Failed to create post. Please try again.");
    } finally {
      setUploading(false);
    }
  }, [postContent, postLocation, postImages, handleCancel]);

  const handleBackgroundClick = useCallback(
    (e) => {
      if (e.target === e.currentTarget) {
        handleCancel();
      }
    },
    [handleCancel]
  );

  const handleCommentKeyPress = useCallback(
    (e, postId) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleAddComment(postId);
      }
    },
    [handleAddComment]
  );

  const postComponents = useMemo(
    () =>
      posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          commentText={commentText[post.id] || ""}
          isExpanded={expandedComments[post.id]}
          onLike={handleLike}
          onSave={handleSave}
          onAddComment={handleAddComment}
          onToggleComments={toggleComments}
          onCommentChange={handleCommentChange}
          onCommentLike={handleCommentLike}
          onDoubleClick={handleDoubleClick}
          onCommentKeyPress={handleCommentKeyPress}
        />
      )),
    [
      posts,
      commentText,
      expandedComments,
      handleLike,
      handleSave,
      handleAddComment,
      toggleComments,
      handleCommentChange,
      handleCommentLike,
      handleDoubleClick,
      handleCommentKeyPress,
    ]
  );

  return (
    <div className="feed-section">
      <CreatePostCard
        inputRef={inputRef}
        postContent={postContent}
        onInputClick={handleInputClick}
        onContentChange={setPostContent}
      />

      {isExpanded && (
        <ExpandedPostModal
          postContent={postContent}
          postLocation={postLocation}
          imagePreviews={imagePreviews}
          uploading={uploading}
          onContentChange={setPostContent}
          onLocationChange={setPostLocation}
          onImageSelect={handleImageSelect}
          onRemoveImage={removeImage}
          onCancel={handleCancel}
          onSubmit={handlePostSubmit}
          onBackgroundClick={handleBackgroundClick}
          fileInputRef={fileInputRef}
        />
      )}

      {loading && (
        <div className="loading-posts">
          <div className="spinner"></div>
          <p>Loading posts...</p>
        </div>
      )}

      {!loading && postComponents.length > 0 && postComponents}

      {!loading && postComponents.length === 0 && (
        <div className="empty-state">
          <i className="fa-solid fa-baseball-bat-ball"></i>
          <h3>No Posts Yet</h3>
          <p>Be the first to share your cricket journey!</p>
        </div>
      )}
    </div>
  );
}

const CreatePostCard = React.memo(
  ({ inputRef, postContent, onInputClick, onContentChange }) => (
    <div className="create-post-card">
      <div className="create-post-header">
        <img
          src="https://i.pravatar.cc/50?img=5"
          className="create-post-avatar"
          alt="Your profile"
        />
        <div className="create-post-input">
          <input
            ref={inputRef}
            type="text"
            placeholder="Share your cricket journey..."
            className="post-input"
            onClick={onInputClick}
            value={postContent}
            onChange={(e) => onContentChange(e.target.value)}
            readOnly
          />
          <div className="post-options">
            <i className="fa-solid fa-image" aria-label="Add photo"></i>
            <i className="fa-solid fa-video" aria-label="Add video"></i>
            <i className="fa-solid fa-calendar" aria-label="Add event"></i>
          </div>
        </div>
      </div>
    </div>
  )
);

const ExpandedPostModal = React.memo(
  ({
    postContent,
    postLocation,
    imagePreviews,
    uploading,
    onContentChange,
    onLocationChange,
    onImageSelect,
    onRemoveImage,
    onCancel,
    onSubmit,
    onBackgroundClick,
    fileInputRef,
  }) => (
    <div className="post-modal-overlay" onClick={onBackgroundClick}>
      <div className="expanded-post-card">
        <div className="expanded-post-header">
          <h3>Create Post</h3>
          <button
            className="close-btn"
            onClick={onCancel}
            aria-label="Close post creation"
            disabled={uploading}
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="expanded-post-content">
          <div className="expanded-user-info">
            <img
              src="https://i.pravatar.cc/50?img=5"
              className="expanded-avatar"
              alt="Your profile"
            />
            <div className="user-details">
              <span className="user-name">You</span>
              <span className="post-privacy">
                <i className="fa-solid fa-earth-americas"></i> Public
              </span>
            </div>
          </div>

          <div className="post-textarea-container">
            <textarea
              className="post-textarea"
              placeholder="What's happening in your cricket world?"
              value={postContent}
              onChange={(e) => onContentChange(e.target.value)}
              autoFocus
              aria-label="Post content"
              disabled={uploading}
            />
          </div>

          {postLocation || imagePreviews.length > 0 ? (
            <div className="post-attachments">
              {postLocation && (
                <div className="location-input">
                  <i className="fa-solid fa-location-dot"></i>
                  <input
                    type="text"
                    value={postLocation}
                    onChange={(e) => onLocationChange(e.target.value)}
                    disabled={uploading}
                    placeholder="Add location"
                  />
                </div>
              )}

              {imagePreviews.length > 0 && (
                <div className="image-preview-container">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="image-preview-wrapper">
                      <img src={preview} alt={`Preview ${index + 1}`} className="image-preview" />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => onRemoveImage(index)}
                        disabled={uploading}
                      >
                        <i className="fa-solid fa-times"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : null}

          <div className="location-input" style={{ marginTop: '16px' }}>
            <i className="fa-solid fa-location-dot"></i>
            <input
              type="text"
              placeholder="Add location (optional)"
              value={postLocation}
              onChange={(e) => onLocationChange(e.target.value)}
              disabled={uploading}
            />
          </div>

          <div className="media-options">
            <button 
              className="media-option" 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              type="button"
            >
              <i className="fa-solid fa-image"></i>
              <span>Photo/Video</span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={onImageSelect}
                accept="image/*,video/*"
                multiple
                style={{ display: 'none' }}
                disabled={uploading}
              />
            </button>
            <button className="media-option" disabled={uploading} type="button">
              <i className="fa-solid fa-user-group"></i>
              <span>Tag People</span>
            </button>
            <button className="media-option" disabled={uploading} type="button">
              <i className="fa-solid fa-face-smile"></i>
              <span>Feeling/Activity</span>
            </button>
          </div>
        </div>

        <div className="post-action-buttons">
          <button 
            className="cancel-btn" 
            onClick={onCancel}
            disabled={uploading}
            type="button"
          >
            Cancel
          </button>
          <button
            className="submit-post-btn"
            onClick={onSubmit}
            disabled={!postContent.trim() || uploading}
            type="button"
          >
            {uploading ? (
              <>
                <div className="post-spinner"></div>
                Posting...
              </>
            ) : (
              'Post'
            )}
          </button>
        </div>
      </div>
    </div>
  )
);

const PostCard = React.memo(
  ({
    post,
    commentText,
    isExpanded,
    onLike,
    onSave,
    onAddComment,
    onToggleComments,
    onCommentChange,
    onCommentLike,
    onDoubleClick,
    onCommentKeyPress,
  }) => {
    const handleCommentSubmit = () => {
      onAddComment(post.id);
    };

    const formatTime = (timestamp) => {
      if (!timestamp) return 'Just now';
      const date = new Date(timestamp);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return date.toLocaleDateString();
    };

    return (
      <div className="post-card">
        <div className="post-header">
          <div className="post-user-info">
            <img
              src={post.author?.avatar || `https://i.pravatar.cc/50?img=${post.id}`}
              className="avatar"
              alt={`${post.author?.username || 'User'}'s profile`}
            />
            <div>
              <p className="post-user">
                {post.author?.username || 'Unknown User'}{' '}
                <span className="verify" aria-label="Verified">
                  ✔
                </span>
              </p>
              <p className="post-time">
                {post.location ? `${post.location} • ` : ''}{formatTime(post.createdAt)}
              </p>
            </div>
          </div>
          <button className="more-options" aria-label="More options">
            <i className="fa-solid fa-ellipsis"></i>
          </button>
        </div>

        <div
          className="post-image-container"
          onDoubleClick={() => onDoubleClick(post.id)}
          role="button"
          tabIndex={0}
          aria-label="Double click to like post"
        >
          {post.imageUrls && post.imageUrls.length > 0 && (
            <img
              src={post.imageUrls[0]}
              className="post-img"
              alt={`Post by ${post.author?.username || 'User'}`}
            />
          )}
          <div className="like-animation" id={`like-animation-${post.id}`}>
            <i className="fa-solid fa-heart"></i>
          </div>
        </div>

        <div className="post-actions">
          <div className="action-buttons">
            <button
              className={`action-btn like-btn ${post.likedByUser ? "liked" : ""}`}
              onClick={() => onLike(post.id)}
              aria-label={post.likedByUser ? "Unlike post" : "Like post"}
            >
              <i
                className={`fa-${post.likedByUser ? "solid" : "regular"} fa-heart`}
              ></i>
            </button>

            <button
              className="action-btn comment-btn"
              onClick={() => onToggleComments(post.id)}
              aria-label="Comment on post"
            >
              <i className="fa-regular fa-comment"></i>
            </button>

            <button className="action-btn share-btn" aria-label="Share post">
              <i className="fa-regular fa-paper-plane"></i>
            </button>
          </div>

          <button
            className={`action-btn save-btn ${post.isSaved ? "saved" : ""}`}
            onClick={() => onSave(post.id)}
            aria-label={post.isSaved ? "Unsave post" : "Save post"}
          >
            <i
              className={`fa-${post.isSaved ? "solid" : "regular"} fa-bookmark`}
            ></i>
          </button>
        </div>

        <div className="post-stats">
          <p className="likes">{post.likesCount?.toLocaleString()} likes</p>

          <p className="post-text">
            <span className="username">{post.author?.username || 'User'}</span> {post.content}
          </p>

          {!isExpanded && post.comments && post.comments.length > 0 && (
            <button
              className="view-comments"
              onClick={() => onToggleComments(post.id)}
              aria-expanded="false"
            >
              View all {post.commentsCount?.toLocaleString() || post.comments.length} comments
            </button>
          )}

          {isExpanded && post.comments && (
            <div className="comments-section">
              {post.comments.slice(0, 10).map((comment) => (
                <div key={comment.id} className="comment">
                  <div className="comment-content">
                    <p className="comment-text">
                      <span className="username">{comment.author?.username || 'User'}</span>{' '}
                      {comment.content}
                    </p>
                    <button
                      className="comment-like"
                      onClick={() => onCommentLike(post.id, comment.id)}
                      aria-label={comment.likedByUser ? "Unlike comment" : "Like comment"}
                    >
                      <i
                        className={`fa-${
                          comment.likedByUser ? "solid" : "regular"
                        } fa-heart`}
                      ></i>
                      <small>{comment.likesCount || 0}</small>
                    </button>
                  </div>
                </div>
              ))}

              {post.comments.length > 10 && (
                <button
                  className="view-more-comments"
                  onClick={() => {/* Load more comments */}}
                >
                  View more comments...
                </button>
              )}

              <button
                className="hide-comments"
                onClick={() => onToggleComments(post.id)}
              >
                Hide comments
              </button>
            </div>
          )}

          <p className="post-time-ago">{formatTime(post.createdAt).toUpperCase()}</p>
        </div>

        <div className="add-comment">
          <input
            type="text"
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => onCommentChange(post.id, e.target.value)}
            onKeyPress={(e) => onCommentKeyPress(e, post.id)}
            aria-label="Add a comment"
          />
          <button
            className={`comment-submit-btn ${commentText.trim() ? "active" : ""}`}
            onClick={handleCommentSubmit}
            disabled={!commentText.trim()}
            aria-label="Post comment"
          >
            Post
          </button>
        </div>
      </div>
    );
  }
);

const getMockPosts = () => {
  return [
    {
      id: 1,
      author: { username: "virat.kohli", avatar: "https://i.pravatar.cc/50?img=32" },
      content: "What a thrilling match at the MCG! The crowd support was incredible 🔥 Special thanks to all the fans. On to the next challenge!",
      imageUrls: ["https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500"],
      likesCount: 89765,
      likedByUser: false,
      commentsCount: 2156,
      location: "Melbourne",
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      comments: [
        {
          id: 1,
          content: "Great game skip! 🔥",
          author: { username: "rohit.sharma" },
          likesCount: 234,
          likedByUser: false,
          createdAt: new Date(Date.now() - 1800000).toISOString(),
        },
      ],
      isSaved: false,
    },
  ];
};