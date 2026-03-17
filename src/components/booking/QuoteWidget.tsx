"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Users, ChevronDown, ArrowRight, Loader2, Zap } from "lucide-react";
import { format, differenceInDays, addDays } from "date-fns";
import type { Listing, Quote } from "@/lib/beapi";

interface QuoteWidgetProps {
  listing: Listing;
}

function formatCurrency(amount?: number, currency = "USD") {
  if (!amount) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function QuoteWidget({ listing }: QuoteWidgetProps) {
  const router = useRouter();

  const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
  const weekLater = format(addDays(new Date(), 8), "yyyy-MM-dd");

  const [checkIn, setCheckIn] = useState(tomorrow);
  const [checkOut, setCheckOut] = useState(weekLater);
  const [guests, setGuests] = useState(2);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showGuests, setShowGuests] = useState(false);

  const nights =
    checkIn && checkOut
      ? differenceInDays(new Date(checkOut), new Date(checkIn))
      : 0;

  useEffect(() => {
    if (!checkIn || !checkOut || nights <= 0) return;
    const timer = setTimeout(() => fetchQuote(), 600);
    return () => clearTimeout(timer);
  }, [checkIn, checkOut, guests]);

  async function fetchQuote() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing._id,
          checkIn,
          checkOut,
          guestsCount: guests,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || data?.error || "Could not get pricing");
        setQuote(null);
      } else {
        setQuote(data?.quote || data);
        setError("");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleReserve() {
    if (quote?._id) {
      router.push(`/book/${quote._id}`);
    } else {
      fetchQuote().then(() => {
        if (quote?._id) router.push(`/book/${quote._id}`);
      });
    }
  }

  const basePrice = listing.prices?.basePrice || 0;
  const currency = listing.prices?.currency || "USD";
  const money = quote?.money;

  const displayNightlyRate = money?.fareAccommodation
    ? money.fareAccommodation / Math.max(nights, 1)
    : basePrice;
  const total = money?.total || (basePrice * nights + 0);

  return (
    <div
      style={{
        background: "#111111",
        border: "1px solid #2A2520",
        borderRadius: 6,
        overflow: "hidden",
      }}
    >
      {/* Header */}
      <div style={{ padding: "20px 20px 16px", borderBottom: "1px solid #2A2520" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span className="font-display" style={{ fontSize: 28, fontWeight: 700, color: "#D4A853" }}>
            {formatCurrency(displayNightlyRate, currency)}
          </span>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
            per night
          </span>
        </div>
        {listing.reviewsStats?.averageRating && (
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
            <span style={{ color: "#D4A853", fontSize: 13 }}>★</span>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
              {listing.reviewsStats.averageRating.toFixed(1)} · {listing.reviewsStats.ratingsCount} reviews
            </span>
          </div>
        )}
      </div>

      {/* Date & Guest Inputs */}
      <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, border: "1px solid #2A2520", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ padding: "10px 12px", borderRight: "1px solid #2A2520" }}>
            <label style={{ display: "block", fontFamily: "'Space Grotesk', sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "#D4A853", marginBottom: 4 }}>
              Check-in
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Calendar size={12} style={{ color: "#9A9080" }} />
              <input
                type="date"
                value={checkIn}
                min={tomorrow}
                onChange={(e) => setCheckIn(e.target.value)}
                style={{ background: "transparent", border: "none", outline: "none", color: "#F5F0E8", fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, colorScheme: "dark", width: "100%" }}
              />
            </div>
          </div>
          <div style={{ padding: "10px 12px" }}>
            <label style={{ display: "block", fontFamily: "'Space Grotesk', sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "#D4A853", marginBottom: 4 }}>
              Check-out
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Calendar size={12} style={{ color: "#9A9080" }} />
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                style={{ background: "transparent", border: "none", outline: "none", color: "#F5F0E8", fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, colorScheme: "dark", width: "100%" }}
              />
            </div>
          </div>
        </div>

        {/* Guests */}
        <div style={{ position: "relative" }}>
          <button
            onClick={() => setShowGuests(!showGuests)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid #2A2520",
              borderRadius: 4,
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 9, fontWeight: 600, letterSpacing: "0.15em", textTransform: "uppercase", color: "#D4A853", marginBottom: 4 }}>
                Guests
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Users size={12} style={{ color: "#9A9080" }} />
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#F5F0E8" }}>
                  {guests} Guest{guests !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <ChevronDown size={14} style={{ color: "#9A9080", transform: showGuests ? "rotate(180deg)" : "rotate(0)", transition: "transform 200ms ease" }} />
          </button>

          {showGuests && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, marginTop: 4, background: "#1A1A1A", border: "1px solid #2A2520", borderRadius: 4, padding: "14px 16px", zIndex: 20 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#F5F0E8" }}>Guests</span>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <button onClick={() => setGuests(Math.max(1, guests - 1))} style={{ width: 28, height: 28, border: "1px solid #2A2520", borderRadius: 2, background: "transparent", color: "#F5F0E8", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", transition: "border-color 200ms ease" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#D4A853")} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}>−</button>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 15, fontWeight: 600, color: "#D4A853", minWidth: 20, textAlign: "center" }}>{guests}</span>
                  <button onClick={() => setGuests(Math.min(listing.accommodates || 20, guests + 1))} style={{ width: 28, height: 28, border: "1px solid #2A2520", borderRadius: 2, background: "transparent", color: "#F5F0E8", cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", transition: "border-color 200ms ease" }} onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#D4A853")} onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#2A2520")}>+</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Price Breakdown */}
        {nights > 0 && (
          <div style={{ borderTop: "1px solid #2A2520", paddingTop: 16, display: "flex", flexDirection: "column", gap: 8 }}>
            {loading ? (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "8px 0", color: "#9A9080" }}>
                <Loader2 size={14} style={{ animation: "spinSlow 1s linear infinite" }} />
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12 }}>Getting best price...</span>
              </div>
            ) : error ? (
              <div style={{ padding: "10px 12px", background: "rgba(192,57,43,0.1)", border: "1px solid rgba(192,57,43,0.3)", borderRadius: 4, fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#C0392B" }}>
                {error}
              </div>
            ) : (
              <>
                <PriceLine label={`${formatCurrency(displayNightlyRate, currency)} × ${nights} night${nights !== 1 ? "s" : ""}`} value={formatCurrency(displayNightlyRate * nights, currency)} />
                {money?.fareCleaning !== undefined && (
                  <PriceLine label="Cleaning fee" value={formatCurrency(money.fareCleaning, currency)} />
                )}
                {money?.fareServiceFee !== undefined && (
                  <PriceLine label="Service fee" value={formatCurrency(money.fareServiceFee, currency)} />
                )}
                {money?.fareTaxes !== undefined && (
                  <PriceLine label="Taxes & fees" value={formatCurrency(money.fareTaxes, currency)} />
                )}
                {money?.discount && money.discount > 0 ? (
                  <PriceLine label="Discount" value={`-${formatCurrency(money.discount, currency)}`} highlight />
                ) : null}
                <div style={{ borderTop: "1px solid #2A2520", paddingTop: 10, marginTop: 4 }}>
                  <PriceLine label="Total" value={formatCurrency(total, currency)} bold />
                </div>
              </>
            )}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleReserve}
          disabled={loading || nights <= 0}
          className="btn-gold gold-glow"
          style={{
            width: "100%",
            justifyContent: "center",
            padding: "14px",
            fontSize: 14,
            opacity: loading || nights <= 0 ? 0.7 : 1,
            cursor: loading || nights <= 0 ? "not-allowed" : "pointer",
          }}
        >
          {listing.isInstantBook ? (
            <>
              <Zap size={15} />
              Reserve Instantly
            </>
          ) : (
            <>
              <ArrowRight size={15} />
              Request to Book
            </>
          )}
        </button>

        <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#5A5248", textAlign: "center" }}>
          You won&apos;t be charged yet
        </p>
      </div>
    </div>
  );
}

function PriceLine({ label, value, bold, highlight }: { label: string; value: string; bold?: boolean; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: bold ? "#F5F0E8" : "#9A9080", fontWeight: bold ? 600 : 400 }}>
        {label}
      </span>
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, fontWeight: bold ? 700 : 400, color: highlight ? "#27AE60" : bold ? "#D4A853" : "#F5F0E8", fontVariantNumeric: "tabular-nums" }}>
        {value}
      </span>
    </div>
  );
}
