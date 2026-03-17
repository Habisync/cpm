"use client";

import React, { useRef, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";

export default function CTASection() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      style={{
        position: "relative",
        padding: "100px 0",
        overflow: "hidden",
      }}
      aria-labelledby="cta-heading"
    >
      {/* Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1440&q=75')`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        aria-hidden="true"
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(10,10,10,0.88)",
        }}
        aria-hidden="true"
      />

      {/* Gold border decoration */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: "linear-gradient(90deg, transparent, #D4A853, transparent)",
        }}
        aria-hidden="true"
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 2,
          background: "linear-gradient(90deg, transparent, #D4A853, transparent)",
        }}
        aria-hidden="true"
      />

      <div
        ref={ref}
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: 1440,
          margin: "0 auto",
          padding: "0 40px",
          textAlign: "center",
          opacity: visible ? 1 : 0,
          transform: visible ? "translateY(0)" : "translateY(24px)",
          transition: "all 0.6s ease",
        }}
      >
        <p
          className="section-label"
          style={{ marginBottom: 20, textAlign: "center" }}
        >
          Begin Your Journey
        </p>
        <h2
          id="cta-heading"
          className="font-display"
          style={{
            fontSize: "clamp(32px, 5vw, 60px)",
            fontWeight: 700,
            color: "#F5F0E8",
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            marginBottom: 20,
            maxWidth: 700,
            margin: "0 auto 20px",
          }}
        >
          Your Dream Property{" "}
          <span style={{ color: "#D4A853" }}>Awaits</span>
        </h2>
        <p
          className="font-body"
          style={{
            fontSize: "clamp(16px, 2vw, 20px)",
            color: "#9A9080",
            lineHeight: 1.7,
            maxWidth: 540,
            margin: "0 auto 40px",
          }}
        >
          Let us help you find the perfect luxury retreat. From sun-kissed
          coastlines to alpine sanctuaries — extraordinary stays crafted for
          the discerning traveler.
        </p>

        <div
          style={{
            display: "flex",
            gap: 16,
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/listings"
            className="btn-gold gold-glow"
            style={{ fontSize: 14 }}
          >
            Explore Properties
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/contact"
            className="btn-outline-gold"
            style={{ fontSize: 14 }}
          >
            <Phone size={15} />
            Speak to a Specialist
          </Link>
        </div>

        {/* Trust badge */}
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 24,
            marginTop: 56,
            padding: "16px 32px",
            background: "rgba(212,168,83,0.06)",
            border: "1px solid rgba(212,168,83,0.15)",
            borderRadius: 4,
          }}
        >
          {[
            { value: "No booking fees", icon: "✓" },
            { value: "Instant confirmation", icon: "✓" },
            { value: "24/7 Support", icon: "✓" },
          ].map(({ value, icon }) => (
            <div
              key={value}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: 12,
                color: "#9A9080",
              }}
            >
              <span style={{ color: "#D4A853", fontWeight: 700 }}>{icon}</span>
              {value}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
