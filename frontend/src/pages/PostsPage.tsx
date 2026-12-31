import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaArrowRight,
  FaClock,
  FaMagnifyingGlass,
  FaPlus,
  FaUser,
} from "react-icons/fa6";

import { getPosts } from "../services/posts";
import type { Post } from "../services/posts";

import "./PostsPage.css";

const categories = [
  { value: "technology", label: "Technology" },
  { value: "artificial-intelligence", label: "Artificial Intelligence" },
  { value: "programming", label: "Programming" },
  { value: "science-nature", label: "Science & Nature" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "gaming-anime", label: "Gaming & Anime" },
  { value: "sports", label: "Sports" },
  { value: "music-entertainment", label: "Music & Entertainment" },
  { value: "travel-adventure", label: "Travel & Adventure" },
  { value: "food-lifestyle", label: "Food & Lifestyle" },
  { value: "arts-culture", label: "Arts & Culture" },
  { value: "business-startups", label: "Business & Startups" },
];

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchParams] = useSearchParams();
  const selectedCategory = searchParams.get("category");

  const categoryLabel = categories.find(
    (category) => category.value === selectedCategory
  )?.label;

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPosts();
      setPosts(data);
    } catch (err) {
      console.error("Failed to load posts:", err);
      setError("Unable to load articles.");
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = posts.filter((post) => {
    const query = search.toLowerCase();

    const matchesCategory =
      !selectedCategory || post.category === selectedCategory;

    const matchesSearch =
      post.title.toLowerCase().includes(query) ||
      post.content.toLowerCase().includes(query) ||
      post.category?.toLowerCase().includes(query) ||
      post.author?.username.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="posts-page">
      <div className="posts-glow posts-glow-one" />
      <div className="posts-glow posts-glow-two" />

      <section className="posts-hero">
        <motion.div
          className="posts-hero-content"
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <span className="posts-label">
            THE BUILD LOGS ARTICLES
          </span>

          <h1>
            {categoryLabel ? (
              <>
                Explore <span>{categoryLabel}.</span>
              </>
            ) : (
              <>
                Explore ideas
                <br />
                that <span>matter.</span>
              </>
            )}
          </h1>

          <p>
            Discover stories, knowledge and ideas from
            the The Build Logs community.
          </p>

          <div className="posts-search">
            <FaMagnifyingGlass />

            <input
              type="text"
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </motion.div>

        <motion.div
          className="posts-create"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          <Link to="/create-post">
            <FaPlus />
            Create Post
          </Link>
        </motion.div>
      </section>

      <section className="posts-section">
        <div className="posts-section-header">
          <div>
            <span className="section-mini-label">
              {categoryLabel ? "SELECTED CATEGORY" : "LATEST KNOWLEDGE"}
            </span>

            <h2>
              {categoryLabel ? (
                <>
                  {categoryLabel} <span>articles</span>
                </>
              ) : (
                <>
                  Latest <span>articles</span>
                </>
              )}
            </h2>

            {selectedCategory && (
              <Link
                to="/posts"
                className="clear-category"
              >
                View all articles
              </Link>
            )}
          </div>

          <span className="post-count">
            {filteredPosts.length}{" "}
            {filteredPosts.length === 1 ? "article" : "articles"}
          </span>
        </div>

        {loading && (
          <div className="posts-status">
            <div className="loading-spinner" />
            <p>Loading articles...</p>
          </div>
        )}

        {!loading && error && (
          <div className="posts-status error">
            <p>{error}</p>
            <button onClick={loadPosts}>Try again</button>
          </div>
        )}

        {!loading && !error && filteredPosts.length === 0 && (
          <div className="posts-status">
            <h3>No articles found</h3>
            <p>
              {selectedCategory
                ? "There are no articles in this category yet."
                : "Try searching for something else."}
            </p>
          </div>
        )}

        {!loading && !error && filteredPosts.length > 0 && (
          <div className="posts-grid">
            {filteredPosts.map((post, index) => (
              <motion.article
                key={post.id}
                className="post-card"
                initial={{ opacity: 0, y: 35 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08,
                }}
                whileHover={{ y: -8 }}
              >
                <div className="post-visual">
                  <div className="visual-orbit orbit-one" />
                  <div className="visual-orbit orbit-two" />

                  <div className="post-symbol">
                    {index % 3 === 0
                      ? "✦"
                      : index % 3 === 1
                      ? "◈"
                      : "✧"}
                  </div>

                  <span className="post-category">
                    {categories.find(
                      (category) => category.value === post.category
                    )?.label || "Knowledge"}
                  </span>
                </div>

                <div className="post-card-content">
                  <h3>{post.title}</h3>

                  <p>
                    {post.content.length > 130
                      ? `${post.content.slice(0, 130)}...`
                      : post.content}
                  </p>

                  <div className="post-meta">
                    <div className="post-author">
                      <div className="post-avatar">
                        <FaUser />
                      </div>

                      <span>
                        {post.author?.username || "Anonymous"}
                      </span>
                    </div>

                    <div className="post-time">
                      <FaClock />
                      <span>5 min read</span>
                    </div>
                  </div>

                  <Link
                    to={`/posts/${post.id}`}
                    className="read-post"
                  >
                    <span>Read article</span>
                    <FaArrowRight />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}