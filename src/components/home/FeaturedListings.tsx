"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ListingGrid from "@/components/listings/ListingGrid";
import type { Listing } from "@/lib/beapi";

interface FeaturedListingsProps {
  listings: Listing[];
}

export default function FeaturedListings({ listings }: FeaturedListingsProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      style={{ padding: "80px 0", backgroundColor: "#0D0D0D" }}
      aria-labelledby="featured-heading"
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
              Curated Selection
            </p>
            <h2
              id="featured-heading"
              className="font-display"
              style={{
                fontSize: "clamp(28px, 4vw, 44px)",
                fontWeight: 700,
                color: "#F5F0E8",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              Featured{" "}
              <span style={{ color: "#D4A853" }}>Properties</span>
            </h2>
          </div>
          <Link
            href="/listings"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: 13,
              color: "#D4A853",
              textDecoration: "none",
              fontWeight: 500,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              transition: "gap 200ms ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.gap = "12px")}
            onMouseLeave={(e) => (e.currentTarget.style.gap = "8px")}
          >
            View All Properties
            <ArrowRight size={14} />
          </Link>
        </div>

        <ListingGrid listings={listings} loading={!listings || listings.length === 0} />

        {/* CTA row */}
        {listings && listings.length > 0 && (
          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link
              href="/listings"
              className="btn-outline-gold"
              style={{ display: "inline-flex" }}
            >
              Explore All {listings.length > 0 ? "" : ""} Properties
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
