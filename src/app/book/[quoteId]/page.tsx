"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CheckCircle2, ArrowLeft, ArrowRight, Loader2, Tag, CreditCard, User } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import type { Quote } from "@/lib/beapi";

type Step = "info" | "review" | "payment" | "confirm";

const STEPS: { key: Step; label: string; icon: React.ElementType }[] = [
  { key: "info", label: "Guest Info", icon: User },
  { key: "review", label: "Review & Coupon", icon: Tag },
  { key: "payment", label: "Payment", icon: CreditCard },
];

function formatCurrency(amount?: number, currency = "USD") {
  if (!amount) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const quoteId = params.quoteId as string;

  const [step, setStep] = useState<Step>("info");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [guestInfo, setGuestInfo] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  });

  // Coupon
  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  // Payment
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    async function loadQuote() {
      try {
        const res = await fetch(`/api/quotes/${quoteId}`);
        const data = await res.json();
        setQuote(data?.quote || data);
      } catch {
        setError("Failed to load booking details");
      } finally {
        setLoading(false);
      }
    }
    if (quoteId) loadQuote();
  }, [quoteId]);

  async function handleApplyCoupon() {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    setCouponSuccess("");
    try {
      const res = await fetch(`/api/quotes/${quoteId}/coupons`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ couponCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setQuote(data?.quote || data);
        setCouponSuccess(`Coupon applied! You saved ${formatCurrency(data?.money?.discount || data?.quote?.money?.discount)}`);
      } else {
        setCouponError(data?.message || "Invalid coupon code");
      }
    } catch {
      setCouponError("Failed to apply coupon");
    } finally {
      setCouponLoading(false);
    }
  }

  async function handlePaymentSubmit() {
    setSubmitting(true);
    setPaymentError("");
    try {
      // Get payment provider
      const providerRes = await fetch(`/api/listings/${quote?.listingId}/payment-provider`);
      const providerData = await providerRes.json();

      let chargeBody: Record<string, unknown> = {
        guestData: {
          firstName: guestInfo.firstName,
          lastName: guestInfo.lastName,
          email: guestInfo.email,
          phone: guestInfo.phone,
          notes: guestInfo.notes,
        },
      };

      if (providerData?.provider === "guestypay") {
        // Tokenize first
        const [expMonth, expYear] = expiry.split("/");
        const tokenRes = await fetch("/api/pay/tokenize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cardNumber: cardNumber.replace(/\s/g, ""),
            expiryMonth: expMonth?.trim(),
            expiryYear: `20${expYear?.trim()}`,
            cvv,
            cardHolder,
          }),
        });
        const tokenData = await tokenRes.json();
        if (!tokenRes.ok) {
          setPaymentError(tokenData?.message || "Card tokenization failed");
          return;
        }
        chargeBody.token = tokenData?.token;
      } else {
        chargeBody.stripePaymentMethodId = "pm_test_placeholder";
      }

      // Charge
      const chargeRes = await fetch(`/api/quotes/${quoteId}/instant-charge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(chargeBody),
      });
      const chargeData = await chargeRes.json();

      if (!chargeRes.ok) {
        setPaymentError(chargeData?.message || "Payment failed");
        return;
      }

      // Book
      const bookEndpoint = quote?.isInstantBook ? "instant" : "inquiry";
      const bookRes = await fetch(`/api/quotes/${quoteId}/${bookEndpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guestData: chargeBody.guestData }),
      });
      const bookData = await bookRes.json();

      if (bookRes.ok) {
        router.push(`/book/${quoteId}/confirm?reservationId=${bookData?.reservationId || bookData?._id || chargeData?.reservationId || ""}`);
      } else {
        setPaymentError(bookData?.message || "Booking submission failed");
      }
    } catch {
      setPaymentError("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  function validateGuestInfo() {
    return (
      guestInfo.firstName.trim() &&
      guestInfo.lastName.trim() &&
      guestInfo.email.trim() &&
      /^\S+@\S+\.\S+$/.test(guestInfo.email)
    );
  }

  if (loading) {
    return (
      <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
        <Navbar />
        <div style={{ paddingTop: 120, textAlign: "center" }}>
          <Loader2 size={32} style={{ color: "#D4A853", animation: "spinSlow 1s linear infinite", margin: "0 auto" }} />
          <p style={{ fontFamily: "'Space Grotesk', sans-serif", color: "#9A9080", marginTop: 16 }}>Loading your booking...</p>
        </div>
      </main>
    );
  }

  const nights = quote?.checkIn && quote?.checkOut
    ? differenceInDays(new Date(quote.checkOut), new Date(quote.checkIn))
    : 0;

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      <div style={{ paddingTop: 80, maxWidth: 1200, margin: "0 auto", padding: "100px 40px 80px" }}>
        {/* Back */}
        <button
          onClick={() => router.back()}
          style={{ display: "flex", alignItems: "center", gap: 8, background: "none", border: "none", color: "#9A9080", cursor: "pointer", marginBottom: 32, fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, transition: "color 200ms ease" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#F5F0E8")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "#9A9080")}
        >
          <ArrowLeft size={15} /> Back to listing
        </button>

        {/* Steps indicator */}
        <div style={{ display: "flex", alignItems: "center", marginBottom: 40 }}>
          {STEPS.map((s, i) => {
            const isCompleted = i < stepIndex;
            const isActive = s.key === step;
            const Icon = s.icon;
            return (
              <React.Fragment key={s.key}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: "50%",
                    background: isCompleted ? "#D4A853" : isActive ? "rgba(212,168,83,0.15)" : "#111111",
                    border: `2px solid ${isCompleted ? "#D4A853" : isActive ? "#D4A853" : "#2A2520"}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 200ms ease",
                  }}>
                    {isCompleted ? (
                      <CheckCircle2 size={16} style={{ color: "#0A0A0A" }} />
                    ) : (
                      <Icon size={15} style={{ color: isActive ? "#D4A853" : "#5A5248" }} />
                    )}
                  </div>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? "#F5F0E8" : isCompleted ? "#D4A853" : "#5A5248" }}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div style={{ flex: 1, height: 1, background: i < stepIndex ? "#D4A853" : "#2A2520", margin: "0 16px", transition: "background 200ms ease" }} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 40, alignItems: "start" }}>
          {/* Main form area */}
          <div>
            {/* Step 1: Guest Info */}
            {step === "info" && (
              <FormCard title="Guest Information" subtitle="Tell us about yourself">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <FormField label="First Name" required>
                    <input
                      type="text"
                      value={guestInfo.firstName}
                      onChange={(e) => setGuestInfo((p) => ({ ...p, firstName: e.target.value }))}
                      placeholder="John"
                      className="input-gold"
                    />
                  </FormField>
                  <FormField label="Last Name" required>
                    <input
                      type="text"
                      value={guestInfo.lastName}
                      onChange={(e) => setGuestInfo((p) => ({ ...p, lastName: e.target.value }))}
                      placeholder="Doe"
                      className="input-gold"
                    />
                  </FormField>
                </div>
                <FormField label="Email Address" required>
                  <input
                    type="email"
                    value={guestInfo.email}
                    onChange={(e) => setGuestInfo((p) => ({ ...p, email: e.target.value }))}
                    placeholder="john@example.com"
                    className="input-gold"
                  />
                </FormField>
                <FormField label="Phone Number">
                  <input
                    type="tel"
                    value={guestInfo.phone}
                    onChange={(e) => setGuestInfo((p) => ({ ...p, phone: e.target.value }))}
                    placeholder="+1 (555) 000-0000"
                    className="input-gold"
                  />
                </FormField>
                <FormField label="Special Requests">
                  <textarea
                    value={guestInfo.notes}
                    onChange={(e) => setGuestInfo((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Any special requests, preferences, or notes for the host..."
                    rows={3}
                    style={{ background: "#111111", border: "1px solid #2A2520", color: "#F5F0E8", fontFamily: "'Space Grotesk', sans-serif", fontSize: 14, borderRadius: 4, padding: "12px 16px", width: "100%", outline: "none", resize: "vertical", transition: "border-color 200ms ease" }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = "#D4A853"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(212,168,83,0.12)"; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = "#2A2520"; e.currentTarget.style.boxShadow = "none"; }}
                  />
                </FormField>

                <button
                  onClick={() => validateGuestInfo() && setStep("review")}
                  disabled={!validateGuestInfo()}
                  className="btn-gold"
                  style={{ display: "flex", alignItems: "center", gap: 8, opacity: validateGuestInfo() ? 1 : 0.5, cursor: validateGuestInfo() ? "pointer" : "not-allowed" }}
                >
                  Continue to Review
                  <ArrowRight size={16} />
                </button>
              </FormCard>
            )}

            {/* Step 2: Review & Coupon */}
            {step === "review" && (
              <FormCard title="Review Your Booking" subtitle="Apply a coupon if you have one">
                {/* Summary */}
                <div style={{ background: "#0D0D0D", border: "1px solid #2A2520", borderRadius: 4, padding: 16, marginBottom: 24 }}>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#9A9080", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 12 }}>Booking Summary</div>
                  <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>
                    {quote?.checkIn && format(new Date(quote.checkIn), "MMM d")} – {quote?.checkOut && format(new Date(quote.checkOut), "MMM d, yyyy")} · {nights} night{nights !== 1 ? "s" : ""} · {quote?.guestsCount} guest{(quote?.guestsCount || 1) > 1 ? "s" : ""}
                  </p>
                  <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#F5F0E8", marginTop: 6 }}>
                    {guestInfo.firstName} {guestInfo.lastName} · {guestInfo.email}
                  </p>
                </div>

                {/* Coupon */}
                <FormField label="Coupon Code">
                  <div style={{ display: "flex", gap: 10 }}>
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="ENTER CODE"
                      className="input-gold font-mono"
                      style={{ fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.1em" }}
                    />
                    <button
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponCode}
                      className="btn-outline-gold"
                      style={{ whiteSpace: "nowrap", opacity: couponLoading || !couponCode ? 0.6 : 1, cursor: couponLoading || !couponCode ? "not-allowed" : "pointer" }}
                    >
                      {couponLoading ? <Loader2 size={14} style={{ animation: "spinSlow 1s linear infinite" }} /> : "Apply"}
                    </button>
                  </div>
                  {couponError && (
                    <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#C0392B", marginTop: 6 }}>{couponError}</p>
                  )}
                  {couponSuccess && (
                    <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#27AE60", marginTop: 6, display: "flex", alignItems: "center", gap: 6 }}>
                      <CheckCircle2 size={12} /> {couponSuccess}
                    </p>
                  )}
                </FormField>

                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => setStep("info")} className="btn-outline-gold" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button onClick={() => setStep("payment")} className="btn-gold" style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, justifyContent: "center" }}>
                    Continue to Payment <ArrowRight size={16} />
                  </button>
                </div>
              </FormCard>
            )}

            {/* Step 3: Payment */}
            {step === "payment" && (
              <FormCard title="Payment Details" subtitle="Your payment is secured and encrypted">
                <FormField label="Card Number" required>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 16);
                      setCardNumber(val.replace(/(.{4})/g, "$1 ").trim());
                    }}
                    placeholder="0000 0000 0000 0000"
                    className="input-gold font-mono"
                    style={{ fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.1em" }}
                    maxLength={19}
                  />
                </FormField>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <FormField label="Expiry Date" required>
                    <input
                      type="text"
                      value={expiry}
                      onChange={(e) => {
                        let val = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (val.length >= 3) val = val.slice(0, 2) + "/" + val.slice(2);
                        setExpiry(val);
                      }}
                      placeholder="MM/YY"
                      className="input-gold font-mono"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      maxLength={5}
                    />
                  </FormField>
                  <FormField label="CVV" required>
                    <input
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      placeholder="000"
                      className="input-gold font-mono"
                      style={{ fontFamily: "'JetBrains Mono', monospace" }}
                      maxLength={4}
                    />
                  </FormField>
                </div>
                <FormField label="Cardholder Name" required>
                  <input
                    type="text"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="John Doe"
                    className="input-gold"
                  />
                </FormField>

                {paymentError && (
                  <div style={{ padding: "12px 16px", background: "rgba(192,57,43,0.1)", border: "1px solid rgba(192,57,43,0.3)", borderRadius: 4, fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#C0392B" }}>
                    {paymentError}
                  </div>
                )}

                <div style={{ display: "flex", gap: 12 }}>
                  <button onClick={() => setStep("review")} className="btn-outline-gold" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <ArrowLeft size={15} /> Back
                  </button>
                  <button
                    onClick={handlePaymentSubmit}
                    disabled={submitting || !cardNumber || !expiry || !cvv || !cardHolder}
                    className="btn-gold"
                    style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, justifyContent: "center", opacity: submitting || !cardNumber || !expiry || !cvv || !cardHolder ? 0.7 : 1, cursor: submitting ? "not-allowed" : "pointer" }}
                  >
                    {submitting ? (
                      <><Loader2 size={15} style={{ animation: "spinSlow 1s linear infinite" }} /> Processing...</>
                    ) : (
                      <><CreditCard size={15} /> Confirm & Pay {formatCurrency(quote?.money?.total, quote?.money?.currency)}</>
                    )}
                  </button>
                </div>

                {/* Security badges */}
                <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 8, opacity: 0.6 }}>
                  {["256-bit SSL", "PCI Compliant", "Secure Checkout"].map((label) => (
                    <span key={label} style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#5A5248", display: "flex", alignItems: "center", gap: 4 }}>
                      ✓ {label}
                    </span>
                  ))}
                </div>
              </FormCard>
            )}
          </div>

          {/* Right: Order Summary */}
          <div style={{ position: "sticky", top: 96 }}>
            <div style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, padding: 20 }}>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, color: "#D4A853", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>
                Order Summary
              </div>

              {quote?.listing && (
                <div style={{ display: "flex", gap: 12, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid #2A2520" }}>
                  <div style={{ width: 64, height: 64, borderRadius: 4, overflow: "hidden", flexShrink: 0 }}>
                    <img
                      src={quote.listing.pictures?.[0]?.thumbnail || `https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=200&q=60`}
                      alt="Property"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                  <div>
                    <div className="font-display" style={{ fontSize: 14, fontWeight: 700, color: "#F5F0E8", marginBottom: 4 }}>
                      {quote.listing.title || "Luxury Property"}
                    </div>
                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                      {quote.listing.address?.city || quote.listing.city}
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {quote?.checkIn && (
                  <SummaryRow label="Dates" value={`${format(new Date(quote.checkIn), "MMM d")} – ${format(new Date(quote.checkOut), "MMM d, yyyy")}`} />
                )}
                <SummaryRow label="Guests" value={`${quote?.guestsCount || guests} guests`} />
                {quote?.money?.fareAccommodation && (
                  <SummaryRow label={`${nights} night${nights !== 1 ? "s" : ""}`} value={formatCurrency(quote.money.fareAccommodation, quote.money.currency)} />
                )}
                {quote?.money?.fareCleaning !== undefined && quote.money.fareCleaning > 0 && (
                  <SummaryRow label="Cleaning fee" value={formatCurrency(quote.money.fareCleaning, quote.money.currency)} />
                )}
                {quote?.money?.fareServiceFee !== undefined && quote.money.fareServiceFee > 0 && (
                  <SummaryRow label="Service fee" value={formatCurrency(quote.money.fareServiceFee, quote.money.currency)} />
                )}
                {quote?.money?.fareTaxes !== undefined && quote.money.fareTaxes > 0 && (
                  <SummaryRow label="Taxes" value={formatCurrency(quote.money.fareTaxes, quote.money.currency)} />
                )}
                {quote?.money?.discount && quote.money.discount > 0 ? (
                  <SummaryRow label="Discount" value={`-${formatCurrency(quote.money.discount, quote.money.currency)}`} highlight />
                ) : null}
                <div style={{ borderTop: "1px solid #2A2520", paddingTop: 12, marginTop: 4 }}>
                  <SummaryRow label="Total" value={formatCurrency(quote?.money?.total, quote?.money?.currency)} bold />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </main>
  );
}

function FormCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{ background: "#111111", border: "1px solid #2A2520", borderRadius: 6, padding: 32 }}>
      <div style={{ marginBottom: 28 }}>
        <h2 className="font-display" style={{ fontSize: 22, fontWeight: 700, color: "#F5F0E8", marginBottom: 6 }}>{title}</h2>
        <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#9A9080" }}>{subtitle}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {children}
      </div>
    </div>
  );
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label style={{ display: "block", fontFamily: "'Space Grotesk', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#9A9080", marginBottom: 8 }}>
        {label} {required && <span style={{ color: "#D4A853" }}>*</span>}
      </label>
      {children}
    </div>
  );
}

function SummaryRow({ label, value, bold, highlight }: { label: string; value: string; bold?: boolean; highlight?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: bold ? "#F5F0E8" : "#9A9080", fontWeight: bold ? 600 : 400 }}>{label}</span>
      <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, fontWeight: bold ? 700 : 400, color: highlight ? "#27AE60" : bold ? "#D4A853" : "#F5F0E8", fontVariantNumeric: "tabular-nums" }}>{value}</span>
    </div>
  );
}

// Explicitly set the guests default
let guests = 2;
