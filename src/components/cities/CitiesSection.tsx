"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

interface City {
  name: string;
  image: string;
  count?: number;
  description?: string;
  size?: "large" | "medium" | "small";
}

const defaultCities: City[] = [
  {
    name: "Miami Beach",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=75",
    description: "Sun-drenched waterfront estates",
    size: "large",
  },
  {
    name: "Aspen",
    image: "https://images.unsplash.com/photo-1551524559-8af4e6624178?w=600&q=75",
    description: "Mountain luxury retreats",
    size: "medium",
  },
  {
    name: "The Hamptons",
    image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=600&q=75",
    description: "Coastal elegance redefined",
    size: "medium",
  },
  {
    name: "Napa Valley",
    image: "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=600&q=75",
    description: "Wine country villas",
    size: "small",
  },
  {
    name: "Malibu",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=75",
    description: "Pacific clifftop homes",
    size: "small",
  },
];

interface CitiesSectionProps {
  cities?: City[];
  cityListings?: Record<string, number>;
}

export default function CitiesSection({
  cities = defaultCities,
  cityListings = {},
}: CitiesSectionProps) {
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
      ref={ref}
      style={{ padding: "80px 0", backgroundColor: "#0A0A0A" }}
      aria-labelledby="cities-heading"
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
        {/* Header */}
        <div style={{ marginBottom: 48, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div>
            <div className="section-divider" />
            <p
              className="section-label"
              style={{ marginBottom: 12 }}
            >
              Our Markets
            </p>
            <h2
              id="cities-heading"
              className="font-display"
              style={{
                fontSize: "clamp(28px, 4vw, 44px)",
                fontWeight: 700,
                color: "#F5F0E8",
                lineHeight: 1.1,
                letterSpacing: "-0.02em",
              }}
            >
              Premier
              <br />
              <span style={{ color: "#D4A853" }}>Destinations</span>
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
            View All
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Bento Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "auto auto",
            gap: 12,
          }}
        >
          {/* Large card - spans 2 columns */}
          {cities[0] && (
            <CityCard
              city={cities[0]}
              listingCount={cityListings[cities[0].name] || 0}
              style={{
                gridColumn: "span 2",
                gridRow: "span 2",
                minHeight: 480,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(20px)",
                transition: "opacity 0.5s ease 0ms, transform 0.5s ease 0ms",
              }}
            />
          )}

          {/* Medium cards */}
          {cities.slice(1, 3).map((city, i) => (
            <CityCard
              key={city.name}
              city={city}
              listingCount={cityListings[city.name] || 0}
              style={{
                minHeight: 230,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease ${(i + 1) * 80}ms, transform 0.5s ease ${(i + 1) * 80}ms`,
              }}
            />
          ))}

          {/* Small row */}
          {cities.slice(3).map((city, i) => (
            <CityCard
              key={city.name}
              city={city}
              listingCount={cityListings[city.name] || 0}
              style={{
                minHeight: 180,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease ${(i + 3) * 80}ms, transform 0.5s ease ${(i + 3) * 80}ms`,
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function CityCard({
  city,
  listingCount,
  style,
}: {
  city: City;
  listingCount: number;
  style?: React.CSSProperties;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href={`/listings?city=${encodeURIComponent(city.name)}`}
      style={{ textDecoration: "none", display: "block", ...style }}
      aria-label={`Browse properties in ${city.name}`}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          height: "100%",
          minHeight: "inherit",
          borderRadius: 6,
          overflow: "hidden",
          cursor: "pointer",
          background: "#111111",
          border: "1px solid #2A2520",
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Background image */}
        <img
          src={city.image}
          alt={city.name}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transition: "transform 400ms ease",
            transform: hovered ? "scale(1.06)" : "scale(1)",
          }}
        />

        {/* Gradient */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: hovered
              ? "linear-gradient(to top, rgba(10,10,10,0.9) 0%, rgba(10,10,10,0.3) 60%, transparent 100%)"
              : "linear-gradient(to top, rgba(10,10,10,0.75) 0%, rgba(10,10,10,0.15) 70%, transparent 100%)",
            transition: "background 300ms ease",
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            padding: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              marginBottom: 4,
              transform: hovered ? "translateY(-4px)" : "translateY(0)",
              transition: "transform 200ms ease",
            }}
          >
            <MapPin size={12} style={{ color: "#D4A853" }} />
            <span
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 10,
                color: "#D4A853",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              {listingCount > 0 ? `${listingCount} Properties` : "Available"}
            </span>
          </div>
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(18px, 2.5vw, 24px)",
              fontWeight: 700,
              color: "#F5F0E8",
              marginBottom: hovered ? 8 : 0,
              transition: "margin 200ms ease",
            }}
          >
            {city.name}
          </div>
          <div
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontSize: 14,
              color: "#9A9080",
              maxHeight: hovered ? 30 : 0,
              overflow: "hidden",
              opacity: hovered ? 1 : 0,
              transition: "all 200ms ease",
            }}
          >
            {city.description}
          </div>
        </div>

        {/* Arrow indicator on hover */}
        <div
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 32,
            height: 32,
            background: "rgba(212,168,83,0.9)",
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: hovered ? 1 : 0,
            transform: hovered ? "scale(1)" : "scale(0.8)",
            transition: "all 200ms ease",
          }}
        >
          <ArrowRight size={14} style={{ color: "#0A0A0A" }} />
        </div>
      </div>
    </Link>
  );
}
