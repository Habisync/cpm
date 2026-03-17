import React from "react";
import Link from "next/link";
import { Instagram, Facebook, Linkedin, Mail } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();

  const sections = [
    {
      title: "Properties",
      links: [
        { label: "All Listings", href: "/listings" },
        { label: "Luxury Villas", href: "/listings?type=villa" },
        { label: "Beach Houses", href: "/listings?type=beach" },
        { label: "Mountain Retreats", href: "/listings?type=mountain" },
        { label: "City Apartments", href: "/listings?type=apartment" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About Us", href: "/about" },
        { label: "Reviews", href: "/reviews" },
        { label: "Contact", href: "/contact" },
        { label: "Blog", href: "/blog" },
        { label: "Careers", href: "/careers" },
      ],
    },
    {
      title: "Services",
      links: [
        { label: "Vacation Rentals", href: "/services" },
        { label: "Property Management", href: "/services#management" },
        { label: "Guest Services", href: "/services#guest" },
        { label: "Revenue Optimization", href: "/services#revenue" },
        { label: "Owner Portal", href: "/owner" },
      ],
    },
  ];

  return (
    <footer
      style={{
        backgroundColor: "#080808",
        borderTop: "1px solid #2A2520",
        paddingTop: 64,
        paddingBottom: 32,
      }}
    >
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "0 40px" }}>
        {/* Top Row */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1fr 1fr",
            gap: 48,
            marginBottom: 64,
          }}
          className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        >
          {/* Brand */}
          <div>
            <Link href="/" style={{ textDecoration: "none", display: "inline-block", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    background: "#D4A853",
                    borderRadius: 2,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontWeight: 700,
                      fontSize: 20,
                      color: "#0A0A0A",
                    }}
                  >
                    C
                  </span>
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: "'Playfair Display', serif",
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#F5F0E8",
                    }}
                  >
                    Christiano
                  </div>
                  <div
                    style={{
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontSize: 10,
                      color: "#9A9080",
                      letterSpacing: "0.15em",
                      textTransform: "uppercase",
                    }}
                  >
                    Property Management
                  </div>
                </div>
              </div>
            </Link>
            <p
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontSize: 16,
                color: "#9A9080",
                lineHeight: 1.7,
                marginBottom: 24,
                maxWidth: 300,
              }}
            >
              Exceptional Properties. Exceptional Experiences. Family-owned and
              dedicated to luxury vacation rentals since 2009.
            </p>

            {/* Newsletter */}
            <div style={{ marginBottom: 28 }}>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#D4A853",
                  marginBottom: 10,
                }}
              >
                Newsletter
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  className="input-gold"
                  style={{ fontSize: 13, padding: "10px 14px" }}
                />
                <button className="btn-gold" style={{ padding: "10px 16px", whiteSpace: "nowrap", fontSize: 12 }}>
                  <Mail size={14} />
                </button>
              </div>
            </div>

            {/* Social */}
            <div style={{ display: "flex", gap: 12 }}>
              {[
                { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
                { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
                { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  style={{
                    width: 36,
                    height: 36,
                    border: "1px solid #2A2520",
                    borderRadius: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#9A9080",
                    textDecoration: "none",
                    transition: "all 200ms ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "#D4A853";
                    e.currentTarget.style.color = "#D4A853";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "#2A2520";
                    e.currentTarget.style.color = "#9A9080";
                  }}
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {sections.map((section) => (
            <div key={section.title}>
              <div
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 11,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#D4A853",
                  marginBottom: 20,
                }}
              >
                {section.title}
              </div>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10 }}>
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      style={{
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: 13,
                        color: "#9A9080",
                        textDecoration: "none",
                        transition: "color 200ms ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.color = "#F5F0E8")}
                      onMouseLeave={(e) => (e.currentTarget.style.color = "#9A9080")}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div style={{ borderTop: "1px solid #2A2520", paddingTop: 24, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <p style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 12, color: "#5A5248" }}>
            © {year} Christiano Property Management. All rights reserved.
          </p>
          <div style={{ display: "flex", gap: 24 }}>
            {[
              { label: "Privacy Policy", href: "/privacy" },
              { label: "Terms of Service", href: "/terms" },
              { label: "Cookie Policy", href: "/cookies" },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.href}
                style={{
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontSize: 12,
                  color: "#5A5248",
                  textDecoration: "none",
                  transition: "color 200ms ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "#9A9080")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "#5A5248")}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
