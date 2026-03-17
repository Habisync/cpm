"use client";

import React, { useEffect, useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import SearchBar from "./SearchBar";

interface CinematicHeroProps {
  propertyCount?: number;
  cityCount?: number;
}

export default function CinematicHero({
  propertyCount = 0,
  cityCount = 0,
}: CinematicHeroProps) {
  const [visible, setVisible] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 200);
    return () => clearTimeout(timer);
  }, []);

  const headline = "Where Every Stay Becomes a Story";
  const words = headline.split(" ");

  return (
    <section
      ref={heroRef}
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        overflow: "hidden",
        backgroundColor: "#0A0A0A",
      }}
      aria-label="Hero section"
    >
      {/* Background image with parallax feel */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url('https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1920&q=80')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: "scale(1.05)",
          transition: "transform 0.1s linear",
        }}
        aria-hidden="true"
      />

      {/* Gradient overlays */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(135deg, rgba(10,10,10,0.92) 0%, rgba(10,10,10,0.65) 50%, rgba(10,10,10,0.4) 100%)",
        }}
        aria-hidden="true"
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 30%, rgba(10,10,10,0.6) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: 1440,
          margin: "0 auto",
          padding: "120px 40px 80px",
          width: "100%",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 48,
            alignItems: "center",
          }}
          className="lg:grid-cols-2"
        >
          {/* Left: Text */}
          <div>
            {/* Badge */}
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(212,168,83,0.12)",
                border: "1px solid rgba(212,168,83,0.3)",
                borderRadius: 2,
                padding: "6px 14px",
                marginBottom: 28,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
                transition: "all 0.5s ease",
              }}
            >
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: "#D4A853",
                  animation: "breathe 2s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#D4A853",
                }}
              >
                Luxury Vacation Rentals
              </span>
            </div>

            {/* Headline */}
            <h1
              style={{
                fontFamily: "'Playfair Display', serif",
                fontSize: "clamp(40px, 6vw, 80px)",
                fontWeight: 700,
                color: "#F5F0E8",
                lineHeight: 1.1,
                marginBottom: 24,
                letterSpacing: "-0.02em",
              }}
            >
              {words.map((word, i) => (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    marginRight: "0.25em",
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateY(0)" : "translateY(20px)",
                    transition: `opacity 0.5s ease ${i * 60}ms, transform 0.5s ease ${i * 60}ms`,
                    color:
                      word === "Story" || word === "Every"
                        ? "#D4A853"
                        : "#F5F0E8",
                  }}
                >
                  {word}
                </span>
              ))}
            </h1>

            {/* Sub-headline */}
            <p
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: "clamp(18px, 2.5vw, 22px)",
                color: "#9A9080",
                lineHeight: 1.6,
                marginBottom: 36,
                maxWidth: 480,
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(16px)",
                transition: "all 0.6s ease 400ms",
              }}
            >
              {propertyCount > 0 ? (
                <>
                  Discover{" "}
                  <span style={{ color: "#D4A853", fontWeight: 600 }}>
                    {propertyCount} curated properties
                  </span>{" "}
                  across{" "}
                  <span style={{ color: "#D4A853", fontWeight: 600 }}>
                    {cityCount} cities
                  </span>
                  . Premium vacation rentals with white-glove service.
                </>
              ) : (
                <>
                  Curated luxury vacation rentals with{" "}
                  <span style={{ color: "#D4A853", fontWeight: 600 }}>
                    white-glove service
                  </span>
                  . Your extraordinary stay awaits.
                </>
              )}
            </p>

            {/* Trust signals */}
            <div
              style={{
                display: "flex",
                gap: 24,
                opacity: visible ? 1 : 0,
                transition: "all 0.6s ease 600ms",
              }}
            >
              {[
                { value: "4.9★", label: "Average Rating" },
                { value: "2,400+", label: "Guest Reviews" },
                { value: "15+", label: "Years Experience" },
              ].map(({ value, label }) => (
                <div key={label} style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 16,
                      fontWeight: 600,
                      color: "#D4A853",
                    }}
                  >
                    {value}
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 10,
                      color: "#5A5248",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                    }}
                  >
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Search Widget */}
          <div
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translateY(0)" : "translateY(24px)",
              transition: "all 0.7s ease 300ms",
            }}
          >
            <SearchBar variant="hero" />
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
          opacity: visible ? 0.6 : 0,
          transition: "opacity 0.6s ease 1s",
        }}
        aria-hidden="true"
      >
        <span
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: 10,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "#9A9080",
          }}
        >
          Explore
        </span>
        <ChevronDown
          size={16}
          style={{ color: "#D4A853", animation: "breathe 2.5s ease-in-out infinite" }}
        />
      </div>
    </section>
  );
}
