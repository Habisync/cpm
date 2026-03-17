"use client";

import React from "react";
import {
  Wifi, Tv, Wind, Car, Waves, Utensils, Flame, Dumbbell,
  Bath, Coffee, Snowflake, Baby, Dog, Star, Bike, Music,
  Sunset, Shield, TreePine, Zap,
} from "lucide-react";

const AMENITY_ICONS: Record<string, React.ElementType> = {
  "WiFi": Wifi,
  "Wifi": Wifi,
  "TV": Tv,
  "Television": Tv,
  "Air Conditioning": Snowflake,
  "AC": Snowflake,
  "Heating": Flame,
  "Kitchen": Utensils,
  "Full Kitchen": Utensils,
  "Parking": Car,
  "Free Parking": Car,
  "Pool": Waves,
  "Swimming Pool": Waves,
  "Hot Tub": Bath,
  "Jacuzzi": Bath,
  "Gym": Dumbbell,
  "Fitness Center": Dumbbell,
  "Coffee Maker": Coffee,
  "Coffee": Coffee,
  "Washer": Star,
  "Dryer": Star,
  "Pet Friendly": Dog,
  "Pets Allowed": Dog,
  "Baby Crib": Baby,
  "Baby-friendly": Baby,
  "Bicycle": Bike,
  "Bikes": Bike,
  "BBQ Grill": Flame,
  "Grill": Flame,
  "Fire Pit": Flame,
  "Music System": Music,
  "Balcony": Sunset,
  "Terrace": Sunset,
  "Safe": Shield,
  "Security": Shield,
  "Garden": TreePine,
  "Yard": TreePine,
  "EV Charger": Zap,
};

interface AmenityBadgesProps {
  amenities: string[];
}

export default function AmenityBadges({ amenities }: AmenityBadgesProps) {
  if (!amenities || amenities.length === 0) {
    return (
      <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
        Amenity details not available for this property.
      </p>
    );
  }

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 12,
        }}
      >
        {amenities.map((amenity) => {
          const Icon = AMENITY_ICONS[amenity] || Star;
          return (
            <div
              key={amenity}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "12px 14px",
                background: "#111111",
                border: "1px solid #2A2520",
                borderRadius: 4,
                transition: "border-color 200ms ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(212,168,83,0.3)")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}
            >
              <Icon size={16} style={{ color: "#D4A853", flexShrink: 0 }} />
              <span
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 13,
                  color: "#F5F0E8",
                  lineHeight: 1.3,
                }}
              >
                {amenity}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
