"use client";

import React, { useRef, useEffect, useState } from "react";
import { Home, Wrench, HeartHandshake, TrendingUp } from "lucide-react";

const services = [
  {
    icon: Home,
    title: "Vacation Rental Management",
    description:
      "End-to-end management of your luxury vacation property. From listing optimization to guest screening and seamless check-ins — we handle everything with precision.",
    features: ["24/7 Guest Support", "Professional Photography", "Dynamic Pricing"],
  },
  {
    icon: Wrench,
    title: "Property Maintenance",
    description:
      "Your property is cared for as if it were our own. Our dedicated maintenance team ensures every detail meets our exacting standards year-round.",
    features: ["Preventive Care", "Emergency Response", "Seasonal Prep"],
  },
  {
    icon: HeartHandshake,
    title: "White-Glove Guest Services",
    description:
      "We curate extraordinary experiences for your guests — private chefs, airport transfers, spa bookings, and bespoke local recommendations.",
    features: ["Concierge Service", "Welcome Packages", "Local Partnerships"],
  },
  {
    icon: TrendingUp,
    title: "Revenue Optimization",
    description:
      "Maximize your property's income potential with data-driven pricing strategies, channel management, and occupancy optimization.",
    features: ["AI Pricing Engine", "Multi-Channel Distribution", "Performance Reports"],
  },
];

export default function ServicesSection() {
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

  return (
    <section
      style={{
        padding: "80px 0",
        background: "linear-gradient(180deg, #0D0D0D 0%, #111111 100%)",
        borderTop: "1px solid #2A2520",
        borderBottom: "1px solid #2A2520",
      }}
      aria-labelledby="services-heading"
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
        {/* Header */}
        <div
          ref={ref}
          style={{
            textAlign: "center",
            marginBottom: 56,
            opacity: visible ? 1 : 0,
            transform: visible ? "translateY(0)" : "translateY(16px)",
            transition: "all 0.5s ease",
          }}
        >
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
            <div className="section-divider" style={{ margin: "0 auto 0 auto" }} />
          </div>
          <p className="section-label" style={{ marginBottom: 12, textAlign: "center" }}>
            Our Expertise
          </p>
          <h2
            id="services-heading"
            className="font-display"
            style={{
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 700,
              color: "#F5F0E8",
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
            }}
          >
            Comprehensive{" "}
            <span style={{ color: "#D4A853" }}>Property Services</span>
          </h2>
          <p
            className="font-body"
            style={{
              fontSize: 18,
              color: "#9A9080",
              marginTop: 16,
              maxWidth: 520,
              margin: "16px auto 0",
              lineHeight: 1.6,
            }}
          >
            Fifteen years of excellence in luxury vacation rental management.
            We don&apos;t just manage properties — we craft experiences.
          </p>
        </div>

        {/* Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: 20,
          }}
        >
          {services.map((service, i) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                style={{
                  background: "#111111",
                  border: "1px solid #2A2520",
                  borderRadius: 6,
                  padding: 28,
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateY(0)" : "translateY(20px)",
                  transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms, border-color 200ms ease`,
                  cursor: "default",
                  display: "flex",
                  flexDirection: "column",
                  gap: 16,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(212,168,83,0.4)";
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(-4px)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.borderColor = "#2A2520";
                  (e.currentTarget as HTMLDivElement).style.transform = "translateY(0)";
                }}
              >
                {/* Icon */}
                <div
                  style={{
                    width: 48,
                    height: 48,
                    background: "rgba(212,168,83,0.1)",
                    border: "1px solid rgba(212,168,83,0.2)",
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={22} style={{ color: "#D4A853" }} />
                </div>

                {/* Title */}
                <div>
                  <h3
                    className="font-display"
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: "#F5F0E8",
                      marginBottom: 8,
                      lineHeight: 1.3,
                    }}
                  >
                    {service.title}
                  </h3>
                  <p
                    className="font-body"
                    style={{
                      fontSize: 15,
                      color: "#9A9080",
                      lineHeight: 1.6,
                    }}
                  >
                    {service.description}
                  </p>
                </div>

                {/* Features */}
                <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
                  {service.features.map((feat) => (
                    <li
                      key={feat}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: 12,
                        color: "#9A9080",
                      }}
                    >
                      <div
                        style={{
                          width: 4,
                          height: 4,
                          borderRadius: "50%",
                          background: "#D4A853",
                          flexShrink: 0,
                        }}
                      />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
