"use client";

import React, { useState, useEffect, useCallback } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ReviewsGrid from "@/components/reviews/ReviewsGrid";
import { ChevronDown, Star } from "lucide-react";
import type { Review } from "@/lib/beapi";

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);

  const fetchReviews = useCallback(async (pageNum = 1, replace = true) => {
    if (replace) setLoading(true);
    else setLoadingMore(true);

    try {
      const params = new URLSearchParams({ page: String(pageNum), limit: "12" });
      if (ratingFilter) params.set("rating", String(ratingFilter));
      const res = await fetch(`/api/reviews?${params}`);
      const data = await res.json();
      const newReviews = data?.reviews || data?.data || [];
      const newTotal = data?.total || 0;
      const avg = data?.averageRating || 0;

      if (replace) {
        setReviews(newReviews);
        setAverageRating(avg);
        setTotal(newTotal);
      } else {
        setReviews((prev) => [...prev, ...newReviews]);
      }
    } catch {
      console.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [ratingFilter]);

  useEffect(() => {
    setPage(1);
    fetchReviews(1, true);
  }, [ratingFilter]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchReviews(nextPage, false);
  };

  const ratingDist = [5, 4, 3, 2, 1];

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ paddingTop: 80 }}>
        {/* Hero Header */}
        <div style={{ background: "linear-gradient(180deg, #111111 0%, #0A0A0A 100%)", borderBottom: "1px solid #2A2520", padding: "60px 0 40px" }}>
          <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
            <div className="section-divider" />
            <p className="section-label" style={{ marginBottom: 12 }}>Verified Reviews</p>
            <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 48px)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.1, marginBottom: 24 }}>
              What Our <span style={{ color: "#D4A853" }}>Guests Say</span>
            </h1>

            {averageRating > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 32, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span className="font-display" style={{ fontSize: 56, fontWeight: 700, color: "#D4A853", lineHeight: 1 }}>
                    {averageRating.toFixed(1)}
                  </span>
                  <div>
                    <div style={{ display: "flex", gap: 3, marginBottom: 6 }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={18} style={{ color: s <= Math.round(averageRating) ? "#D4A853" : "#2A2520", fill: s <= Math.round(averageRating) ? "#D4A853" : "#2A2520" }} />
                      ))}
                    </div>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
                      {total.toLocaleString()} verified reviews
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1440, margin: "0 auto", padding: "40px 40px" }}>
          {/* Filters */}
          <div style={{ display: "flex", gap: 10, marginBottom: 32, flexWrap: "wrap" }}>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080", display: "flex", alignItems: "center", marginRight: 8 }}>
              Filter by rating:
            </span>
            {[null, 5, 4, 3, 2, 1].map((r) => (
              <button
                key={String(r)}
                onClick={() => setRatingFilter(r)}
                style={{
                  padding: "6px 14px",
                  borderRadius: 2,
                  border: "1px solid",
                  borderColor: ratingFilter === r ? "#D4A853" : "#2A2520",
                  background: ratingFilter === r ? "rgba(212,168,83,0.1)" : "transparent",
                  color: ratingFilter === r ? "#D4A853" : "#9A9080",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 12,
                  cursor: "pointer",
                  transition: "all 200ms ease",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                {r === null ? "All" : (
                  <>
                    {r} <Star size={10} style={{ fill: "#D4A853", color: "#D4A853" }} />
                  </>
                )}
              </button>
            ))}
          </div>

          <ReviewsGrid
            reviews={reviews}
            loading={loading}
            averageRating={averageRating > 0 ? averageRating : undefined}
            totalReviews={total > 0 ? total : undefined}
          />

          {/* Load More */}
          {!loading && reviews.length < total && (
            <div style={{ textAlign: "center", marginTop: 40 }}>
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn-outline-gold"
                style={{ opacity: loadingMore ? 0.7 : 1 }}
              >
                {loadingMore ? "Loading..." : (
                  <>Load More Reviews <ChevronDown size={16} /></>
                )}
              </button>
            </div>
          )}

          {!loading && reviews.length === 0 && (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#9A9080", fontFamily: "'Space Grotesk', sans-serif" }}>
              No reviews found. Be the first to share your experience!
            </div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}
