"use client";

import React, { useEffect, useRef, useState } from "react";

interface StatItem {
  value: number;
  suffix?: string;
  prefix?: string;
  label: string;
  description?: string;
}

interface StatsBarProps {
  stats?: StatItem[];
}

function AnimatedCounter({
  target,
  prefix = "",
  suffix = "",
  active,
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  active: boolean;
}) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!active) return;
    const duration = 1800;
    const steps = 60;
    const increment = target / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      setCurrent(Math.min(Math.round(increment * step), target));
      if (step >= steps) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [active, target]);

  return (
    <span style={{ fontVariantNumeric: "tabular-nums" }}>
      {prefix}{current.toLocaleString()}{suffix}
    </span>
  );
}

const defaultStats: StatItem[] = [
  { value: 150, suffix: "+", label: "Properties", description: "Curated luxury rentals" },
  { value: 25, label: "Destinations", description: "Across the country" },
  { value: 2400, suffix: "+", label: "Happy Guests", description: "5-star experiences" },
  { value: 15, suffix: "+", label: "Years Experience", description: "Family-owned excellence" },
  { value: 98, suffix: "%", label: "Satisfaction Rate", description: "Consistently outstanding" },
];

export default function StatsBar({ stats = defaultStats }: StatsBarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      style={{
        backgroundColor: "#111111",
        borderTop: "1px solid #2A2520",
        borderBottom: "1px solid #2A2520",
        padding: "48px 0",
      }}
      aria-label="Company statistics"
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${stats.length}, 1fr)`,
            gap: 0,
          }}
          className="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
        >
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              style={{
                textAlign: "center",
                padding: "24px 20px",
                borderRight: i < stats.length - 1 ? "1px solid #2A2520" : "none",
                opacity: active ? 1 : 0,
                transform: active ? "translateY(0)" : "translateY(16px)",
                transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`,
              }}
            >
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "clamp(28px, 4vw, 40px)",
                  fontWeight: 700,
                  color: "#D4A853",
                  lineHeight: 1,
                  marginBottom: 8,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                <AnimatedCounter
                  target={stat.value}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  active={active}
                />
              </div>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#F5F0E8",
                  marginBottom: 4,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                {stat.label}
              </div>
              {stat.description && (
                <div
                  style={{
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 11,
                    color: "#5A5248",
                  }}
                >
                  {stat.description}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
