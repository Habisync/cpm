import React from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CinematicHero from "@/components/hero/CinematicHero";
import StatsBar from "@/components/stats/StatsBar";
import CitiesSection from "@/components/cities/CitiesSection";
import FeaturedListings from "@/components/home/FeaturedListings";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import ServicesSection from "@/components/home/ServicesSection";
import CTASection from "@/components/home/CTASection";

async function getListingsData() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/listings?limit=6`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { listings: [], total: 0 };
    const data = await res.json();
    return {
      listings: data?.listings || data?.data || data?.results || [],
      total: data?.total || data?.count || 0,
    };
  } catch {
    return { listings: [], total: 0 };
  }
}

async function getReviewsData() {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const res = await fetch(`${baseUrl}/api/reviews?limit=3`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return { reviews: [], averageRating: 4.9, total: 0 };
    const data = await res.json();
    return {
      reviews: data?.reviews || data?.data || [],
      averageRating: data?.averageRating || 4.9,
      total: data?.total || 0,
    };
  } catch {
    return { reviews: [], averageRating: 4.9, total: 0 };
  }
}

export default async function HomePage() {
  const [listingsData, reviewsData] = await Promise.all([
    getListingsData(),
    getReviewsData(),
  ]);

  // Extract unique cities
  const cities = new Set(
    listingsData.listings
      .map((l: { address?: { city?: string }; city?: string }) =>
        l?.address?.city || l?.city
      )
      .filter(Boolean)
  );

  return (
    <main style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <Navbar />

      {/* Cinematic Hero */}
      <CinematicHero
        propertyCount={listingsData.total}
        cityCount={cities.size}
      />

      {/* Stats Bar */}
      <StatsBar />

      {/* Featured Listings */}
      <FeaturedListings listings={listingsData.listings} />

      {/* Cities */}
      <CitiesSection />

      {/* Services */}
      <ServicesSection />

      {/* Testimonials */}
      <TestimonialsSection reviews={reviewsData.reviews} averageRating={reviewsData.averageRating} />

      {/* CTA */}
      <CTASection />

      <Footer />
    </main>
  );
}

