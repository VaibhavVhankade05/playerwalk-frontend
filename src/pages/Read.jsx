import React, { useEffect, useState } from "react";
import axios from "axios";
import "../styles/read.css";
import BASE_URL from "../config";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

// Create axios instance with base URL
const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  },
});

// DUMMY DATA - Defined outside component for easy access
const DUMMY_POSTS = [
  {
    id: 1,
    tag: "Match Updates",
    title: "India Dominates in First Test Against Australia",
    description:
      "Historic victory at the MCG as Indian cricket team showcases exceptional performance. Rohit Sharma's century and Bumrah's five-wicket haul led India to a commanding win.",
    author: "Cricket Times",
    readingTime: "3 min",
    publishedText: "2 hours ago",
    likes: 1240,
    comments: 8,
    shares: 6,
    liked: false,
    saved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1593359868758-f0f84c573d90?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80",
    type: "news",
    content:
      "The Indian cricket team put on a spectacular show at the Melbourne Cricket Ground, securing a historic victory against Australia in the first test match. Captain Rohit Sharma's brilliant century set the tone for the match, while Jasprit Bumrah's five-wicket haul in the second innings sealed the deal for India.\n\nThe team's fielding was exceptional, with several crucial catches that turned the game in India's favor. This victory marks India's third consecutive test win in Australia, showcasing their growing dominance in international cricket.\n\nThe batting lineup showed remarkable resilience against Australia's pace attack, adapting well to the bouncy pitch conditions. The coaching staff's strategy of rotating bowlers and maintaining pressure on Australian batsmen proved highly effective. This win gives India a 1-0 lead in the four-match series.",
    postComments: [
      {
        id: 1,
        user: "vanshh.edits",
        time: "19h",
        text: "Even boys are not safe",
        likes: 270,
        replies: 1,
        edited: true,
        showReplies: false,
      },
      {
        id: 2,
        user: "jussfortimepass09",
        time: "1d",
        text: "Nice try diddy",
        likes: 270,
        replies: 0,
        showReplies: false,
      },
      {
        id: 3,
        user: "istiak_rana18",
        time: "23h",
        text: "",
        likes: 5,
        replies: 0,
        showReplies: false,
      },
      {
        id: 4,
        user: "moiiiii_z18",
        time: "1d",
        text: "",
        likes: 5,
        replies: 0,
        showReplies: false,
      },
      {
        id: 5,
        user: "ritadeep.only26",
        time: "1d",
        text: "Kya back ha ywrr",
        likes: 41,
        replies: 5,
        showReplies: false,
        repliesList: [
          { id: 1, user: "user1", text: "Haha true!", likes: 2 },
          { id: 2, user: "user2", text: "Exactly!", likes: 1 },
        ],
      },
      {
        id: 6,
        user: "_buddha.18",
        time: "1d",
        text: "Underwear brand",
        likes: 0,
        replies: 0,
        showReplies: false,
      },
      {
        id: 7,
        user: "cricket_fan_22",
        time: "5h",
        text: "Amazing victory! Team India is on fire! 🔥",
        likes: 89,
        replies: 2,
        showReplies: false,
        repliesList: [{ id: 1, user: "fan1", text: "Yes! Amazing!", likes: 3 }],
      },
      {
        id: 8,
        user: "sports_analyst",
        time: "3h",
        text: "Rohit's captaincy was outstanding. Perfect field placements!",
        likes: 45,
        replies: 1,
        showReplies: false,
      },
    ],
  },
  {
    id: 2,
    tag: "Coaching Tips",
    title: "Mastering the Art of Spin Bowling",
    description:
      "A comprehensive guide on developing spin bowling techniques, pitch conditions, and mindset...",
    author: "Coach Ravi Kumar",
    readingTime: "12 min",
    publishedText: "3 days ago",
    likes: 2100,
    comments: 12,
    shares: 9,
    liked: false,
    saved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1590080667306-eb444a5c5c8a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80",
    type: "blogs",
    content:
      "Spin bowling is an art that requires patience, skill, and constant practice. The key to mastering spin lies in understanding pitch conditions, grip variations, and reading the batsman's movements.\n\nDifferent types of pitches require different approaches - turning tracks demand more flight while flat pitches require accuracy and variation in pace. Mastering the basic grips for off-spin, leg-spin, and googly is essential for any aspiring spinner.\n\nMental toughness is equally important. A spinner must have the confidence to flight the ball even when being hit for boundaries. Regular practice of different variations and understanding when to use them against different batsmen is crucial for success at higher levels.",
    postComments: [
      {
        id: 1,
        user: "spin_master",
        time: "2d",
        text: "Great tips for beginners!",
        likes: 45,
        replies: 3,
        showReplies: false,
      },
      {
        id: 2,
        user: "cricket_coach",
        time: "1d",
        text: "Focus on wrist position is key",
        likes: 32,
        replies: 1,
        showReplies: false,
      },
    ],
  },
  {
    id: 3,
    tag: "IPL News",
    title: "IPL 2025 Auction: Record-Breaking Bids",
    description:
      "The latest IPL auction sees unprecedented bidding wars as franchises compete for young talent...",
    author: "Sports Weekly",
    readingTime: "5 min",
    publishedText: "5 hours ago",
    likes: 5600,
    comments: 15,
    shares: 14,
    liked: false,
    saved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1621957512403-485b3c8b5c5e?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80",
    type: "news",
    content:
      "The IPL 2025 auction witnessed history being made as several young talents fetched record-breaking prices. Franchises showed aggressive bidding strategies, with particular focus on uncapped Indian players who showed promise in domestic circuits.\n\nThe auction highlighted the growing importance of data analytics in cricket team building. Teams employed sophisticated algorithms to identify players who would complement their existing squads. One franchise broke the bank for a 19-year-old all-rounder who had impressed in recent domestic tournaments.\n\nExperts believe this auction marks a shift in how teams approach player acquisition, with more emphasis on youth development and long-term planning. The successful franchises were those that balanced star power with emerging talent.",
    postComments: [
      {
        id: 1,
        user: "ipl_fanatic",
        time: "3h",
        text: "Can't wait for the new season!",
        likes: 120,
        replies: 5,
        showReplies: false,
      },
      {
        id: 2,
        user: "auction_expert",
        time: "2h",
        text: "Some teams overpaid for untested talent",
        likes: 67,
        replies: 8,
        showReplies: false,
      },
    ],
  },
  {
    id: 4,
    tag: "Health & Fitness",
    title: "Nutrition Guide for Cricket Players",
    description:
      "What you eat can make or break your performance. Expert nutritionists share ideal diet tips...",
    author: "Dr. Meera Patel",
    readingTime: "7 min",
    publishedText: "4 days ago",
    likes: 1800,
    comments: 10,
    shares: 7,
    liked: false,
    saved: false,
    imageUrl:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1200&q=80",
    type: "blogs",
    content:
      "Proper nutrition is fundamental for cricket players who need to maintain energy levels through long matches. A balanced diet rich in complex carbohydrates, lean proteins, and healthy fats is essential.\n\nHydration strategies are equally important, especially during hot weather matches. Players should focus on electrolyte balance and proper timing of meals. Pre-match meals should be consumed 2-3 hours before play, consisting of easily digestible carbohydrates.\n\nPost-match recovery nutrition is crucial for muscle repair and glycogen replenishment. Supplements like protein shakes and electrolyte drinks can be beneficial but should complement, not replace, a balanced diet. Individual dietary needs vary based on playing position, body composition, and match schedule.",
    postComments: [
      {
        id: 1,
        user: "fitness_guru",
        time: "3d",
        text: "Hydration is often overlooked!",
        likes: 56,
        replies: 4,
        showReplies: false,
      },
      {
        id: 2,
        user: "pro_player",
        time: "2d",
        text: "This diet plan really improved my stamina",
        likes: 89,
        replies: 2,
        showReplies: false,
      },
    ],
  },
];

