"use client";

import React from "react";
import ListingCard from "./ListingCard";
import type { Listing } from "@/lib/beapi";

interface ListingGridProps {
  listings: Listing[];
  loading?: boolean;
  columns?: 2 | 3 | 4;
}

function SkeletonCard() {
  return (
    <div style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, overflow: "hidden" }}>
      <div className="skeleton" style={{ paddingBottom: "62%" }} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
        <div className="skeleton" style={{ height: 12, width: "40%" }} />
        <div className="skeleton" style={{ height: 18, width: "80%" }} />
        <div className="skeleton" style={{ height: 14, width: "60%" }} />
        <div style={{ display: "flex", gap: 12 }}>
          <div className="skeleton" style={{ height: 12, width: "25%" }} />
          <div className="skeleton" style={{ height: 12, width: "25%" }} />
          <div className="skeleton" style={{ height: 12, width: "20%" }} />
        </div>
      </div>
    </div>
  );
}

export default function ListingGrid({
  listings,
  loading = false,
  columns = 3,
}: ListingGridProps) {
  const gridStyle: React.CSSProperties = {
    display: "grid",
    gap: 24,
    gridTemplateColumns: `repeat(auto-fill, minmax(${columns === 4 ? 280 : columns === 3 ? 320 : 360}px, 1fr))`,
  };

  if (loading) {
    return (
      <div style={gridStyle}>
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!listings || listings.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "80px 20px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: "50%",
            background: "#111111",
            border: "1px solid #2A2520",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
          }}
        >
          🏡
        </div>
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 22,
            color: "#F5F0E8",
          }}
        >
          No properties found
        </div>
        <p
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 14,
            color: "#9A9080",
            maxWidth: 360,
          }}
        >
          Try adjusting your filters or search a different destination
        </p>
      </div>
    );
  }

  return (
    <div style={gridStyle}>
      {listings.map((listing) => (
        <ListingCard key={listing._id} listing={listing} />
      ))}
    </div>
  );
}
