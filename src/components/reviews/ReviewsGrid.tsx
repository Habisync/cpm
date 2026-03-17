"use client";

import React, { useRef, useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { Review } from "@/lib/beapi";

interface ReviewCardProps {
  review: Review;
  delay?: number;
}

export function ReviewCard({ review, delay = 0 }: ReviewCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setVisible(true), delay);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  const name =
    review.reviewer?.name ||
    `${review.reviewer?.firstName || ""} ${review.reviewer?.lastName || ""}`.trim() ||
    "Anonymous Guest";
  const avatar = review.reviewer?.picture;
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const rating = review.rating || 5;
  const text = review.publicReview || review.text || "";
  const date = review.createdAt
    ? new Date(review.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div
      ref={ref}
      style={{
        background: "#111111",
        border: "1px solid #2A2520",
        borderRadius: 6,
        padding: 24,
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: "opacity 0.5s ease, transform 0.5s ease",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Stars */}
      <div style={{ display: "flex", gap: 3 }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={13}
            style={{
              color: star <= rating ? "#D4A853" : "#2A2520",
              fill: star <= rating ? "#D4A853" : "#2A2520",
            }}
          />
        ))}
      </div>

      {/* Quote */}
      <blockquote
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          fontSize: 16,
          color: "#F5F0E8",
          lineHeight: 1.7,
          fontStyle: "italic",
          flex: 1,
          margin: 0,
        }}
      >
        &ldquo;{text.length > 200 ? text.slice(0, 200) + "…" : text}&rdquo;
      </blockquote>

      {/* Author */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, borderTop: "1px solid #2A2520", paddingTop: 16 }}>
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }}
          />
        ) : (
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: "rgba(212,168,83,0.15)",
              border: "1px solid rgba(212,168,83,0.3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 12,
                fontWeight: 600,
                color: "#D4A853",
              }}
            >
              {initials}
            </span>
          </div>
        )}
        <div>
          <div
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 13,
              fontWeight: 600,
              color: "#F5F0E8",
            }}
          >
            {name}
          </div>
          {(date || review.listing?.title) && (
            <div
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 11,
                color: "#5A5248",
              }}
            >
              {review.listing?.title && (
                <span style={{ color: "#9A9080" }}>{review.listing.title}</span>
              )}
              {review.listing?.title && date && " · "}
              {date}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ReviewsGridProps {
  reviews: Review[];
  loading?: boolean;
  averageRating?: number;
  totalReviews?: number;
  columns?: 2 | 3;
}

export default function ReviewsGrid({
  reviews,
  loading = false,
  averageRating,
  totalReviews,
  columns = 3,
}: ReviewsGridProps) {
  if (loading) {
    return (
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${columns}, 1fr)`, gap: 20 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
            <div className="skeleton" style={{ height: 16, width: "40%" }} />
            <div className="skeleton" style={{ height: 80 }} />
            <div className="skeleton" style={{ height: 36, marginTop: 8 }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {averageRating && totalReviews && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 32,
            padding: "20px 24px",
            background: "#111111",
            border: "1px solid #2A2520",
            borderRadius: 6,
          }}
        >
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 48,
              fontWeight: 700,
              color: "#D4A853",
              lineHeight: 1,
            }}
          >
            {averageRating.toFixed(1)}
          </div>
          <div>
            <div style={{ display: "flex", gap: 3, marginBottom: 4 }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={16}
                  style={{
                    color: star <= Math.round(averageRating) ? "#D4A853" : "#2A2520",
                    fill: star <= Math.round(averageRating) ? "#D4A853" : "#2A2520",
                  }}
                />
              ))}
            </div>
            <div
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 13,
                color: "#9A9080",
              }}
            >
              Based on {totalReviews.toLocaleString()} reviews
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(auto-fill, minmax(300px, 1fr))`,
          gap: 20,
        }}
      >
        {reviews.map((review, i) => (
          <ReviewCard key={review._id} review={review} delay={i * 60} />
        ))}
      </div>
    </div>
  );
}
