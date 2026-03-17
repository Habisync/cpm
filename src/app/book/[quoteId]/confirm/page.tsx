"use client";

import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  CheckCircle2, Calendar, Users, Home, Mail, ArrowRight,
  Plus, Loader2, Star,
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { Reservation, Upsell } from "@/lib/beapi";

function formatCurrency(amount?: number, currency = "USD") {
  if (!amount) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ConfirmationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const quoteId = params.quoteId as string;
  const reservationId = searchParams.get("reservationId") || "";

  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [upsells, setUpsells] = useState<Upsell[]>([]);
  const [selectedUpsells, setSelectedUpsells] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [upsellLoading, setUpsellLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        if (reservationId) {
          const res = await fetch(`/api/reservations/${reservationId}`);
          const data = await res.json();
          setReservation(data?.reservation || data);

          // Try to load upsells
          try {
            const items = data?.reservation?.money?.invoiceItems || data?.money?.invoiceItems || [];
            if (items.length > 0 && data?.listingId) {
              const upsellRes = await fetch(`/api/upsell/${items[0]._id}/${data.listingId}`);
              const upsellData = await upsellRes.json();
              setUpsells(upsellData?.upsells || upsellData?.data || []);
            }
          } catch {
            // Upsells optional
          }
        }
      } catch {
        console.error("Failed to load confirmation");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reservationId]);

  async function handleUpsellSelect(upsell: Upsell) {
    const newSelected = new Set(selectedUpsells);
    if (newSelected.has(upsell._id)) {
      newSelected.delete(upsell._id);
    } else {
      newSelected.add(upsell._id);
    }
    setSelectedUpsells(newSelected);

    setUpsellLoading(true);
    try {
      await fetch(`/api/upsell/${quoteId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ upsellIds: Array.from(newSelected) }),
      });
    } catch {
      // silent
    } finally {
      setUpsellLoading(false);
    }
  }

  if (loading) {
    return (
      <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ paddingTop: 120, textAlign: "center" }}>
          <Loader2 size={32} style={{ color: "#D4A853", animation: "spinSlow 1s linear infinite", margin: "0 auto" }} />
        </div>
      </main>
    );
  }

  const confirmCode = reservation?.confirmationCode || `CPM-${Date.now().toString(36).toUpperCase()}`;
  const nights = reservation?.checkIn && reservation?.checkOut
    ? differenceInDays(new Date(reservation.checkOut), new Date(reservation.checkIn))
    : 0;

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "120px 40px 80px" }}>
        {/* Success Header */}
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div
            style={{
              width: 72,
              height: 72,
              background: "rgba(39,174,96,0.12)",
              border: "2px solid rgba(39,174,96,0.4)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              animation: "scaleIn 0.4s ease forwards",
            }}
          >
            <CheckCircle2 size={32} style={{ color: "#27AE60" }} />
          </div>
          <h1 className="font-display" style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 700, color: "#F5F0E8", marginBottom: 12 }}>
            Booking Confirmed!
          </h1>
          <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, color: "#9A9080", lineHeight: 1.6, maxWidth: 480, margin: "0 auto" }}>
            Your stay has been successfully booked. A confirmation email has been sent to{" "}
            <span style={{ color: "#D4A853" }}>{reservation?.guest?.email || "your email"}</span>.
          </p>
        </div>

        {/* Confirmation Card */}
        <div style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, overflow: "hidden", marginBottom: 24 }}>
          {/* Gold banner */}
          <div style={{ background: "linear-gradient(135deg, rgba(212,168,83,0.15) 0%, rgba(212,168,83,0.05) 100%)", borderBottom: "1px solid rgba(212,168,83,0.2)", padding: "16px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#D4A853", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 4 }}>Confirmation Number</div>
              <div className="font-mono" style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 20, fontWeight: 500, color: "#F5F0E8", letterSpacing: "0.08em" }}>
                {confirmCode}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ display: "flex", gap: 2, justifyContent: "flex-end", marginBottom: 4 }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={13} style={{ color: "#D4A853", fill: "#D4A853" }} />)}
              </div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                Christiano Property Management
              </div>
            </div>
          </div>

          <div style={{ padding: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 24 }}>
              {/* Listing */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Home size={14} style={{ color: "#D4A853" }} />
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#9A9080", letterSpacing: "0.12em", textTransform: "uppercase" }}>Property</span>
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, color: "#F5F0E8" }}>
                  {reservation?.listing?.title || "Luxury Property"}
                </div>
                {reservation?.listing?.address?.city && (
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080", marginTop: 2 }}>
                    {reservation.listing.address.city}
                  </div>
                )}
              </div>

              {/* Dates */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Calendar size={14} style={{ color: "#D4A853" }} />
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#9A9080", letterSpacing: "0.12em", textTransform: "uppercase" }}>Dates</span>
                </div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: "#F5F0E8" }}>
                  {reservation?.checkIn && format(new Date(reservation.checkIn), "MMM d")} – {reservation?.checkOut && format(new Date(reservation.checkOut), "MMM d, yyyy")}
                </div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080", marginTop: 2 }}>
                  {nights} night{nights !== 1 ? "s" : ""}
                </div>
              </div>

              {/* Guests */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Users size={14} style={{ color: "#D4A853" }} />
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#9A9080", letterSpacing: "0.12em", textTransform: "uppercase" }}>Guests</span>
                </div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, color: "#F5F0E8" }}>
                  {reservation?.guestsCount || 1} Guest{(reservation?.guestsCount || 1) > 1 ? "s" : ""}
                </div>
              </div>

              {/* Total */}
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <Mail size={14} style={{ color: "#D4A853" }} />
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 10, color: "#9A9080", letterSpacing: "0.12em", textTransform: "uppercase" }}>Total Paid</span>
                </div>
                <div className="font-display" style={{ fontSize: 20, fontWeight: 700, color: "#D4A853" }}>
                  {formatCurrency(reservation?.money?.total, reservation?.money?.currency)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Upsells */}
        {upsells.length > 0 && (
          <div style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, padding: 28, marginBottom: 24 }}>
            <div style={{ marginBottom: 20 }}>
              <div className="section-label" style={{ marginBottom: 8 }}>Enhance Your Stay</div>
              <h3 className="font-display" style={{ fontSize: 20, fontWeight: 700, color: "#F5F0E8" }}>
                Optional Add-Ons
              </h3>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 }}>
              {upsells.map((upsell) => {
                const isSelected = selectedUpsells.has(upsell._id);
                return (
                  <button
                    key={upsell._id}
                    onClick={() => handleUpsellSelect(upsell)}
                    style={{
                      background: isSelected ? "rgba(212,168,83,0.08)" : "transparent",
                      border: `1px solid ${isSelected ? "#D4A853" : "#2A2520"}`,
                      borderRadius: 4,
                      padding: "16px",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 200ms ease",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, fontWeight: 600, color: "#F5F0E8" }}>
                        {upsell.title}
                      </span>
                      <Plus size={14} style={{ color: isSelected ? "#D4A853" : "#5A5248", transform: isSelected ? "rotate(45deg)" : "rotate(0)", transition: "transform 200ms ease" }} />
                    </div>
                    {upsell.description && (
                      <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#9A9080", marginBottom: 8, lineHeight: 1.4 }}>
                        {upsell.description}
                      </p>
                    )}
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, fontWeight: 700, color: "#D4A853" }}>
                      {formatCurrency(upsell.amount, upsell.currency)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* CTAs */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          {reservationId && (
            <button
              onClick={() => router.push(`/reservations/${reservationId}`)}
              className="btn-outline-gold"
            >
              View Reservation
              <ArrowRight size={16} />
            </button>
          )}
          <button
            onClick={() => router.push("/listings")}
            className="btn-gold"
          >
            Book Another Stay
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <Footer />
    </main>
  );
}
