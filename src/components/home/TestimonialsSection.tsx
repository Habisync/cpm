"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { ReviewCard } from "@/components/reviews/ReviewsGrid";
import type { Review } from "@/lib/beapi";

interface TestimonialsSectionProps {
  reviews?: Review[];
  averageRating?: number;
}

// Default testimonials if no reviews from API
const defaultReviews: Review[] = [
  {
    _id: "1",
    reviewer: { firstName: "Sarah", lastName: "Chen" },
    rating: 5,
    publicReview:
      "An absolutely breathtaking property. The attention to detail was impeccable — from the curated art collection to the private pool overlooking the ocean. This wasn't just a vacation, it was a transformation.",
    listing: { title: "Oceanfront Villa, Malibu" },
    createdAt: "2024-08-01",
  },
  {
    _id: "2",
    reviewer: { firstName: "James", lastName: "Whitmore" },
    rating: 5,
    publicReview:
      "Christiano's team went above and beyond at every turn. The concierge arranged private chef dinners, spa treatments, and wine tastings. We've stayed at luxury properties worldwide — this ranks at the very top.",
    listing: { title: "Vineyard Estate, Napa Valley" },
    createdAt: "2024-07-15",
  },
  {
    _id: "3",
    reviewer: { firstName: "Elena", lastName: "Marchetti" },
    rating: 5,
    publicReview:
      "We booked for our anniversary and it exceeded every expectation. The mountain chalet was immaculate, the views were otherworldly, and the team's responsiveness was unmatched. Already planning our return.",
    listing: { title: "Alpine Chalet, Aspen" },
    createdAt: "2024-06-20",
  },
];

export default function TestimonialsSection({
  reviews,
  averageRating = 4.9,
}: TestimonialsSectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const displayReviews =
    reviews && reviews.length > 0 ? reviews.slice(0, 3) : defaultReviews;

  return (
    <section
      style={{ padding: "80px 0", backgroundColor: "#0A0A0A" }}
      aria-labelledby="testimonials-heading"
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
        {/* Header */}
        <div
          ref={ref}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            marginBottom: 48,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.5s ease",
          }}
        >
          <div>
            <div className="section-divider" />
            <p className="section-label" style={{ marginBottom: 12 }}>
              Guest Stories
            </p>
            <h2
              id="testimonials-heading"
              className="font-display"
              style={{
                fontSize: "clamp(28px, 4vw, 44px)",
                fontWeight: 700,
                color: "#F5F0E8",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              What Our{" "}
              <span style={{ color: "#D4A853" }}>Guests Say</span>
            </h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ display: "flex", gap: 3 }}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} size={16} style={{ color: "#D4A853", fill: "#D4A853" }} />
                ))}
              </div>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#D4A853" }}>
                {averageRating.toFixed(1)}
              </span>
            </div>
            <Link
              href="/reviews"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 12,
                color: "#D4A853",
                textDecoration: "none",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              All Reviews <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* Reviews grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: 20,
          }}
        >
          {displayReviews.map((review, i) => (
            <ReviewCard key={review._id} review={review} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
