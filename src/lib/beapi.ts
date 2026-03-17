// BEAPI Engine Core — Typed fetch client
// All 21 endpoints wired with x-engine-key header injection

const ENGINE_URL = process.env.BEAPI_ENGINE_URL || "https://beapibookingcore.vercel.app";
const ENGINE_KEY = process.env.ENGINE_API_KEY || "";

interface FetchOptions {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
  cache?: RequestCache;
  revalidate?: number;
}

async function engineFetch<T>(
  path: string,
  options: FetchOptions = {}
): Promise<T> {
  const { method = "GET", body, params, cache, revalidate } = options;

  let url = `${ENGINE_URL}${path}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        searchParams.set(key, String(val));
      }
    });
    const qs = searchParams.toString();
    if (qs) url += `?${qs}`;
  }

  const fetchOptions: RequestInit = {
    method,
    headers: {
      "Content-Type": "application/json",
      "x-engine-key": ENGINE_KEY,
    },
  };

  if (body) {
    fetchOptions.body = JSON.stringify(body);
  }

  if (cache) {
    fetchOptions.cache = cache;
  } else if (revalidate !== undefined) {
    fetchOptions.next = { revalidate };
  }

  const res = await fetch(url, fetchOptions);

  if (!res.ok) {
    const errorText = await res.text().catch(() => "Unknown error");
    throw new Error(`BEAPI ${method} ${path} → ${res.status}: ${errorText}`);
  }

  return res.json() as Promise<T>;
}

// ===== HEALTH =====
export const healthCheck = () =>
  engineFetch<{ status: string }>("/api/health");

// ===== LISTINGS =====
export interface ListingsParams {
  city?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  minPrice?: number;
  maxPrice?: number;
  bedrooms?: number;
  bathrooms?: number;
  amenities?: string;
  instantBook?: boolean;
  page?: number;
  limit?: number;
}

export const getListings = (params?: ListingsParams) =>
  engineFetch<{ listings: Listing[]; total: number; page: number; limit: number }>(
    "/api/listings",
    { params: params as Record<string, string | number | boolean | undefined>, revalidate: 60 }
  );

export const getListingCities = (query?: string) =>
  engineFetch<{ cities: string[] }>("/api/listings/cities", {
    params: query ? { query } : undefined,
    revalidate: 300,
  });

export const getListing = (id: string) =>
  engineFetch<Listing>(`/api/listings/${id}`, { revalidate: 60 });

export const getListingCalendar = (id: string) =>
  engineFetch<CalendarData>(`/api/listings/${id}/calendar`, { revalidate: 30 });

export const getListingPaymentProvider = (id: string) =>
  engineFetch<PaymentProviderData>(`/api/listings/${id}/payment-provider`);

// ===== QUOTES =====
export interface CreateQuoteBody {
  listingId: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
}

export const createQuote = (body: CreateQuoteBody) =>
  engineFetch<Quote>("/api/quotes", { method: "POST", body });

export const getQuote = (id: string) =>
  engineFetch<Quote>(`/api/quotes/${id}`);

export const applyCoupon = (quoteId: string, couponCode: string) =>
  engineFetch<Quote>(`/api/quotes/${quoteId}/coupons`, {
    method: "POST",
    body: { couponCode },
  });

export const instantBook = (quoteId: string, guestData: GuestData) =>
  engineFetch<Reservation>(`/api/quotes/${quoteId}/instant`, {
    method: "POST",
    body: guestData,
  });

export const inquiryBook = (quoteId: string, guestData: GuestData) =>
  engineFetch<Reservation>(`/api/quotes/${quoteId}/inquiry`, {
    method: "POST",
    body: guestData,
  });

export const instantCharge = (quoteId: string, chargeData: ChargeData) =>
  engineFetch<ChargeResult>(`/api/quotes/${quoteId}/instant-charge`, {
    method: "POST",
    body: chargeData,
  });

// ===== RESERVATIONS =====
export const getReservation = (id: string) =>
  engineFetch<Reservation>(`/api/reservations/${id}`);

export const verifyPayment = (reservationId: string, verifyData: unknown) =>
  engineFetch<{ status: string }>(`/api/reservations/${reservationId}/verify-payment`, {
    method: "POST",
    body: verifyData,
  });

export const getPayouts = () =>
  engineFetch<{ payouts: Payout[] }>("/api/reservations/payouts");

// ===== REVIEWS =====
export interface ReviewsParams {
  listingId?: string;
  page?: number;
  limit?: number;
  rating?: number;
}

export const getReviews = (params?: ReviewsParams) =>
  engineFetch<{ reviews: Review[]; total: number; averageRating: number }>(
    "/api/reviews",
    { params: params as Record<string, string | number | boolean | undefined>, revalidate: 300 }
  );

// ===== UPSELL =====
export const getUpsell = (invoiceItemId: string, listingId: string) =>
  engineFetch<{ upsells: Upsell[] }>(`/api/upsell/${invoiceItemId}/${listingId}`);

export const updateUpsell = (quoteId: string, upsellData: unknown) =>
  engineFetch<{ success: boolean }>(`/api/upsell/${quoteId}`, {
    method: "POST",
    body: upsellData,
  });

// ===== METASEARCH =====
export const getMetasearch = (pos: string) =>
  engineFetch<{ url: string }>(`/api/metasearch/${pos}`);

export const putMetasearch = (pos: string, url: string) =>
  engineFetch<{ success: boolean }>(`/api/metasearch/${pos}`, {
    method: "PUT",
    body: { url },
  });

// ===== PAYMENT TOKENIZE =====
export interface TokenizeBody {
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  cardHolder: string;
}

export const tokenizeCard = (body: TokenizeBody) =>
  engineFetch<{ token: string }>("/api/pay/tokenize", { method: "POST", body });

// ===== TYPES =====
export interface Listing {
  _id: string;
  title: string;
  nickname?: string;
  description?: string;
  city?: string;
  address?: {
    city?: string;
    state?: string;
    country?: string;
    full?: string;
  };
  bedrooms?: number;
  bathrooms?: number;
  accommodates?: number;
  prices?: {
    basePrice?: number;
    currency?: string;
  };
  pictures?: Array<{ thumbnail?: string; original?: string; caption?: string }>;
  picture?: { thumbnail?: string; original?: string };
  amenities?: string[];
  tags?: string[];
  isInstantBook?: boolean;
  reviewsStats?: {
    averageRating?: number;
    ratingsCount?: number;
  };
  type?: string;
  propertyType?: string;
}

export interface CalendarData {
  days: Array<{
    date: string;
    status: "available" | "unavailable" | "booked";
    price?: number;
    minNights?: number;
  }>;
}

export interface PaymentProviderData {
  provider: "stripe" | "guestypay";
  stripePublicKey?: string;
  guestyPayConfig?: Record<string, unknown>;
}

export interface Quote {
  _id: string;
  listingId: string;
  checkIn: string;
  checkOut: string;
  guestsCount: number;
  money?: {
    total?: number;
    subTotal?: number;
    hostPayout?: number;
    currency?: string;
    fareAccommodation?: number;
    fareCleaning?: number;
    fareServiceFee?: number;
    fareTaxes?: number;
    discount?: number;
    invoiceItems?: Array<{
      _id: string;
      title: string;
      amount: number;
      type: string;
    }>;
  };
  coupon?: {
    code: string;
    discount: number;
  };
  status?: string;
  isInstantBook?: boolean;
  listing?: Listing;
}

export interface GuestData {
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  notes?: string;
}

export interface ChargeData {
  token?: string;
  stripePaymentMethodId?: string;
  guestData?: GuestData;
}

export interface ChargeResult {
  success: boolean;
  reservationId?: string;
  requiresAction?: boolean;
  paymentIntentClientSecret?: string;
  status?: string;
}

export interface Reservation {
  _id: string;
  confirmationCode?: string;
  listingId?: string;
  listing?: Listing;
  checkIn: string;
  checkOut: string;
  guestsCount?: number;
  status?: string;
  money?: Quote["money"];
  guest?: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
  createdAt?: string;
}

export interface Payout {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  date: string;
}

export interface Review {
  _id: string;
  listingId?: string;
  listing?: { title?: string };
  reviewer?: {
    name?: string;
    picture?: string;
    firstName?: string;
    lastName?: string;
  };
  rating?: number;
  publicReview?: string;
  text?: string;
  createdAt?: string;
  checkIn?: string;
}

export interface Upsell {
  _id: string;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  icon?: string;
}
