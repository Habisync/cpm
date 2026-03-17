"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import QuoteWidget from "@/components/booking/QuoteWidget";
import AmenityBadges from "@/components/listings/AmenityBadges";
import { ReviewCard } from "@/components/reviews/ReviewsGrid";
import {
  MapPin, Star, Users, Bed, Bath, Zap, Share2, Heart,
  ChevronLeft, ChevronRight, X, Maximize2,
} from "lucide-react";
import type { Listing, Review } from "@/lib/beapi";

export default function ListingDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [listing, setListing] = useState<Listing | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "amenities" | "reviews">("overview");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [listingRes, reviewsRes] = await Promise.all([
          fetch(`/api/listings/${id}`),
          fetch(`/api/reviews?listingId=${id}&limit=6`),
        ]);
        const listingData = await listingRes.json();
        const reviewsData = await reviewsRes.json();
        setListing(listingData?.listing || listingData || null);
        setReviews(reviewsData?.reviews || reviewsData?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (id) load();
  }, [id]);

  if (loading) {
    return (
      <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ paddingTop: 80 }}>
          <div style={{ maxWidth: 1440, margin: "0 auto", padding: "40px" }}>
            <div className="skeleton" style={{ height: 480, borderRadius: 6, marginBottom: 24 }} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 32 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <div className="skeleton" style={{ height: 32, width: "60%" }} />
                <div className="skeleton" style={{ height: 20, width: "40%" }} />
                <div className="skeleton" style={{ height: 120 }} />
              </div>
              <div className="skeleton" style={{ height: 380, borderRadius: 6 }} />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!listing) {
    return (
      <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ paddingTop: 80, textAlign: "center", padding: "120px 40px" }}>
          <h1 className="font-display" style={{ fontSize: 32, color: "#F5F0E8", marginBottom: 16 }}>
            Property Not Found
          </h1>
          <p style={{ color: "#9A9080", fontFamily: "'Space Grotesk', sans-serif" }}>
            This property may have been removed or is no longer available.
          </p>
        </div>
      </main>
    );
  }

  const images = listing.pictures?.map((p) => p.original || p.thumbnail || "").filter(Boolean) || [];
  if (images.length === 0) {
    images.push("https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80");
  }

  const rating = listing.reviewsStats?.averageRating;
  const reviewCount = listing.reviewsStats?.ratingsCount;
  const city = listing.address?.city || listing.city || "";
  const stateCountry = [listing.address?.state, listing.address?.country]
    .filter(Boolean)
    .join(", ");

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ paddingTop: 80 }}>
        {/* Gallery Hero */}
        <div style={{ position: "relative", backgroundColor: "#111111" }}>
          <div
            style={{
              maxWidth: 1440,
              margin: "0 auto",
              padding: "24px 40px",
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1fr",
              gridTemplateRows: "240px 240px",
              gap: 4,
            }}
          >
            {/* Main image */}
            <div
              style={{
                gridRow: "span 2",
                position: "relative",
                overflow: "hidden",
                borderRadius: "6px 0 0 6px",
                cursor: "pointer",
              }}
              onClick={() => { setGalleryIndex(0); setGalleryOpen(true); }}
            >
              <img
                src={images[0]}
                alt={listing.title || "Property"}
                style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 400ms ease" }}
                onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.03)")}
                onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
              />
            </div>

            {/* Side images */}
            {[1, 2, 3, 4].map((idx, i) => (
              <div
                key={idx}
                style={{
                  position: "relative",
                  overflow: "hidden",
                  borderRadius: i === 1 ? "0 6px 0 0" : i === 3 ? "0 0 6px 0" : 0,
                  cursor: "pointer",
                }}
                onClick={() => { setGalleryIndex(idx); setGalleryOpen(true); }}
              >
                <img
                  src={images[idx] || images[0]}
                  alt={`Property view ${idx + 1}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 400ms ease" }}
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                />
                {/* View all button on last */}
                {idx === 4 && (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "rgba(10,10,10,0.5)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexDirection: "column",
                      gap: 8,
                    }}
                  >
                    <Maximize2 size={20} style={{ color: "#F5F0E8" }} />
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#F5F0E8", letterSpacing: "0.1em" }}>
                      View All {images.length} Photos
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1440, margin: "0 auto", padding: "40px 40px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 48, alignItems: "start" }}>
            {/* Left */}
            <div>
              {/* Title area */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <MapPin size={14} style={{ color: "#D4A853" }} />
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080", letterSpacing: "0.08em", textTransform: "uppercase" }}>
                        {[city, stateCountry].filter(Boolean).join(" · ")}
                      </span>
                      {listing.isInstantBook && (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, background: "#D4A853", color: "#0A0A0A", fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 2, letterSpacing: "0.08em" }}>
                          <Zap size={10} /> Instant Book
                        </span>
                      )}
                    </div>
                    <h1 className="font-display" style={{ fontSize: "clamp(24px, 3vw, 36px)", fontWeight: 700, color: "#F5F0E8", lineHeight: 1.2, marginBottom: 12 }}>
                      {listing.title || listing.nickname}
                    </h1>
                    <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
                      {listing.bedrooms !== undefined && (
                        <span style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
                          <Bed size={14} style={{ color: "#5A5248" }} /> {listing.bedrooms} {listing.bedrooms === 1 ? "bedroom" : "bedrooms"}
                        </span>
                      )}
                      {listing.bathrooms !== undefined && (
                        <span style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
                          <Bath size={14} style={{ color: "#5A5248" }} /> {listing.bathrooms} {listing.bathrooms === 1 ? "bathroom" : "bathrooms"}
                        </span>
                      )}
                      {listing.accommodates && (
                        <span style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
                          <Users size={14} style={{ color: "#5A5248" }} /> Up to {listing.accommodates} guests
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: 8 }}>
                    <button
                      style={{ width: 36, height: 36, border: "1px solid #2A2520", borderRadius: 4, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 200ms ease" }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#D4A853")}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}
                      aria-label="Share"
                    >
                      <Share2 size={14} style={{ color: "#9A9080" }} />
                    </button>
                    <button
                      onClick={() => setSaved(!saved)}
                      style={{ width: 36, height: 36, border: `1px solid ${saved ? "#D4A853" : "#2A2520"}`, borderRadius: 4, background: saved ? "rgba(212,168,83,0.1)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", transition: "all 200ms ease" }}
                      aria-label={saved ? "Remove from saved" : "Save property"}
                    >
                      <Heart size={14} style={{ color: saved ? "#D4A853" : "#9A9080", fill: saved ? "#D4A853" : "none" }} />
                    </button>
                  </div>
                </div>

                {/* Rating */}
                {rating && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ display: "flex", gap: 2 }}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={13} style={{ color: s <= Math.round(rating) ? "#D4A853" : "#2A2520", fill: s <= Math.round(rating) ? "#D4A853" : "#2A2520" }} />
                      ))}
                    </div>
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, fontWeight: 600, color: "#D4A853" }}>
                      {rating.toFixed(1)}
                    </span>
                    {reviewCount && (
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#5A5248" }}>
                        ({reviewCount} reviews)
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Divider */}
              <div style={{ height: 1, background: "#2A2520", marginBottom: 24 }} />

              {/* Tabs */}
              <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #2A2520", marginBottom: 28 }}>
                {(["overview", "amenities", "reviews"] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      padding: "10px 20px",
                      background: "transparent",
                      border: "none",
                      borderBottom: `2px solid ${activeTab === tab ? "#D4A853" : "transparent"}`,
                      color: activeTab === tab ? "#D4A853" : "#9A9080",
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 13,
                      fontWeight: 500,
                      letterSpacing: "0.06em",
                      textTransform: "capitalize",
                      cursor: "pointer",
                      transition: "all 200ms ease",
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              {activeTab === "overview" && (
                <div>
                  <p className="font-body" style={{ fontSize: 17, color: "#9A9080", lineHeight: 1.8, whiteSpace: "pre-line" }}>
                    {listing.description || "This stunning property offers an exceptional luxury experience. Every detail has been carefully curated to provide guests with an unforgettable stay."}
                  </p>
                </div>
              )}

              {activeTab === "amenities" && (
                <AmenityBadges amenities={listing.amenities || []} />
              )}

              {activeTab === "reviews" && (
                <div>
                  {reviews.length > 0 ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
                      {reviews.map((r, i) => (
                        <ReviewCard key={r._id} review={r} delay={i * 60} />
                      ))}
                    </div>
                  ) : (
                    <div style={{ textAlign: "center", padding: "40px 0", color: "#9A9080", fontFamily: "'Space Grotesk', sans-serif", fontSize: 14 }}>
                      No reviews yet for this property.
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Quote Widget */}
            <div style={{ position: "sticky", top: 96 }}>
              <QuoteWidget listing={listing} />
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {galleryOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.97)",
            zIndex: 2000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setGalleryOpen(false)}
        >
          <button
            onClick={() => setGalleryOpen(false)}
            style={{ position: "absolute", top: 20, right: 24, background: "none", border: "none", cursor: "pointer", color: "#F5F0E8", zIndex: 10 }}
          >
            <X size={24} />
          </button>

          <button
            onClick={(e) => { e.stopPropagation(); setGalleryIndex((i) => Math.max(0, i - 1)); }}
            style={{ position: "absolute", left: 20, background: "rgba(10,10,10,0.7)", border: "1px solid #2A2520", borderRadius: 4, width: 44, height: 44, cursor: "pointer", color: "#F5F0E8", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronLeft size={20} />
          </button>

          <img
            src={images[galleryIndex] || images[0]}
            alt={`Photo ${galleryIndex + 1}`}
            style={{ maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain" }}
            onClick={(e) => e.stopPropagation()}
          />

          <button
            onClick={(e) => { e.stopPropagation(); setGalleryIndex((i) => Math.min(images.length - 1, i + 1)); }}
            style={{ position: "absolute", right: 20, background: "rgba(10,10,10,0.7)", border: "1px solid #2A2520", borderRadius: 4, width: 44, height: 44, cursor: "pointer", color: "#F5F0E8", display: "flex", alignItems: "center", justifyContent: "center" }}
          >
            <ChevronRight size={20} />
          </button>

          <div style={{ position: "absolute", bottom: 20, left: "50%", transform: "translateX(-50%)", fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
            {galleryIndex + 1} / {images.length}
          </div>
        </div>
      )}

      <Footer />
    </main>
  );
}
