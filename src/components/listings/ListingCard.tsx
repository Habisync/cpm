"use client";

import React from "react";
import Link from "next/link";
import { MapPin, Star, Users, Bed, Bath, Zap } from "lucide-react";
import type { Listing } from "@/lib/beapi";

interface ListingCardProps {
  listing: Listing;
  priority?: boolean;
}

function formatPrice(price?: number, currency?: string): string {
  if (!price) return "Price on request";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

function getImageUrl(listing: Listing): string {
  const pic =
    listing.pictures?.[0]?.original ||
    listing.pictures?.[0]?.thumbnail ||
    listing.picture?.original ||
    listing.picture?.thumbnail;
  return pic || `https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=75`;
}

export default function ListingCard({ listing }: ListingCardProps) {
  const imageUrl = getImageUrl(listing);
  const price = listing.prices?.basePrice;
  const currency = listing.prices?.currency;
  const rating = listing.reviewsStats?.averageRating;
  const reviewCount = listing.reviewsStats?.ratingsCount;
  const city =
    listing.address?.city || listing.city || "—";

  return (
    <Link
      href={`/listings/${listing._id}`}
      style={{ textDecoration: "none", display: "block" }}
      aria-label={`View ${listing.title || "listing"}`}
    >
      <article
        className="card-hover"
        style={{
          background: "#111111",
          border: "1px solid #2A2520",
          borderRadius: 6,
          overflow: "hidden",
          cursor: "pointer",
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Image */}
        <div style={{ position: "relative", paddingBottom: "62%", overflow: "hidden" }}>
          <img
            src={imageUrl}
            alt={listing.title || "Property"}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 400ms ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.04)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />

          {/* Badges */}
          <div style={{ position: "absolute", top: 12, left: 12, display: "flex", gap: 6 }}>
            {listing.isInstantBook && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "#D4A853",
                  color: "#0A0A0A",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 10,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  padding: "4px 8px",
                  borderRadius: 2,
                }}
              >
                <Zap size={9} />
                Instant
              </span>
            )}
          </div>

          {/* Price overlay */}
          {price && (
            <div
              style={{
                position: "absolute",
                bottom: 12,
                right: 12,
                background: "rgba(10,10,10,0.85)",
                backdropFilter: "blur(8px)",
                border: "1px solid rgba(212,168,83,0.3)",
                borderRadius: 4,
                padding: "6px 10px",
              }}
            >
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#D4A853",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {formatPrice(price, currency)}
              </span>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#9A9080" }}>
                /night
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: "16px 16px 20px", flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Location */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              marginBottom: 8,
            }}
          >
            <MapPin size={11} style={{ color: "#D4A853", flexShrink: 0 }} />
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 11,
                color: "#9A9080",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
              }}
            >
              {city}
            </span>
          </div>

          {/* Title */}
          <h3
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 17,
              fontWeight: 700,
              color: "#F5F0E8",
              lineHeight: 1.3,
              marginBottom: 10,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {listing.title || listing.nickname || "Luxury Property"}
          </h3>

          {/* Specs */}
          <div style={{ display: "flex", gap: 14, marginBottom: 12 }}>
            {listing.bedrooms !== undefined && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                <Bed size={12} style={{ color: "#5A5248" }} />
                {listing.bedrooms} {listing.bedrooms === 1 ? "bed" : "beds"}
              </span>
            )}
            {listing.bathrooms !== undefined && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                <Bath size={12} style={{ color: "#5A5248" }} />
                {listing.bathrooms} {listing.bathrooms === 1 ? "bath" : "baths"}
              </span>
            )}
            {listing.accommodates && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                <Users size={12} style={{ color: "#5A5248" }} />
                Up to {listing.accommodates}
              </span>
            )}
          </div>

          {/* Rating */}
          {rating && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: "auto" }}>
              <div style={{ display: "flex", gap: 2 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={11}
                    style={{
                      color: star <= Math.round(rating) ? "#D4A853" : "#2A2520",
                      fill: star <= Math.round(rating) ? "#D4A853" : "#2A2520",
                    }}
                  />
                ))}
              </div>
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#D4A853",
                }}
              >
                {rating.toFixed(1)}
              </span>
              {reviewCount && (
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#5A5248" }}>
                  ({reviewCount})
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
