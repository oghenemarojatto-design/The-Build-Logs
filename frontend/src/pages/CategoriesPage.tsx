import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa6";

import { getPosts } from "../services/posts";
import type { Post } from "../services/posts";

import "./CategoriesPage.css";

const categories = [
  {
    value: "technology",
    label: "Technology",
    description: "Discover the latest innovations and digital trends.",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=900",
  },
  {
    value: "artificial-intelligence",
    label: "Artificial Intelligence",
    description: "Explore AI, machine learning and the future.",
    image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=900",
  },
  {
    value: "programming",
    label: "Programming",
    description: "Ideas, tutorials and experiences from developers.",
    image: "https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=900",
  },
  {
    value: "science-nature",
    label: "Science & Nature",
    description: "Explore discoveries, science and our natural world.",
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=900",
  },
  {
    value: "cybersecurity",
    label: "Cybersecurity",
    description: "Learn about digital safety and online security.",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=900",
  },
  {
    value: "gaming-anime",
    label: "Gaming & Anime",
    description: "Gaming culture, anime and entertainment.",
    image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=900",
  },
  {
    value: "sports",
    label: "Sports",
    description: "Stories, opinions and conversations about sports.",
    image: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=900",
  },
  {
    value: "music-entertainment",
    label: "Music & Entertainment",
    description: "Music, movies, celebrities and pop culture.",
    image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=900",
  },
  {
    value: "travel-adventure",
    label: "Travel & Adventure",
    description: "Discover destinations and exciting experiences.",
    image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900",
  },
  {
    value: "food-lifestyle",
    label: "Food & Lifestyle",
    description: "Food, everyday living and personal experiences.",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900",
  },
  {
    value: "arts-culture",
    label: "Arts & Culture",
    description: "Creativity, art, history and culture.",
    image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=900",
  },
  {
    value: "business-startups",
    label: "Business & Startups",
    description: "Entrepreneurship, ideas and business growth.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900",
  },
];

export default function CategoriesPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const data = await getPosts();
        setPosts(data);
      } catch (error) {
        console.error("Failed to load category counts:", error);
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
  }, []);

  return (
    <main className="categories-page">
      <section className="categories-hero">
        <span className="categories-label">EXPLORE THE BUILD LOGS</span>

        <h1>
          Discover your next
          <br />
          <span>great read.</span>
        </h1>

        <p>
          Explore different topics, discover fresh perspectives
          and find stories that interest you.
        </p>
      </section>

      <section className="categories-section">
        <div className="categories-heading">
          <div>
            <span>FIND YOUR INTEREST</span>
            <h2>Explore Categories</h2>
          </div>

          <p>12 topics to explore</p>
        </div>

        <div className="categories-grid">
          {categories.map((category, index) => {
            const count = posts.filter(
              (post) => post.category === category.value
            ).length;

            return (
              <Link
                to={`/posts?category=${category.value}`}
                key={category.value}
                className="category-card"
                style={{
                  backgroundImage: `url("${category.image}")`,
                }}
              >
                <div className="category-overlay" />

                <div className="category-card-content">
                  <span className="category-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div>
                    <h3>{category.label}</h3>
                    <p>{category.description}</p>

                    <div className="category-card-bottom">
                      <span>
                        {loading
                          ? "Loading..."
                          : `${count} ${count === 1 ? "article" : "articles"}`}
                      </span>

                      <span className="category-arrow">
                        <FaArrowRight />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}