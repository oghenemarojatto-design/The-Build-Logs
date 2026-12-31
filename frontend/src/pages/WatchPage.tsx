import { useState } from "react";
import {
  FiPlayCircle,
  FiSearch,
  FiVideo,
} from "react-icons/fi";
import "./WatchPage.css";

const categories = [
  "All",
  "Technology",
  "Artificial Intelligence",
  "Programming",
  "Science & Nature",
  "Cybersecurity",
  "Gaming & Anime",
  "Sports",
  "Music & Entertainment",
  "Travel & Adventure",
  "Food & Lifestyle",
  "Arts & Culture",
  "Business & Startups",
];

const videos = [
  {
    id: "z-EtmaFJieY",
    title: "Machine Learning & Artificial Intelligence",
    description:
      "Understand how computers learn, make predictions, and use artificial intelligence.",
    category: "Artificial Intelligence",
    channel: "CrashCourse",
  },
  {
    id: "Xpxmqbd6zO4",
    title: "Let's Learn About Technology",
    description:
      "Explore technology, inventions, engineering, and problem-solving.",
    category: "Technology",
    channel: "CBeebies",
  },
  {
    id: "PL8dPuuaLjXtNlUrzyH5r6jN9ulIgZBpdo",
    title: "Crash Course Computer Science",
    description:
      "Explore computer science concepts through an educational video series.",
    category: "Programming",
    channel: "CrashCourse",
    playlist: true,
  },
];

export default function WatchPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredVideos = videos.filter((video) => {
    const matchesCategory =
      activeCategory === "All" ||
      video.category === activeCategory;

    const matchesSearch =
      video.title.toLowerCase().includes(search.toLowerCase()) ||
      video.description.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="watch-page">
      <section className="watch-hero">
        <div className="watch-hero-content">
          <span className="watch-eyebrow">
            <FiPlayCircle /> THE BUILD LOGS WATCH
          </span>

          <h1>
            Watch. Learn. <span>Discover.</span>
          </h1>

          <p>
            Explore videos, discover new ideas, and learn something
            interesting across different categories.
          </p>
        </div>
      </section>

      <section className="watch-content">
        <div className="watch-heading">
          <div>
            <span className="watch-section-label">VIDEO LIBRARY</span>
            <h2>Explore videos</h2>
            <p>Choose a category and find something worth watching.</p>
          </div>

          <label className="watch-search">
            <FiSearch />
            <input
              type="search"
              placeholder="Search videos..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
        </div>

        <div className="watch-categories">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                activeCategory === category ? "active" : ""
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="watch-results-heading">
          <h3>
            {activeCategory === "All"
              ? "Featured videos"
              : activeCategory}
          </h3>

          <span>
            {filteredVideos.length}{" "}
            {filteredVideos.length === 1 ? "video" : "videos"}
          </span>
        </div>

        {filteredVideos.length > 0 ? (
          <div className="watch-grid">
            {filteredVideos.map((video) => (
              <article className="watch-card" key={video.id}>
                <div className="watch-video-frame">
                  <iframe
                    src={
                      video.playlist
                        ? `https://www.youtube-nocookie.com/embed/videoseries?list=${video.id}`
                        : `https://www.youtube-nocookie.com/embed/${video.id}`
                    }
                    title={video.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                  />
                </div>

                <div className="watch-card-info">
                  <span className="watch-video-category">
                    {video.category}
                  </span>

                  <h3>{video.title}</h3>

                  <p>{video.description}</p>

                  <span className="watch-channel">
                    {video.channel}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="watch-empty">
            <FiVideo />
            <h3>No videos found yet</h3>
            <p>
              We're working on adding videos to this category.
              Try another category.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}