export default function Read() {
  const [tab, setTab] = useState("all");
  const [showFooter, setShowFooter] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [modalMode, setModalMode] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState({
    articles: false,
    article: false,
    submitting: false,
  });

  // Dropdown state for write modal
  const [openCategory, setOpenCategory] = useState(false);
  const [openType, setOpenType] = useState(false);

  // Form data for write modal
  const [writeFormData, setWriteFormData] = useState({
    tag: "",
    title: "",
    description: "",
    author: "",
    readingTime: "",
    publishedText: "",
    type: "",
    content: "",
    image: null,
  });

  const [posts, setPosts] = useState(DUMMY_POSTS); // Initialize with dummy data

  // Filter posts based on tab
  const filteredPosts =
    tab === "all" ? posts : posts.filter((p) => p.type === tab);

  // Scroll effect for footer visibility
  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      if (current > lastScrollY && current > 100) setShowFooter(false);
      else setShowFooter(true);
      setLastScrollY(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  // Helper function to get image URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "https://via.placeholder.com/400x200?text=No+Image";

    // If it's a full URL (like Unsplash), use as is
    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    // If it's a relative path, prepend BASE_URL
    if (imageUrl.startsWith("/")) {
      return `${BASE_URL}${imageUrl}`;
    }

    return imageUrl;
  };

  // Fetch all articles
  const fetchArticles = async () => {
    try {
      setLoading((prev) => ({ ...prev, articles: true }));
      const response = await api.get("/articles");

      if (response.data && response.data.length > 0) {
        const articles = response.data.map((article) => ({
          id: article.id,
          tag: article.tag,
          title: article.title,
          description: article.description,
          author: article.author,
          readingTime: article.readingTime,
          publishedText: article.publishedText,
          likes: article.likes || 0,
          comments: article.comments || 0,
          shares: 0,
          liked: false,
          saved: false,
          imageUrl: article.imageUrl,
          type: article.type,
          content: article.content,
          postComments: article.articleComments
            ? article.articleComments.map((comment) => ({
                id: comment.id,
                user: comment.username,
                time: comment.time
                  ? new Date(comment.time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "Just now",
                text: comment.text,
                likes: 0,
                replies: 0,
                showReplies: false,
              }))
            : [],
        }));
        setPosts(articles);
      } else {
        // If no data from API, use dummy data
        setPosts(DUMMY_POSTS);
      }
    } catch (error) {
      console.error("Error fetching articles:", error);
      // Use dummy data if API fails
      setPosts(DUMMY_POSTS);
    } finally {
      setLoading((prev) => ({ ...prev, articles: false }));
    }
  };

  // Fetch article by ID
  const fetchArticle = async (id) => {
    try {
      setLoading((prev) => ({ ...prev, article: true }));
      const response = await api.get(`/articles/${id}`);
      const article = response.data;
      return {
        id: article.id,
        tag: article.tag,
        title: article.title,
        description: article.description,
        author: article.author,
        readingTime: article.readingTime,
        publishedText: article.publishedText,
        likes: article.likes || 0,
        comments: article.comments || 0,
        shares: 0,
        liked: false,
        saved: false,
        imageUrl: article.imageUrl,
        type: article.type,
        content: article.content,
        postComments: article.articleComments
          ? article.articleComments.map((comment) => ({
              id: comment.id,
              user: comment.username,
              time: comment.time
                ? new Date(comment.time).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "Just now",
              text: comment.text,
              likes: 0,
              replies: 0,
              showReplies: false,
            }))
          : [],
      };
    } catch (error) {
      console.error("Error fetching article:", error);
      // Return dummy post if API fails
      return DUMMY_POSTS.find((post) => post.id === id) || null;
    } finally {
      setLoading((prev) => ({ ...prev, article: false }));
    }
  };

  // Fetch articles on component mount
  useEffect(() => {
    fetchArticles();
  }, []);

  // Like/unlike post
  const toggleLike = async (id, e) => {
    if (e) e.stopPropagation();
    try {
      const response = await api.post(`/articles/${id}/like`);
      // Update local state
      setPosts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                liked: !p.liked,
                likes: p.liked ? p.likes - 1 : p.likes + 1,
              }
            : p
        )
      );
      // Update selected post if open
      if (selectedPost && selectedPost.id === id) {
        setSelectedPost((prev) => ({
          ...prev,
          liked: !prev.liked,
          likes: prev.liked ? prev.likes - 1 : prev.likes + 1,
        }));
      }
    } catch (error) {
      console.error("Error liking post:", error);
      // Fallback to local update
      setPosts((prev) =>
        prev.map((p) =>
          p.id === id
            ? {
                ...p,
                liked: !p.liked,
                likes: p.liked ? p.likes - 1 : p.likes + 1,
              }
            : p
        )
      );
    }
  };

  const toggleSave = (id, e) => {
    e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p))
    );
  };

  const sharePost = (id, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`https://yourapp.com/blog/${id}`);
    alert("🔗 Post link copied!");
  };

  const toggleCommentBox = (id, e) => {
    e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, showComment: !p.showComment } : p))
    );
  };

  const handleCommentEnter = (e, id) => {
    if (e.key === "Enter" && e.target.value.trim() !== "") {
      e.stopPropagation();
      handleCommentSubmit(id, e.target.value);
      e.target.value = "";
    }
  };

  const updateTempComment = (id, value, e) => {
    e.stopPropagation();
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, tempComment: value } : p))
    );
  };

  // Submit comment
  const sendComment = async (id, e) => {
    e.stopPropagation();
    const post = posts.find((p) => p.id === id);
    if (!post?.tempComment?.trim()) return;

    try {
      const username = localStorage.getItem("username") || "Current User";
      const response = await api.post(`/articles/${id}/comment`, null, {
        params: {
          username: username,
          text: post.tempComment,
        },
      });

      // Update local state
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            return {
              ...p,
              comments: p.comments + 1,
              tempComment: "",
              showComment: false,
              postComments: [
                ...p.postComments,
                {
                  id: Date.now(),
                  user: username,
                  time: "Just now",
                  text: post.tempComment,
                  likes: 0,
                  replies: 0,
                  showReplies: false,
                },
              ],
            };
          }
          return p;
        })
      );
    } catch (error) {
      console.error("Error adding comment:", error);
      // Fallback to local update
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === id && p.tempComment?.trim() !== "") {
            return {
              ...p,
              comments: p.comments + 1,
              tempComment: "",
              showComment: false,
            };
          }
          return p;
        })
      );
    }
  };

  const handleCommentSubmit = async (id, text) => {
    if (!text.trim()) return;

    try {
      const username = localStorage.getItem("username") || "Current User";
      const response = await api.post(`/articles/${id}/comment`, null, {
        params: {
          username: username,
          text: text,
        },
      });

      // Update local state
      setPosts((prev) =>
        prev.map((p) => {
          if (p.id === id) {
            return {
              ...p,
              comments: p.comments + 1,
              postComments: [
                ...p.postComments,
                {
                  id: Date.now(),
                  user: username,
                  time: "Just now",
                  text: text,
                  likes: 0,
                  replies: 0,
                  showReplies: false,
                },
              ],
            };
          }
          return p;
        })
      );

      // Update selected post
      if (selectedPost && selectedPost.id === id) {
        setSelectedPost((prev) => ({
          ...prev,
          comments: prev.comments + 1,
          postComments: [
            ...prev.postComments,
            {
              id: Date.now(),
              user: username,
              time: "Just now",
              text: text,
              likes: 0,
              replies: 0,
              showReplies: false,
            },
          ],
        }));
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  const openPostModal = async (post) => {
    // Try to fetch latest article data
    const updatedPost = await fetchArticle(post.id);
    if (updatedPost) {
      setSelectedPost({
        ...updatedPost,
        liked: post.liked,
        saved: post.saved,
        showComment: false,
      });
    } else {
      setSelectedPost(post);
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedPost(null);
    setModalMode("");
    setOpenCategory(false);
    setOpenType(false);
    setWriteFormData({
      tag: "",
      title: "",
      description: "",
      author: "",
      readingTime: "",
      publishedText: "",
      type: "",
      content: "",
      image: null,
    });
  };

  const addComment = async () => {
    if (!commentText.trim() || !selectedPost) return;

    try {
      const username = localStorage.getItem("username") || "Current User";
      const response = await api.post(
        `/articles/${selectedPost.id}/comment`,
        null,
        {
          params: {
            username: username,
            text: commentText,
          },
        }
      );

      const newComment = {
        id: Date.now(),
        user: username,
        time: "Just now",
        text: commentText,
        likes: 0,
        replies: 0,
        showReplies: false,
      };

      const updatedPost = {
        ...selectedPost,
        comments: selectedPost.comments + 1,
        postComments: [...selectedPost.postComments, newComment],
      };

      setSelectedPost(updatedPost);
      setPosts((prev) =>
        prev.map((p) => (p.id === selectedPost.id ? updatedPost : p))
      );
      setCommentText("");
    } catch (error) {
      console.error("Error adding comment:", error);
      alert("Failed to add comment. Please try again.");
    }
  };

  const toggleReplies = (commentId) => {
    setSelectedPost((prev) => ({
      ...prev,
      postComments: prev.postComments.map((c) =>
        c.id === commentId ? { ...c, showReplies: !c.showReplies } : c
      ),
    }));
  };

  // Handle dropdown selections for write modal
  const handleSelect = (name, value) => {
    setWriteFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "tag") setOpenCategory(false);
    if (name === "type") setOpenType(false);
  };

  // Handle input changes for write modal
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setWriteFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setWriteFormData((prev) => ({
        ...prev,
        image: file,
      }));
    }
  };

  // Submit write form
  const handleSubmitArticle = async (e) => {
    e.preventDefault();

    if (!isWriteFormValid()) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      setLoading((prev) => ({ ...prev, submitting: true }));

      const formData = new FormData();
      formData.append("tag", writeFormData.tag);
      formData.append("title", writeFormData.title);
      formData.append("description", writeFormData.description);
      formData.append("author", writeFormData.author);
      formData.append("readingTime", writeFormData.readingTime);
      formData.append("publishedText", writeFormData.publishedText);
      formData.append("type", writeFormData.type);
      formData.append("content", writeFormData.content);

      // Use correct parameter name 'img' as per backend controller
      if (writeFormData.image) {
        formData.append("img", writeFormData.image);
      }

      console.log("Submitting article with form data:", {
        tag: writeFormData.tag,
        title: writeFormData.title,
        description: writeFormData.description,
        author: writeFormData.author,
        readingTime: writeFormData.readingTime,
        publishedText: writeFormData.publishedText,
        type: writeFormData.type,
        content: writeFormData.content.substring(0, 100) + "...",
        hasImage: !!writeFormData.image,
      });

      const response = await api.post("/articles/create", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      console.log("Article created successfully:", response.data);
      alert("Article published successfully!");
      closeModal();
      fetchArticles(); // Refresh articles list
    } catch (error) {
      console.error("Error creating article:", error);

      if (error.response) {
        console.error("Error response:", error.response.data);
        console.error("Error status:", error.response.status);

        if (error.response.status === 500) {
          alert(
            "Server error occurred. Please check if the backend server is running properly."
          );
        } else {
          alert(
            `Failed to create article: ${
              error.response.data.message || "Unknown error"
            }`
          );
        }
      } else if (error.request) {
        console.error("No response received:", error.request);
        alert(
          "No response from server. Please check your internet connection."
        );
      } else {
        console.error("Request setup error:", error.message);
        alert(`Failed to create article: ${error.message}`);
      }
    } finally {
      setLoading((prev) => ({ ...prev, submitting: false }));
    }
  };

  // Form validation
  const isWriteFormValid = () => {
    return (
      writeFormData.tag &&
      writeFormData.title.trim() &&
      writeFormData.description.trim() &&
      writeFormData.author.trim() &&
      writeFormData.readingTime.trim() &&
      writeFormData.publishedText.trim() &&
      writeFormData.type &&
      writeFormData.content.trim()
    );
  };

  return (
    <>
      <Navbar />

      <div
        className="container-fluid mt-3"
        style={{ paddingLeft: "80px", paddingRight: "80px" }}
      >
        <div className="read-header">
          <div className="title-section">
            <i className="fa-solid fa-book-open icon"></i>
            <h2>Read</h2>
          </div>
          <button
            className="write-article-btn"
            onClick={() => {
              setModalMode("write");
              setModalOpen(true);
            }}
          >
            <i className="fa-solid fa-plus"></i> Write Article
          </button>
        </div>

        <div className="read-tabs">
          <div
            className={`tab-btn ${tab === "all" ? "active" : ""}`}
            onClick={() => setTab("all")}
          >
            All
          </div>
          <div
            className={`tab-btn ${tab === "news" ? "active" : ""}`}
            onClick={() => setTab("news")}
          >
            News
          </div>
          <div
            className={`tab-btn ${tab === "blogs" ? "active" : ""}`}
            onClick={() => setTab("blogs")}
          >
            Blogs
          </div>
        </div>

        {loading.articles ? (
          <div className="text-center py-5">
            <i className="fa-solid fa-spinner fa-spin me-2"></i>
            Loading articles...
          </div>
        ) : (
          <div className="blog-grid">
            {filteredPosts.length === 0 ? (
              <div className="text-center py-5 col-span-3">
                <p>No articles found. Be the first to write one!</p>
              </div>
            ) : (
              filteredPosts.map((p) => (
                <div
                  key={p.id}
                  className="blog-card"
                  onClick={() => openPostModal(p)}
                >
                  <div className="tag">{p.tag}</div>
                  <img
                    src={getImageUrl(p.imageUrl)}
                    alt={p.title}
                    className="blog-img"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/400x200?text=Image+Not+Found";
                    }}
                  />

                  <div className="blog-content">
                    <h3 className="blog-title">{p.title}</h3>
                    <p className="blog-desc">{p.description}</p>

                    <div className="blog-author">
                      <div className="author-icon">
                        <i className="fa-solid fa-user"></i>
                      </div>

                      <span className="author-name">{p.author}</span>

                      <div className="time-section">
                        <i className="fa-regular fa-clock"></i>
                        <span>{p.readingTime}</span>
                      </div>

                      <span className="date-text">{p.publishedText}</span>
                    </div>

                    <div className="blog-footer">
                      <div className="action-row">
                        <div
                          className={`action-btn like ${
                            p.liked ? "active" : ""
                          }`}
                          onClick={(e) => toggleLike(p.id, e)}
                        >
                          <i
                            className={`fa-${
                              p.liked ? "solid" : "regular"
                            } fa-heart`}
                          ></i>
                          <span>{p.likes}</span>
                        </div>

                        <div
                          className="action-btn comment"
                          onClick={(e) => toggleCommentBox(p.id, e)}
                        >
                          <i className="fa-regular fa-comment"></i>
                          <span>{p.comments}</span>
                        </div>

                        <div
                          className="action-btn share"
                          onClick={(e) => sharePost(p.id, e)}
                        >
                          <i className="fa-solid fa-share-nodes"></i>
                        </div>

                        <div
                          className={`action-btn save ${
                            p.saved ? "active" : ""
                          }`}
                          onClick={(e) => toggleSave(p.id, e)}
                        >
                          <i className="fa-solid fa-bookmark"></i>
                        </div>
                      </div>
                    </div>

                    {p.showComment && (
                      <div
                        className="comment-box"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="comment-row">
                          <input
                            type="text"
                            className="comment-input"
                            placeholder="Write a comment..."
                            value={p.tempComment || ""}
                            onChange={(e) =>
                              updateTempComment(p.id, e.target.value, e)
                            }
                            onKeyDown={(e) => handleCommentEnter(e, p.id)}
                          />

                          <button
                            className="comment-send"
                            onClick={(e) => sendComment(p.id, e)}
                          >
                            <i className="fa-solid fa-paper-plane"></i>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {modalOpen && selectedPost && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="post-modal" onClick={(e) => e.stopPropagation()}>
            <div className="post-modal-header">
              <button className="post-modal-close" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="post-modal-content">
              <div className="post-modal-grid">
                <div className="post-modal-left">
                  <div className="post-modal-author-info">
                    <div className="post-modal-author-icon">
                      <i className="fa-solid fa-user"></i>
                    </div>
                    <div>
                      <div className="post-modal-author-name">
                        {selectedPost.author}
                      </div>
                      <div className="post-modal-meta">
                        <span>
                          <i className="fa-regular fa-clock"></i>{" "}
                          {selectedPost.readingTime}
                        </span>
                        <span>{selectedPost.publishedText}</span>
                      </div>
                    </div>
                    <div className="post-modal-tag">{selectedPost.tag}</div>
                  </div>

                  <h2 className="post-modal-title">{selectedPost.title}</h2>

                  <img
                    src={getImageUrl(selectedPost.imageUrl)}
                    alt={selectedPost.title}
                    className="post-modal-img"
                    onError={(e) => {
                      e.target.src =
                        "https://via.placeholder.com/800x400?text=Image+Not+Found";
                    }}
                  />

                  <div className="post-modal-text">
                    {selectedPost.content
                      .split("\n\n")
                      .map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                  </div>
                </div>

                <div className="post-modal-right">
                  <div className="comments-section">
                    <div className="comments-list">
                      {loading.article ? (
                        <div className="text-center py-5">
                          <i className="fa-solid fa-spinner fa-spin"></i>
                          Loading comments...
                        </div>
                      ) : selectedPost.postComments?.length === 0 ? (
                        <div className="text-center py-5">
                          <p>No comments yet. Be the first to comment!</p>
                        </div>
                      ) : (
                        selectedPost.postComments?.map((comment) => (
                          <div key={comment.id} className="comment-item">
                            <div className="comment-user-info">
                              <div className="comment-user-avatar">
                                <i className="fa-solid fa-user"></i>
                              </div>
                              <div className="comment-user-details">
                                <div className="comment-user-name">
                                  {comment.user}
                                  {comment.edited && (
                                    <span className="edited-badge">Edited</span>
                                  )}
                                </div>
                                <div className="comment-time">
                                  {comment.time}
                                </div>
                              </div>
                            </div>

                            {comment.text && (
                              <div className="comment-text">{comment.text}</div>
                            )}

                            <div className="comment-actions">
                              <button className="comment-like-btn">
                                <i className="fa-regular fa-heart"></i>
                                {comment.likes > 0 && (
                                  <span>{comment.likes}</span>
                                )}
                              </button>
                              <button className="comment-reply-btn">
                                Reply
                              </button>
                              {comment.replies > 0 && (
                                <button
                                  className="view-replies-btn"
                                  onClick={() => toggleReplies(comment.id)}
                                >
                                  {comment.showReplies
                                    ? `Hide replies (${comment.replies})`
                                    : `View replies (${comment.replies})`}
                                </button>
                              )}
                            </div>
                            {comment.showReplies && comment.repliesList && (
                              <div className="replies-container">
                                {comment.repliesList.map((reply) => (
                                  <div key={reply.id} className="reply-item">
                                    <div className="reply-user-info">
                                      <div className="reply-user-avatar">
                                        <i className="fa-solid fa-user"></i>
                                      </div>
                                      <div className="reply-user-details">
                                        <div className="reply-user-name">
                                          {reply.user}
                                        </div>
                                      </div>
                                    </div>
                                    <div className="reply-text">
                                      {reply.text}
                                    </div>
                                    <div className="reply-actions">
                                      <button className="reply-like-btn">
                                        <i className="fa-regular fa-heart"></i>
                                        {reply.likes > 0 && (
                                          <span>{reply.likes}</span>
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="add-comment-section">
                      <div className="post-modal-actions">
                        <div
                          className={`action-btn like ${
                            selectedPost.liked ? "active" : ""
                          }`}
                          onClick={(e) => {
                            toggleLike(selectedPost.id, e);
                          }}
                        >
                          <i
                            className={`fa-${
                              selectedPost.liked ? "solid" : "regular"
                            } fa-heart`}
                          ></i>
                          <span>{selectedPost.likes}</span>
                        </div>

                        <div className="action-btn comment">
                          <i className="fa-regular fa-comment"></i>
                          <span>{selectedPost.comments}</span>
                        </div>

                        <div
                          className="action-btn share"
                          onClick={(e) => sharePost(selectedPost.id, e)}
                        >
                          <i className="fa-solid fa-share-nodes"></i>
                        </div>

                        <div
                          className={`action-btn save ${
                            selectedPost.saved ? "active" : ""
                          }`}
                          onClick={(e) => {
                            toggleSave(selectedPost.id, e);
                          }}
                        >
                          <i className="fa-solid fa-bookmark"></i>
                        </div>
                      </div>

                      <div className="add-comment-header">
                        <div className="comment-user-avatar">
                          <i className="fa-solid fa-user"></i>
                        </div>
                        <div className="add-comment-input-wrapper">
                          <input
                            type="text"
                            className="add-comment-input"
                            placeholder="Add a comment..."
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            onKeyPress={(e) =>
                              e.key === "Enter" && addComment()
                            }
                          />
                          <button
                            className="add-comment-btn"
                            onClick={addComment}
                            disabled={!commentText.trim()}
                          >
                            Post
                          </button>
                        </div>
                      </div>
                      <div className="comment-note">
                        <i className="fa-solid fa-heart"></i>
                        <span>
                          Liked by <strong>tanmay_singh_001</strong> and others
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalOpen && modalMode === "write" && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="write-modal" onClick={(e) => e.stopPropagation()}>
            <div className="write-modal-header">
              <h2>Write Article</h2>
              <button className="write-modal-close" onClick={closeModal}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSubmitArticle}>
              <div className="write-modal-content">
                <div className="modal-field">
                  <label>Tag *</label>
                  <div
                    className="custom-select"
                    onClick={() => setOpenCategory(!openCategory)}
                  >
                    <div className="selected-value">
                      {writeFormData.tag ? writeFormData.tag : "Select tag"}
                    </div>
                    {openCategory && (
                      <div className="dropdown">
                        {[
                          "Match Updates",
                          "Coaching Tips",
                          "IPL News",
                          "Health & Fitness",
                          "Player Profiles",
                          "Team Analysis",
                          "Tournament News",
                          "Training Techniques",
                        ].map((item) => (
                          <div
                            key={item}
                            className="dropdown-item"
                            onClick={() => handleSelect("tag", item)}
                          >
                            {item}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="modal-field">
                  <label>Title *</label>
                  <input
                    type="text"
                    name="title"
                    className="modal-input"
                    placeholder="Enter title"
                    value={writeFormData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="modal-field">
                  <label>Description *</label>
                  <textarea
                    name="description"
                    className="modal-textarea"
                    placeholder="Write description..."
                    value={writeFormData.description}
                    onChange={handleInputChange}
                    required
                  ></textarea>
                </div>

                <div className="modal-row">
                  <div className="modal-field">
                    <label>Author *</label>
                    <input
                      type="text"
                      name="author"
                      className="modal-input"
                      placeholder="Author name"
                      value={writeFormData.author}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Reading Time *</label>
                    <input
                      type="text"
                      name="readingTime"
                      className="modal-input"
                      placeholder="e.g. 3 min"
                      value={writeFormData.readingTime}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="modal-row">
                  <div className="modal-field">
                    <label>Published Time *</label>
                    <input
                      type="text"
                      name="publishedText"
                      className="modal-input"
                      placeholder="e.g. 2 hours ago"
                      value={writeFormData.publishedText}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="modal-field">
                    <label>Type *</label>
                    <div
                      className="custom-select"
                      onClick={() => setOpenType(!openType)}
                    >
                      <div className="selected-value">
                        {writeFormData.type
                          ? writeFormData.type.charAt(0).toUpperCase() +
                            writeFormData.type.slice(1)
                          : "Select type"}
                      </div>
                      {openType && (
                        <div className="dropdown">
                          {["news", "blogs"].map((item) => (
                            <div
                              key={item}
                              className="dropdown-item"
                              onClick={() => handleSelect("type", item)}
                            >
                              {item.charAt(0).toUpperCase() + item.slice(1)}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="modal-field">
                  <label>Content *</label>
                  <textarea
                    name="content"
                    className="modal-textarea"
                    placeholder="Write full article content..."
                    rows="6"
                    value={writeFormData.content}
                    onChange={handleInputChange}
                    required
                  ></textarea>
                </div>

                <div className="modal-field">
                  <label>Upload Article Image (Optional)</label>
                  <div className="file-upload-box">
                    <input
                      type="file"
                      id="articleImage"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                    />
                    <label htmlFor="articleImage" className="custom-file-btn">
                      <i className="fa-solid fa-upload"></i> Choose Image
                    </label>
                    {writeFormData.image && (
                      <p className="file-name">{writeFormData.image.name}</p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="modal-submit"
                  disabled={!isWriteFormValid() || loading.submitting}
                >
                  {loading.submitting ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin me-2"></i>
                      Publishing...
                    </>
                  ) : (
                    "Publish Article"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className={showFooter ? "footer-visible" : "footer-hidden"}>
        <Footer />
      </div>
    </>
  );
}
