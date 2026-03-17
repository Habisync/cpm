"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, MapPin, Calendar, Users, ChevronDown, X } from "lucide-react";
import { format, addDays } from "date-fns";

interface SearchBarProps {
  variant?: "hero" | "compact";
  initialValues?: {
    city?: string;
    checkIn?: string;
    checkOut?: string;
    guests?: number;
  };
}

export default function SearchBar({ variant = "hero", initialValues }: SearchBarProps) {
  const router = useRouter();
  const [city, setCity] = useState(initialValues?.city || "");
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);
  const [checkIn, setCheckIn] = useState(initialValues?.checkIn || "");
  const [checkOut, setCheckOut] = useState(initialValues?.checkOut || "");
  const [guests, setGuests] = useState(initialValues?.guests || 2);
  const [showGuests, setShowGuests] = useState(false);
  const [loading, setLoading] = useState(false);

  const cityRef = useRef<HTMLDivElement>(null);
  const guestsRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>();

  // Debounced city autocomplete
  const fetchCities = useCallback(async (query: string) => {
    if (query.length < 2) {
      setCitySuggestions([]);
      return;
    }
    try {
      const res = await fetch(`/api/listings/cities?query=${encodeURIComponent(query)}`);
      const data = await res.json();
      const cities = data?.cities || data?.data || [];
      setCitySuggestions(Array.isArray(cities) ? cities.slice(0, 8) : []);
    } catch {
      setCitySuggestions([]);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchCities(city), 300);
    return () => clearTimeout(debounceRef.current);
  }, [city, fetchCities]);

  // Click outside handlers
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
        setShowCitySuggestions(false);
      }
      if (guestsRef.current && !guestsRef.current.contains(e.target as Node)) {
        setShowGuests(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests > 1) params.set("guests", String(guests));
    router.push(`/listings?${params.toString()}`);
  };

  const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const dayAfter = format(addDays(new Date(), 8), "yyyy-MM-dd");

  const inputStyle: React.CSSProperties = {
    background: "transparent",
    border: "none",
    outline: "none",
    color: "#F5F0E8",
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 14,
    width: "100%",
    padding: "4px 0",
  };

  const labelStyle: React.CSSProperties = {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: "0.15em",
    textTransform: "uppercase" as const,
    color: "#D4A853",
    marginBottom: 4,
    display: "block",
  };

  if (variant === "compact") {
    return (
      <div
        style={{
          display: "flex",
          gap: 8,
          background: "#111111",
          border: "1px solid #2A2520",
          borderRadius: 4,
          padding: "8px 12px",
          alignItems: "center",
        }}
      >
        <Search size={16} style={{ color: "#5A5248", flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search destinations..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          style={{ ...inputStyle, fontSize: 13 }}
        />
        <button
          onClick={handleSearch}
          className="btn-gold"
          style={{ padding: "8px 16px", fontSize: 12, flexShrink: 0 }}
        >
          Search
        </button>
      </div>
    );
  }

  return (
    <div
      className="glass"
      style={{
        borderRadius: 6,
        padding: 24,
        width: "100%",
        maxWidth: 560,
      }}
    >
      <div
        style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: 18,
          fontWeight: 700,
          color: "#F5F0E8",
          marginBottom: 4,
        }}
      >
        Find Your Perfect Retreat
      </div>
      <p
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 12,
          color: "#9A9080",
          marginBottom: 20,
        }}
      >
        Search across our curated portfolio of luxury properties
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* City */}
        <div ref={cityRef} style={{ position: "relative" }}>
          <label style={labelStyle}>Destination</label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid #2A2520",
              borderRadius: 4,
              padding: "12px 14px",
              transition: "border-color 200ms ease",
            }}
            onFocus={() => setShowCitySuggestions(true)}
          >
            <MapPin size={16} style={{ color: "#D4A853", flexShrink: 0 }} />
            <input
              type="text"
              placeholder="City, beach, mountain..."
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setShowCitySuggestions(true);
              }}
              onFocus={() => setShowCitySuggestions(true)}
              style={inputStyle}
              aria-label="Destination"
            />
            {city && (
              <button
                onClick={() => { setCity(""); setCitySuggestions([]); }}
                style={{ background: "none", border: "none", color: "#5A5248", cursor: "pointer", padding: 0 }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Suggestions Dropdown */}
          {showCitySuggestions && citySuggestions.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: 4,
                background: "#1A1A1A",
                border: "1px solid #2A2520",
                borderRadius: 4,
                overflow: "hidden",
                zIndex: 50,
                animation: "slideInTop 0.2s ease forwards",
              }}
            >
              {citySuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setCity(suggestion);
                    setShowCitySuggestions(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    width: "100%",
                    padding: "10px 14px",
                    background: "transparent",
                    border: "none",
                    cursor: "pointer",
                    color: "#F5F0E8",
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 13,
                    textAlign: "left",
                    transition: "background 200ms ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(212,168,83,0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <MapPin size={12} style={{ color: "#D4A853", flexShrink: 0 }} />
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dates */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div>
            <label style={labelStyle}>Check-in</label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid #2A2520",
                borderRadius: 4,
                padding: "12px 14px",
              }}
            >
              <Calendar size={15} style={{ color: "#D4A853", flexShrink: 0 }} />
              <input
                type="date"
                value={checkIn}
                min={tomorrow}
                onChange={(e) => setCheckIn(e.target.value)}
                style={{
                  ...inputStyle,
                  colorScheme: "dark",
                  fontSize: 13,
                }}
                aria-label="Check-in date"
              />
            </div>
          </div>
          <div>
            <label style={labelStyle}>Check-out</label>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid #2A2520",
                borderRadius: 4,
                padding: "12px 14px",
              }}
            >
              <Calendar size={15} style={{ color: "#D4A853", flexShrink: 0 }} />
              <input
                type="date"
                value={checkOut}
                min={checkIn || dayAfter}
                onChange={(e) => setCheckOut(e.target.value)}
                style={{
                  ...inputStyle,
                  colorScheme: "dark",
                  fontSize: 13,
                }}
                aria-label="Check-out date"
              />
            </div>
          </div>
        </div>

        {/* Guests */}
        <div ref={guestsRef} style={{ position: "relative" }}>
          <label style={labelStyle}>Guests</label>
          <button
            onClick={() => setShowGuests(!showGuests)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              width: "100%",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid #2A2520",
              borderRadius: 4,
              padding: "12px 14px",
              cursor: "pointer",
              color: "#F5F0E8",
            }}
          >
            <Users size={15} style={{ color: "#D4A853", flexShrink: 0 }} />
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, flex: 1, textAlign: "left" }}>
              {guests} Guest{guests !== 1 ? "s" : ""}
            </span>
            <ChevronDown
              size={14}
              style={{
                color: "#9A9080",
                transform: showGuests ? "rotate(180deg)" : "rotate(0)",
                transition: "transform 200ms ease",
              }}
            />
          </button>

          {showGuests && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: 4,
                background: "#1A1A1A",
                border: "1px solid #2A2520",
                borderRadius: 4,
                padding: 16,
                zIndex: 50,
                animation: "slideInTop 0.2s ease forwards",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#F5F0E8" }}>
                    Guests
                  </div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#9A9080" }}>
                    Adults & children
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button
                    onClick={() => setGuests(Math.max(1, guests - 1))}
                    style={{
                      width: 28,
                      height: 28,
                      border: "1px solid #2A2520",
                      borderRadius: 2,
                      background: "transparent",
                      color: "#F5F0E8",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 18,
                      transition: "all 200ms ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#D4A853")}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}
                  >
                    −
                  </button>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 16, fontWeight: 600, color: "#D4A853", minWidth: 24, textAlign: "center" }}>
                    {guests}
                  </span>
                  <button
                    onClick={() => setGuests(Math.min(20, guests + 1))}
                    style={{
                      width: 28,
                      height: 28,
                      border: "1px solid #2A2520",
                      borderRadius: 2,
                      background: "transparent",
                      color: "#F5F0E8",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 18,
                      transition: "all 200ms ease",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#D4A853")}
                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Search CTA */}
        <button
          onClick={handleSearch}
          className="btn-gold gold-glow"
          style={{ width: "100%", justifyContent: "center", padding: "14px 24px" }}
          aria-label="Search properties"
        >
          <Search size={16} />
          Search Properties
        </button>
      </div>
    </div>
  );
}
