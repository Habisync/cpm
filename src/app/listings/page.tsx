"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ListingGrid from "@/components/listings/ListingGrid";
import SearchBar from "@/components/hero/SearchBar";
import {
  SlidersHorizontal,
  ChevronDown,
  X,
  Grid3X3,
  List,
} from "lucide-react";
import type { Listing } from "@/lib/beapi";

export default function ListingsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [listings, setListings] = useState<Listing[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState<"grid" | "list">("grid");

  // Filters
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    bedrooms: "",
    bathrooms: "",
    instantBook: false,
    amenities: [] as string[],
  });

  const city = searchParams.get("city") || "";
  const checkIn = searchParams.get("checkIn") || "";
  const checkOut = searchParams.get("checkOut") || "";
  const guests = searchParams.get("guests") || "";

  const fetchListings = useCallback(
    async (pageNum = 1, replace = true) => {
      if (replace) setLoading(true);
      else setLoadingMore(true);

      try {
        const params = new URLSearchParams();
        if (city) params.set("city", city);
        if (checkIn) params.set("checkIn", checkIn);
        if (checkOut) params.set("checkOut", checkOut);
        if (guests) params.set("guests", guests);
        if (filters.minPrice) params.set("minPrice", filters.minPrice);
        if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
        if (filters.bedrooms) params.set("bedrooms", filters.bedrooms);
        if (filters.bathrooms) params.set("bathrooms", filters.bathrooms);
        if (filters.instantBook) params.set("instantBook", "true");
        params.set("page", String(pageNum));
        params.set("limit", "12");

        const res = await fetch(`/api/listings?${params.toString()}`);
        const data = await res.json();

        const newListings =
          data?.listings || data?.data || data?.results || [];
        const newTotal = data?.total || data?.count || 0;

        if (replace) {
          setListings(newListings);
        } else {
          setListings((prev) => [...prev, ...newListings]);
        }
        setTotal(newTotal);
      } catch (err) {
        console.error("Failed to fetch listings:", err);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [city, checkIn, checkOut, guests, filters]
  );

  useEffect(() => {
    setPage(1);
    fetchListings(1, true);
  }, [city, checkIn, checkOut, guests, filters]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchListings(nextPage, false);
  };

  const clearFilter = (key: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: key === "amenities" ? [] : key === "instantBook" ? false : "",
    }));
  };

  const activeFilters = [
    filters.minPrice && `Min $${filters.minPrice}`,
    filters.maxPrice && `Max $${filters.maxPrice}`,
    filters.bedrooms && `${filters.bedrooms}+ beds`,
    filters.bathrooms && `${filters.bathrooms}+ baths`,
    filters.instantBook && "Instant Book",
  ].filter(Boolean);

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      {/* Page Header */}
      <div
        style={{
          paddingTop: 80,
          borderBottom: "1px solid #2A2520",
          backgroundColor: "#0D0D0D",
        }}
      >
        <div style={{ maxWidth: 1440, margin: "0 auto", padding: "32px 40px 24px" }}>
          <div style={{ marginBottom: 24 }}>
            <p
              className="section-label"
              style={{ marginBottom: 8 }}
            >
              {total > 0 ? `${total} Properties Available` : "Search Results"}
            </p>
            <h1
              className="font-display"
              style={{
                fontSize: "clamp(24px, 3vw, 36px)",
                fontWeight: 700,
                color: "#F5F0E8",
                lineHeight: 1.2,
              }}
            >
              {city ? (
                <>
                  Properties in{" "}
                  <span style={{ color: "#D4A853" }}>{city}</span>
                </>
              ) : (
                "All Properties"
              )}
            </h1>
          </div>

          {/* Search Bar */}
          <SearchBar
            variant="compact"
            initialValues={{ city, checkIn, checkOut, guests: guests ? parseInt(guests) : 2 }}
          />
        </div>
      </div>

      <div
        style={{
          maxWidth: 1440,
          margin: "0 auto",
          padding: "32px 40px",
          display: "grid",
          gridTemplateColumns: showFilters ? "280px 1fr" : "1fr",
          gap: 32,
          transition: "grid-template-columns 200ms ease",
        }}
      >
        {/* Sidebar Filters */}
        {showFilters && (
          <aside
            style={{
              background: "#111111",
              border: "1px solid #2A2520",
              borderRadius: 6,
              padding: 24,
              alignSelf: "start",
              position: "sticky",
              top: 90,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: 17, fontWeight: 700, color: "#F5F0E8" }}>
                Filters
              </span>
              <button
                onClick={() => setFilters({ minPrice: "", maxPrice: "", bedrooms: "", bathrooms: "", instantBook: false, amenities: [] })}
                style={{ background: "none", border: "none", color: "#9A9080", cursor: "pointer", fontSize: 12, fontFamily: "'Space Grotesk', sans-serif" }}
              >
                Clear All
              </button>
            </div>

            {/* Price Range */}
            <FilterSection title="Price Per Night">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 10, color: "#9A9080", marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>Min</label>
                  <input
                    type="number"
                    placeholder="$0"
                    value={filters.minPrice}
                    onChange={(e) => setFilters((p) => ({ ...p, minPrice: e.target.value }))}
                    className="input-gold"
                    style={{ fontSize: 13, padding: "8px 12px" }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 10, color: "#9A9080", marginBottom: 6, fontFamily: "'Space Grotesk', sans-serif", letterSpacing: "0.1em", textTransform: "uppercase" }}>Max</label>
                  <input
                    type="number"
                    placeholder="$5000"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters((p) => ({ ...p, maxPrice: e.target.value }))}
                    className="input-gold"
                    style={{ fontSize: 13, padding: "8px 12px" }}
                  />
                </div>
              </div>
            </FilterSection>

            {/* Bedrooms */}
            <FilterSection title="Bedrooms">
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {["Any", "1", "2", "3", "4", "5+"].map((val) => (
                  <button
                    key={val}
                    onClick={() => setFilters((p) => ({ ...p, bedrooms: val === "Any" ? "" : val === "5+" ? "5" : val }))}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 2,
                      border: "1px solid",
                      borderColor: (val === "Any" ? !filters.bedrooms : filters.bedrooms === (val === "5+" ? "5" : val)) ? "#D4A853" : "#2A2520",
                      background: (val === "Any" ? !filters.bedrooms : filters.bedrooms === (val === "5+" ? "5" : val)) ? "rgba(212,168,83,0.1)" : "transparent",
                      color: (val === "Any" ? !filters.bedrooms : filters.bedrooms === (val === "5+" ? "5" : val)) ? "#D4A853" : "#9A9080",
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 12,
                      cursor: "pointer",
                      transition: "all 200ms ease",
                    }}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </FilterSection>

            {/* Instant Book */}
            <FilterSection title="Booking Type">
              <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={filters.instantBook}
                  onChange={(e) => setFilters((p) => ({ ...p, instantBook: e.target.checked }))}
                />
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 13, color: "#F5F0E8" }}>
                  Instant Book only
                </span>
              </label>
            </FilterSection>

            {/* Amenities */}
            <FilterSection title="Amenities">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {["WiFi", "Pool", "Kitchen", "Parking", "Air Conditioning", "Gym", "Hot Tub", "Pet Friendly"].map((amenity) => (
                  <label key={amenity} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={filters.amenities.includes(amenity)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilters((p) => ({ ...p, amenities: [...p.amenities, amenity] }));
                        } else {
                          setFilters((p) => ({ ...p, amenities: p.amenities.filter((a) => a !== amenity) }));
                        }
                      }}
                    />
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                      {amenity}
                    </span>
                  </label>
                ))}
              </div>
            </FilterSection>
          </aside>
        )}

        {/* Main Content */}
        <div>
          {/* Toolbar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 24,
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            {/* Left */}
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button
                onClick={() => setShowFilters(!showFilters)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 16px",
                  border: `1px solid ${showFilters ? "#D4A853" : "#2A2520"}`,
                  borderRadius: 4,
                  background: showFilters ? "rgba(212,168,83,0.08)" : "transparent",
                  color: showFilters ? "#D4A853" : "#9A9080",
                  cursor: "pointer",
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 13,
                  fontWeight: 500,
                  transition: "all 200ms ease",
                }}
              >
                <SlidersHorizontal size={14} />
                Filters
                {activeFilters.length > 0 && (
                  <span
                    style={{
                      background: "#D4A853",
                      color: "#0A0A0A",
                      borderRadius: "50%",
                      width: 18,
                      height: 18,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 10,
                      fontWeight: 700,
                    }}
                  >
                    {activeFilters.length}
                  </span>
                )}
              </button>

              {/* Active filters as chips */}
              {activeFilters.map((filter) => (
                <span
                  key={filter}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 10px",
                    background: "rgba(212,168,83,0.1)",
                    border: "1px solid rgba(212,168,83,0.3)",
                    borderRadius: 2,
                    fontFamily: "'Space Grotesk', sans-serif",
                    fontSize: 11,
                    color: "#D4A853",
                  }}
                >
                  {filter}
                  <button
                    onClick={() => {
                      if (filter.includes("Min")) clearFilter("minPrice");
                      else if (filter.includes("Max")) clearFilter("maxPrice");
                      else if (filter.includes("beds")) clearFilter("bedrooms");
                      else if (filter.includes("baths")) clearFilter("bathrooms");
                      else if (filter === "Instant Book") clearFilter("instantBook");
                    }}
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: "#D4A853", lineHeight: 1 }}
                  >
                    <X size={10} />
                  </button>
                </span>
              ))}
            </div>

            {/* Right: View toggle & sort */}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#9A9080" }}>
                {loading ? "Loading..." : `${total} results`}
              </span>
              <div style={{ display: "flex", gap: 4, marginLeft: 8 }}>
                <button
                  onClick={() => setView("grid")}
                  style={{
                    padding: "6px 10px",
                    border: `1px solid ${view === "grid" ? "#D4A853" : "#2A2520"}`,
                    borderRadius: 4,
                    background: view === "grid" ? "rgba(212,168,83,0.08)" : "transparent",
                    color: view === "grid" ? "#D4A853" : "#5A5248",
                    cursor: "pointer",
                    transition: "all 200ms ease",
                  }}
                  aria-label="Grid view"
                >
                  <Grid3X3 size={14} />
                </button>
                <button
                  onClick={() => setView("list")}
                  style={{
                    padding: "6px 10px",
                    border: `1px solid ${view === "list" ? "#D4A853" : "#2A2520"}`,
                    borderRadius: 4,
                    background: view === "list" ? "rgba(212,168,83,0.08)" : "transparent",
                    color: view === "list" ? "#D4A853" : "#5A5248",
                    cursor: "pointer",
                    transition: "all 200ms ease",
                  }}
                  aria-label="List view"
                >
                  <List size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Listings Grid */}
          <ListingGrid
            listings={listings}
            loading={loading}
            columns={showFilters ? 2 : 3}
          />

          {/* Load More */}
          {!loading && listings.length < total && (
            <div style={{ textAlign: "center", marginTop: 40 }}>
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn-outline-gold"
                style={{
                  opacity: loadingMore ? 0.7 : 1,
                  cursor: loadingMore ? "not-allowed" : "pointer",
                }}
              >
                {loadingMore ? (
                  "Loading..."
                ) : (
                  <>
                    Load More Properties
                    <ChevronDown size={16} />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </main>
  );
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 24, paddingBottom: 24, borderBottom: "1px solid #2A2520" }}>
      <div
        style={{
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "#9A9080",
          marginBottom: 14,
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}
