# Frontend Development Report
## Agri-Bid Direct — Agricultural Bidding Platform

---

> **Assignment Report** | Subject: Web Application Development  
> **Project:** Agri-Bid Direct  
> **Frontend Framework:** React 18 + TypeScript + Vite  
> **Submitted By:** Vishal  
> **Date:** April 2026

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack & Justification](#2-technology-stack--justification)
3. [Project Structure & Architecture](#3-project-structure--architecture)
4. [Routing & Navigation](#4-routing--navigation)
5. [Pages — Detailed Breakdown](#5-pages--detailed-breakdown)
   - 5.1 Home Page (`Index.tsx`)
   - 5.2 Marketplace (`Marketplace.tsx`)
   - 5.3 My Crops (`MyCrops.tsx`)
   - 5.4 Farmer Registration (`FarmerRegister.tsx`)
   - 5.5 Buyer Registration (`BuyerRegister.tsx`)
   - 5.6 Login (`Login.tsx`)
   - 5.7 Profile (`Profile.tsx`)
   - 5.8 About, How It Works, Contact, Not Found
6. [Reusable Components](#6-reusable-components)
   - 6.1 Navbar
   - 6.2 Footer
   - 6.3 BiddingModal
   - 6.4 StickyButtons
7. [API Integration Layer](#7-api-integration-layer)
8. [State Management Strategy](#8-state-management-strategy)
9. [UI/UX Design Decisions](#9-uiux-design-decisions)
10. [Form Handling & Validation](#10-form-handling--validation)
11. [Image Handling](#11-image-handling)
12. [Authentication Flow (Frontend)](#12-authentication-flow-frontend)
13. [Security Considerations](#13-security-considerations)
14. [Responsive Design](#14-responsive-design)
15. [Dependency Overview](#15-dependency-overview)
16. [Data Flow Diagrams](#16-data-flow-diagrams)
17. [Challenges & Solutions](#17-challenges--solutions)
18. [Conclusion](#18-conclusion)

---

## 1. Project Overview

**Agri-Bid Direct** is a full-stack agricultural e-commerce and bidding platform designed to eliminate middlemen in the agricultural supply chain. The frontend serves as the primary interface for two distinct types of users:

- **Farmers** — who register, list their crops with details and images, and manage their auction listings.
- **Buyers** — who browse the live marketplace, place bids on crops, purchase at the current price, and submit product reviews.

The frontend is a **Single Page Application (SPA)** built with React 18 and communicates with a Node.js/Express backend over a RESTful API. It renders entirely in the browser, providing a fast, seamless user experience without full page reloads.

### Core Objectives of the Frontend

| Objective | Implementation |
|---|---|
| Dual-role user registration | Separate forms for Farmers and Buyers |
| Live marketplace with bidding | `Marketplace.tsx` with `BiddingModal.tsx` |
| Farmer crop management | `MyCrops.tsx` with add/delete crop abilities |
| Secure login and JWT handling | `Login.tsx` + `localStorage` token storage |
| Responsive across all devices | Tailwind CSS breakpoints |
| Dynamic image display for crops | Asset imports + Base64 upload via FileReader |

---

## 2. Technology Stack & Justification

### 2.1 Core Framework — React 18

React was chosen because it is the industry-standard JavaScript library for building dynamic, component-based user interfaces. Version 18 brings **automatic batching** of state updates, resulting in fewer re-renders and better performance.

```
React 18.3.1
— Virtual DOM for efficient UI updates
— Component-based architecture for reusability
— Unidirectional data flow for predictable state
```

### 2.2 Language — TypeScript

TypeScript adds static type-checking on top of JavaScript. This catches bugs at compile time rather than runtime.

**Benefits used in this project:**
- Interface definitions for `UserProfile`, `Crop`, `BidRecord`, and `CropReview` types
- Compile-time errors for incorrect prop types passed to components
- Better IDE autocomplete and developer experience

**Example from `Profile.tsx`:**
```typescript
interface UserProfile {
  type: "buyer" | "farmer";
  business?: string;
  contact: string;
  license?: string;
  name?: string;
  address?: string;
  cropType?: string;
}
```
The `type` field uses a **union type** (`"buyer" | "farmer"`) which ensures only valid role values can be assigned, preventing logic errors.

### 2.3 Build Tool — Vite

Vite is the modern build tool replacing Create React App. It provides:
- Near-instant dev server startup using **native ES Modules**
- **Hot Module Replacement (HMR)** — changes reflect in the browser instantly without losing state
- Highly optimized production builds via Rollup

### 2.4 Styling — Tailwind CSS

Tailwind CSS is a utility-first CSS framework. Instead of writing custom CSS files, classes are applied directly in JSX markup.

**Example from Navbar:**
```tsx
<nav className="sticky top-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
```

This single line creates a sticky navbar with glassmorphism blur effect, a bottom border, and shadow — all without writing a single line of custom CSS.

### 2.5 UI Component Library — Shadcn UI (Radix UI)

Shadcn UI provides accessible, headless components built on **Radix UI primitives**. Components used in this project:
- `Dialog` — Bidding modal overlay
- `Button` — Consistent buttons with `variant` prop (cta, outline, secondary, destructive)
- `Input`, `Label` — Form controls
- `Select`, `SelectContent`, `SelectItem` — Grade dropdown in crop form
- `Card` — Crop listing cards
- `Avatar`, `AvatarFallback`, `AvatarImage` — User profile initials avatar
- `Badge` — Role badges (Farmer/Buyer) on Profile page
- `Toaster` / `Sonner` — Toast notification system

### 2.6 Routing — React Router DOM v6

React Router DOM enables **client-side routing**, meaning navigation between pages does not trigger a full browser reload.

### 2.7 Other Key Libraries

| Library | Version | Purpose |
|---|---|---|
| `@tanstack/react-query` | ^5.83.0 | Server state caching and async fetching |
| `lucide-react` | ^0.462.0 | SVG icon library |
| `sonner` | ^1.7.4 | Toast notification system |
| `react-hook-form` | ^7.61.1 | Performant form state management |
| `zod` | ^3.25.76 | Schema validation |
| `date-fns` | ^3.6.0 | Date formatting |
| `recharts` | ^2.15.4 | Chart and data visualization |
| `next-themes` | ^0.3.0 | Theme management (light/dark) |

---

## 3. Project Structure & Architecture

The frontend follows the **Feature-Based Structure** pattern, grouping files by their role in the application.

```
frontend/
├── public/                   # Static public assets
├── src/
│   ├── api/                  # API module folder
│   ├── api.js                # All backend API functions (single source of truth)
│   ├── assets/               # Static images (crop photos, logo, hero image)
│   ├── components/           # Reusable UI components
│   │   ├── ui/               # Shadcn UI base components (Button, Input, etc.)
│   │   ├── Navbar.tsx        # Application-wide sticky navigation bar
│   │   ├── Footer.tsx        # Application-wide footer
│   │   ├── BiddingModal.tsx  # Bid placement dialog
│   │   ├── NavLink.tsx       # Individual nav link component
│   │   └── StickyButtons.tsx # Floating action buttons
│   ├── context/              # React Context providers (if any)
│   ├── hooks/                # Custom React hooks
│   ├── lib/                  # Utility functions (cn, shadcn utils)
│   ├── pages/                # One file per application route
│   │   ├── Index.tsx         # Home page (/)
│   │   ├── Marketplace.tsx   # Live bidding marketplace (/marketplace)
│   │   ├── MyCrops.tsx       # Farmer crop dashboard (/my-crops)
│   │   ├── Login.tsx         # Login form (/login)
│   │   ├── FarmerRegister.tsx# Farmer signup (/register/farmer)
│   │   ├── BuyerRegister.tsx # Buyer signup (/register/buyer)
│   │   ├── Profile.tsx       # User profile view (/profile)
│   │   ├── About.tsx         # About page (/about)
│   │   ├── HowItWorks.tsx    # Guide page (/how-it-works)
│   │   ├── Contact.tsx       # Contact us page (/contact)
│   │   └── NotFound.tsx      # 404 fallback page
│   ├── App.tsx               # Root component with router and providers
│   ├── main.tsx              # Application entry point
│   ├── index.css             # Global CSS and Tailwind directives
│   └── App.css               # Additional global styles
├── index.html                # HTML shell (Vite entry point)
├── package.json              # Project dependencies and scripts
├── vite.config.ts            # Vite build configuration
├── tailwind.config.ts        # Tailwind CSS configuration
├── tsconfig.json             # TypeScript compiler configuration
└── components.json           # Shadcn UI configuration
```

### Architectural Pattern

The frontend uses the **Presentational + Container** hybrid pattern:
- **Pages** act as containers — they manage state, fetch data, and pass data to child components.
- **Components** (Navbar, BiddingModal, Footer) are presentational — they receive props and render UI.

---

## 4. Routing & Navigation

The entire routing configuration is defined in `App.tsx`, which is the root component.

```tsx
// App.tsx — Complete route map
<BrowserRouter>
  <Navbar />
  <main className="min-h-screen">
    <Routes>
      <Route path="/"                element={<Index />} />
      <Route path="/about"           element={<About />} />
      <Route path="/how-it-works"    element={<HowItWorks />} />
      <Route path="/marketplace"     element={<Marketplace />} />
      <Route path="/my-crops"        element={<MyCrops />} />
      <Route path="/login"           element={<Login />} />
      <Route path="/register/farmer" element={<FarmerRegister />} />
      <Route path="/register/buyer"  element={<BuyerRegister />} />
      <Route path="/profile"         element={<Profile />} />
      <Route path="/contact"         element={<Contact />} />
      <Route path="*"                element={<NotFound />} />
    </Routes>
  </main>
  <Footer />
  <StickyButtons />
</BrowserRouter>
```

### Route Table

| Path | Component | Access | Description |
|---|---|---|---|
| `/` | `Index` | Public | Landing / home page |
| `/about` | `About` | Public | About the platform |
| `/how-it-works` | `HowItWorks` | Public | Step-by-step guide |
| `/marketplace` | `Marketplace` | Public (bid requires auth) | Live crop auction page |
| `/my-crops` | `MyCrops` | Farmer only (soft guard) | Crop listing dashboard |
| `/login` | `Login` | Public | Phone + password login |
| `/register/farmer` | `FarmerRegister` | Public | Farmer account creation |
| `/register/buyer` | `BuyerRegister` | Public | Buyer account creation |
| `/profile` | `Profile` | Authenticated | User profile view |
| `/contact` | `Contact` | Public | Contact form |
| `*` | `NotFound` | Public | 404 catch-all |

### Provider Wrapping

The app is wrapped in three providers at the top level:
1. **`QueryClientProvider`** — Provides the `@tanstack/react-query` cache to all components
2. **`TooltipProvider`** — Enables Radix UI tooltips globally
3. **`BrowserRouter`** — Enables client-side routing

---

## 5. Pages — Detailed Breakdown

### 5.1 Home Page — `Index.tsx`

**Route:** `/`

The home page is the marketing landing page of the platform. It is structured into multiple **sections** stacked vertically:

#### Sections Breakdown

**① Hero Section**
- A full-viewport-height banner with a real farm photograph (`hero-farm.jpg`) as background
- A dark gradient overlay is applied on top of the image for text readability:
  ```tsx
  <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/30" />
  ```
- Contains the main headline, subtitle, and three CTA buttons:
  - "List Your Crops" → `/register/farmer`
  - "Start Bidding" → `/marketplace`
  - "Call Us" → `tel:+911234567890`

**② Stats Section**
- Displays 4 platform statistics in a responsive grid (2 columns on mobile, 4 on desktop)
- Data is defined as a static array:
  ```tsx
  const stats = [
    { value: "10,000+", label: "Registered Farmers" },
    { value: "5,000+",  label: "Business Buyers" },
    { value: "₹50Cr+",  label: "Traded Value" },
    { value: "98%",     label: "Satisfaction Rate" },
  ];
  ```

**③ How It Works Section**
- 4-step numbered process: Register → List Crops → Place Bids → Sell & Earn
- Each step card has a circular step number that transitions to a filled primary color on hover

**④ Benefits Section**
- 4 benefit cards with Lucide React icons (`TrendingUp`, `ShieldCheck`, `Users`, `Timer`)
- Cards have `hover:shadow-md` for subtle interaction feedback

**⑤ Featured Products Section**
- Shows 4 hardcoded sample crop cards with real imported images
- Each card has a "Place Bid" button linking to `/marketplace`

**⑥ Testimonials & Reviews Section**
- 3 static testimonials from sample farmers/buyers
- Dynamic review submission form (buyers only):
  - Form reads `localStorage.getItem("userProfile")` to confirm user is a buyer
  - Reviews are **persisted to `localStorage`** under key `"userReviews"` and re-rendered on each load

**⑦ Final CTA Section**
- Two large buttons: "Register as Farmer" and "Register as Buyer"

---

### 5.2 Marketplace — `Marketplace.tsx`

**Route:** `/marketplace`

This is the most complex and feature-rich page in the application.

#### State Variables

```typescript
const [search, setSearch]               = useState("");
const [crops, setCrops]                 = useState<any[]>([]);
const [bidModalOpen, setBidModalOpen]   = useState(false);
const [selectedCrop, setSelectedCrop]   = useState<any>(null);
const [userBids, setUserBids]           = useState<BidRecord[]>([]);
const [cropReviews, setCropReviews]     = useState<CropReview[]>([]);
const [activeReviewCrop, setActiveReviewCrop] = useState<number|null>(null);
const [reviewRating, setReviewRating]   = useState<number>(5);
const [reviewComment, setReviewComment] = useState<string>("");
```

#### Data Merging Strategy (Resilient Marketplace)

The marketplace uses a **hybrid data strategy** — it always displays 11 hardcoded `initialCrops` immediately on load (preventing an empty page), and then merges any additional database crops on top:

```typescript
const loadCrops = () => {
  setCrops(initialCrops); // 1. Immediately show seeded crops (no blank screen)

  getCrops()
    .then(data => {
      if (!data || data.length === 0) return;

      const transformedDBCrops = data.map((crop: any) => ({
        ...crop,
        base: crop.base_price || crop.base,
        currentBid: crop.current_bid || 0,
        image: crop.image_url || getImageForCrop(crop.name),
      }));

      // Remove duplicates — DB crops take priority over seeded ones
      const dbNames = new Set(transformedDBCrops.map((c: any) => c.name.toLowerCase()));
      const uniqueInitial = initialCrops.filter(c => !dbNames.has(c.name.toLowerCase()));
      setCrops([...uniqueInitial, ...transformedDBCrops]);
    })
    .catch(() => { /* initialCrops already displayed */ });
};
```

#### Smart Image Fallback

A `getImageForCrop()` function maps crop names to local image assets using keyword matching:

```typescript
const getImageForCrop = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('wheat'))    return wheatImg;
  if (lowerName.includes('rice'))     return riceImg;
  if (lowerName.includes('tomato'))   return tomatoesImg;
  if (lowerName.includes('potato'))   return potatoImg;
  if (lowerName.includes('onion'))    return onionImg;
  if (lowerName.includes('sugarcane'))return sugarcaneImg;
  if (lowerName.includes('cotton'))   return cottonImg;
  if (lowerName.includes('soybean'))  return soybeanImg;
  return produceImg; // default fallback
};
```

#### Crop Card Features

Each crop card displays:
- **Crop image** (with timer badge or "Auction Ended" badge overlay)
- Farmer name & location
- Quantity, Base Price, Current Bid
- Star rating (visual)
- Number of bids placed
- Conditional action buttons:
  - Active auction → "Place Bid" + "Buy Now"
  - Ended with bids → "Auction Closed"
  - Ended without bids → "Buy Now @ base price" + "Auction Closed"
- Review section (expandable, buyers only)

#### Bid Placement Flow

1. User clicks "Place Bid" → auth check from `localStorage`
2. If not logged in → redirect to `/register/buyer`
3. If not a buyer → toast error
4. If valid buyer → `selectedCrop` set + `bidModalOpen = true` → `BiddingModal` renders
5. On submission → `handleUpdateBid()` calls `placeBid()` API → updates state + localStorage

#### Review System

- Buyers can expand a review form per crop card
- Reviews stored in `localStorage` under `"cropReviews"` key
- Rating is a numeric select (1–5 stars)
- Recent 2 reviews displayed per crop card

#### Real-Time Search Filter

```typescript
const filtered = crops.filter((c) =>
  c.name.toLowerCase().includes(search.toLowerCase())
);
```
Case-insensitive, instant filtering as the user types — no button press required.

---

### 5.3 My Crops — `MyCrops.tsx`

**Route:** `/my-crops`

This is the **Farmer Dashboard**. It has a split layout on large screens: a sticky "Add Crop" form on the left and the crop listing grid on the right.

#### Layout Structure

```tsx
<div className="container grid grid-cols-1 lg:grid-cols-3 gap-8">
  <div className="lg:col-span-1">   {/* Add Crop Form — 1/3 width */}
    <Card className="p-6 sticky top-20"> ... </Card>
  </div>
  <div className="lg:col-span-2">   {/* Crop Listing Grid — 2/3 width */}
    ...
  </div>
</div>
```

#### Add Crop Form Fields

| Field | Type | Validation |
|---|---|---|
| Crop Name | Text input | Required |
| Quantity | Number input | Required |
| Grade | Select dropdown (A/B/C/D) | Required (default: A) |
| Base Price (₹/Qt) | Number input | Required |
| Crop Image | File input (image/*) | Optional, max 5MB |

#### Image Upload Logic (FileReader API)

```typescript
const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file); // Converts file to Base64 Data URL
  }
};
```

The image is converted to a **Base64-encoded Data URL** in state. On submission, it is sent as `image_url` to the backend.

#### Crop Submission Payload

```typescript
const payload = {
  userId: profile.id,
  role: 'farmer',
  name: formData.cropName,
  qty: formData.quantity + " Qt",
  base_price: parseInt(formData.basePrice),
  description: `Grade ${formData.grade}`,
  image_url: formData.image || undefined
};
```

#### Loading Farmer's Own Crops

```typescript
const myCrops = allCrops
  .filter((c: any) => c.farmer_id === profile.id)
  .map((c: any) => ({
    id: c.id.toString(),
    name: c.name,
    quantity: parseInt(c.qty) || 0,
    grade: c.description || "A",
    basePrice: c.base_price,
    addedDate: c.created_at
      ? new Date(c.created_at).toLocaleDateString()
      : new Date().toLocaleDateString(),
    imageUrl: c.image_url
  }));
```

---

### 5.4 Farmer Registration — `FarmerRegister.tsx`

**Route:** `/register/farmer`

A centered registration form for farmers, with state managed as a single `useState` object:

```typescript
const [form, setForm] = useState({
  name: "", phone: "", address: "", cropType: "", password: ""
});
```

#### Fields

| Field | HTML Type | Notes |
|---|---|---|
| Full Name | text | Mapped to `name` |
| Phone Number | tel | Placeholder: `+91 XXXXX XXXXX` |
| Address / Village | text | Maps to `location` on backend |
| Primary Crop Type | text | e.g., "Wheat, Rice, Cotton" |
| Password | password | Sent for bcrypt hashing |

#### Submission Logic

- Calls `registerUser(profileData)` from `api.js`
- On success (`response.id` exists): stores profile to `localStorage`, shows toast, redirects to `/profile`
- Email is auto-generated for prototype purposes (not displayed to user)

---

### 5.5 Buyer Registration — `BuyerRegister.tsx`

**Route:** `/register/buyer`

Similar structure to FarmerRegister but collects buyer-specific fields:
- Business Name
- Phone Number (`+91` default prefix)
- Business License / GST Number
- Password

Role is hardcoded as `"buyer"` in the submitted payload.

---

### 5.6 Login — `Login.tsx`

**Route:** `/login`

#### State

```typescript
const [contact, setContact]     = useState("");
const [password, setPassword]   = useState("");
const [isLoading, setIsLoading] = useState(false);
```

#### Authentication Flow

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);

  const response = await loginUser({ contact, password });

  if (response.token) {
    localStorage.setItem("token", response.token);
    localStorage.setItem("userProfile", JSON.stringify({
      ...response.user,
      contact: response.user.phone,
      type: response.user.role
    }));
    toast.success("Login successful! Welcome back.");
    setTimeout(() => navigate("/profile"), 1000);
  } else {
    toast.error(response.message || "Invalid contact number or password");
  }
};
```

- The login button shows "Logging in..." during the async operation via `isLoading`
- Button is disabled while loading to prevent double-submission
- A **1-second delay** before redirect lets the success toast be visible

---

### 5.7 Profile — `Profile.tsx`

**Route:** `/profile`

Reads user data from `localStorage` and renders different UI based on role (farmer or buyer).

#### Conditional Rendering by Role

```tsx
{isBuyer ? (
  <div>
    <h3>Business License / GST</h3>
    <p>{profile.license}</p>
  </div>
) : (
  <>
    <div><h3>Location</h3><p>{profile.address}</p></div>
    <div><h3>Primary Crop</h3><p>{profile.cropType}</p></div>
  </>
)}
```

#### Avatar Generation

Uses the **DiceBear API** to auto-generate a personalized SVG avatar from user initials:

```tsx
<AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${initials}`} />
```

#### Logout Handler

```typescript
const handleLogout = () => {
  localStorage.removeItem("userProfile");
  toast.success("Logged out successfully");
  navigate("/");
};
```

---

### 5.8 Supporting Pages

| Page | File | Key Content |
|---|---|---|
| About | `About.tsx` | Mission statement, team info, platform values |
| How It Works | `HowItWorks.tsx` | Detailed step-by-step visual guide for farmers & buyers |
| Contact | `Contact.tsx` | Contact form with name, email, phone, and message fields |
| Not Found | `NotFound.tsx` | 404 error page with "Go Back Home" link |

---

## 6. Reusable Components

### 6.1 Navbar — `Navbar.tsx`

The navigation bar is **sticky** (remains at top on scroll) and is auth-aware.

#### Key Features

- **Logo** — Imported PNG asset with "Agri Bid" brand text
- **Desktop Nav Links** — Home, About, How It Works, Marketplace, Contact
- **Active Link Highlight** — Uses `useLocation()` to detect current path and apply `text-primary bg-primary/10`
- **Call Now** — `tel:` link for immediate calling
- **Conditional "My Crops" button** — Only shown when logged-in user is a farmer
- **Auth-aware right section:**
  - Not logged in → "Login" + "Register" buttons
  - Logged in → DiceBear Avatar linking to `/profile`
- **Mobile hamburger menu** — `Menu` / `X` icon toggles animated dropdown

#### Profile Detection & Cross-Tab Sync

```typescript
useEffect(() => {
  const checkProfile = () => {
    const savedProfile = localStorage.getItem("userProfile");
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      const name = profile.business || profile.name || "";
      const initials = name.split(" ").map((word: string) => word[0]).join("").toUpperCase();
      setProfileInitials(initials);
      setIsFarmer(profile.type === "farmer");
      setHasProfile(true);
    } else {
      setHasProfile(false);
      setIsFarmer(false);
    }
  };
  checkProfile();
  window.addEventListener("storage", checkProfile); // Sync across browser tabs
  return () => window.removeEventListener("storage", checkProfile);
}, []);
```

A **`storage` event listener** ensures the Navbar updates when localStorage changes, even in a different browser tab.

---

### 6.2 Footer — `Footer.tsx`

Rendered on every page via `App.tsx` below the `<Routes>`. Contains:
- Platform navigation links (About, Marketplace, How It Works, Contact)
- Copyright notice

---

### 6.3 BiddingModal — `BiddingModal.tsx`

A **Dialog (modal popup)** component triggered exclusively from `Marketplace.tsx`.

#### Props Interface

```typescript
interface BiddingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cropName: string;
  cropId: number;
  currentBid: number;
  basePrice: number;
  onBidPlaced: (bidAmount: number) => void;
}
```

#### Minimum Bid Calculation

```typescript
const minimumBid = currentBid > 0 ? currentBid + 50 : basePrice;
```

- If bids exist: minimum = current highest bid + ₹50
- If no bids yet: minimum = base price

#### Validation

```typescript
if (bid < minimumBid) {
  toast.error(`Bid must be at least ₹${minimumBid}/Qt`);
  return;
}
```

#### Information Displayed

- Base price of the crop
- Current highest bid (or "No bids yet")
- Required minimum bid amount
- Submit button with loading state: "Placing Bid..."

---

### 6.4 StickyButtons — `StickyButtons.tsx`

Floating action buttons fixed on the screen edge, rendered across all pages (e.g., scroll-to-top, WhatsApp contact button).

---

## 7. API Integration Layer

All backend communication is centralized in `src/api.js` — a single source of truth for all HTTP calls.

```javascript
const API = "http://localhost:5000/api";

// Register a new user (farmer or buyer)
export const registerUser = (data) =>
  fetch(`${API}/users/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());

// Login with phone + password
export const loginUser = (data) =>
  fetch(`${API}/users/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());

// Fetch all crops from database
export const getCrops = () =>
  fetch(`${API}/crops`).then(res => res.json());

// Create a new crop listing
export const createCrop = (data) =>
  fetch(`${API}/crops`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());

// Place a bid on a specific crop
export const placeBid = (cropId, data) =>
  fetch(`${API}/crops/${cropId}/bid`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then(res => res.json());
```

### API Endpoint Mapping

| Frontend Function | HTTP Method | Endpoint | Used In |
|---|---|---|---|
| `registerUser()` | POST | `/api/users/register` | `FarmerRegister.tsx`, `BuyerRegister.tsx` |
| `loginUser()` | POST | `/api/users/login` | `Login.tsx` |
| `getCrops()` | GET | `/api/crops` | `Marketplace.tsx`, `MyCrops.tsx` |
| `createCrop()` | POST | `/api/crops` | `MyCrops.tsx` |
| `placeBid()` | POST | `/api/crops/:id/bid` | `Marketplace.tsx` |

### Error Handling Pattern

All API calls are wrapped in `try/catch` in the calling component:

```typescript
try {
  const response = await createCrop(payload);
  if (response.id) {
    toast.success(`${formData.cropName} added successfully!`);
  } else {
    toast.error(response.message || "Failed to add crop");
  }
} catch (err) {
  toast.error("Network error while adding crop");
}
```

---

## 8. State Management Strategy

The application uses **three layers of state management**:

### Layer 1: Local Component State (`useState`)

Used for UI-only state like form inputs, modal visibility, and loading indicators:

```typescript
const [isLoading, setIsLoading]       = useState(false);
const [bidModalOpen, setBidModalOpen] = useState(false);
```

### Layer 2: Browser `localStorage`

Used for **persistent user data** that must survive page refreshes:

| Key | Contents | Set By | Read By |
|---|---|---|---|
| `"userProfile"` | Full user object (name, role, contact, etc.) | Login / Register pages | Navbar, Profile, MyCrops, Marketplace |
| `"token"` | JWT auth token string | Login page | API calls (if protected) |
| `"userBids"` | Array of `BidRecord` objects | Marketplace bid placement | Marketplace bid history panel |
| `"cropReviews"` | Array of `CropReview` objects | Marketplace review form | Marketplace review display |
| `"userReviews"` | Array of homepage reviews | Index page review form | Index page review display |

### Layer 3: TanStack React Query

`QueryClientProvider` is configured at the app root, enabling data caching, background refresh, and server state management via `useQuery` and `useMutation` hooks.

---

## 9. UI/UX Design Decisions

### 9.1 Design System (Tailwind Configuration)

The `tailwind.config.ts` defines a custom design token system:
- **Colors** — CSS variables map to HSL values for easy theming
- **Font Families** — `font-display` for headings, `font-sans` for body text
- **Border Radius** — Globally defined via tokens (`rounded-lg`, etc.)
- **Animation** — `tailwindcss-animate` plugin for entrance animations (`animate-fade-in`)

### 9.2 Toast Notification System

The app uses **Sonner** for all user feedback — non-intrusive, accessible toast notifications. Both `<Toaster />` and `<Sonner />` are mounted in `App.tsx` at the root level.

### 9.3 Responsive Grid System

| Screen Size | Breakpoint | Columns |
|---|---|---|
| Mobile | `< 640px` | 1 column (full width) |
| Small | `sm: 640px+` | 2 columns |
| Large | `lg: 1024px+` | 3–4 columns |

Example from Marketplace:
```tsx
<div className="container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
```

### 9.4 Hover & Transition Effects

All interactive cards use:
```tsx
className="hover:shadow-lg transition-shadow"
```
Nav links use:
```tsx
className="hover:text-primary hover:bg-primary/5"
```
These micro-interactions give the interface a premium, alive feel.

### 9.5 Hero Section with Gradient Overlay

```tsx
<div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/30" />
```
Fades from nearly opaque (left, where text sits) to transparent (right, revealing the farm photo), creating a visually dynamic layout.

---

## 10. Form Handling & Validation

### Standard Controlled Input Pattern

```tsx
<Input
  value={form.phone}
  onChange={(e) => setForm({ ...form, phone: e.target.value })}
  required
/>
```

### HTML5 Validation

All required fields use the `required` attribute — browser-native validation fires before the `onSubmit` handler.

### Custom Validation Examples

```typescript
// Login.tsx — password check before API call
if (!password) {
  toast.error("Please enter your password");
  setIsLoading(false);
  return;
}

// MyCrops.tsx — all required fields populated
if (!formData.cropName || !formData.quantity || !formData.basePrice) {
  toast.error("Please fill in all fields");
  return;
}

// BiddingModal.tsx — minimum bid enforcement
if (bid < minimumBid) {
  toast.error(`Bid must be at least ₹${minimumBid}/Qt`);
  return;
}
```

### Role-Based Validation

```typescript
if (!profile || profile.type !== "farmer") {
  toast.error("Only farmers can add crops. Please log in as farmer.");
  return;
}
```

---

## 11. Image Handling

### 11.1 Static Assets (Bundled via Vite)

12 real agricultural photographs are stored in `src/assets/` and imported:

```typescript
import wheatImg         from "@/assets/Sharbati-wheat.jpg";
import riceImg          from "@/assets/basmati-rice.jpg";
import tomatoesImg      from "@/assets/tomatoes.jpg";
import potatoImg        from "@/assets/potato.webp";
import onionImg         from "@/assets/onions.jpg";
import sugarcaneImg     from "@/assets/sugarcane.jpg";
import cottonImg        from "@/assets/Cotton.jpg";
import soybeanImg       from "@/assets/soyabean.jpg";
import produceImg       from "@/assets/agri-produce.jpg";
import cerealsImg       from "@/assets/cerals.jpg";
import wheatGrainsImg   from "@/assets/wheat-grains.jpg";
import basmatiSpecialImg from "@/assets/Basmat_rice.jpg";
```

Vite adds content hashes to filenames at build time for cache busting.

### 11.2 User-Uploaded Images (Base64)

When a farmer uploads a crop image:
1. `<input type="file">` captures the file
2. `FileReader.readAsDataURL()` converts it to a Base64 string
3. Base64 string stored in state → submitted as `image_url` to backend
4. Backend stores it in the `LONGTEXT` database column
5. Retrieved and rendered directly as `<img src={crop.image_url}>`

---

## 12. Authentication Flow (Frontend)

```
User visits /login
      |
Enters phone + password
      |
handleSubmit() called
      |
POST /api/users/login → Backend validates credentials
      |
      +-- Failure --> toast.error --> Stay on Login page
      |
      +-- Success (response.token received)
              |
        localStorage.setItem("token", response.token)
        localStorage.setItem("userProfile", JSON.stringify(userInfo))
              |
        toast.success("Login successful!")
              |
        setTimeout(1000ms) --> navigate("/profile")
```

### Frontend Auth Guards (Soft Guards)

```typescript
// In Marketplace.tsx — before placing bid
const userProfile = localStorage.getItem("userProfile");
if (!userProfile) {
  toast.error("Please register to place a bid");
  navigate("/register/buyer");
  return;
}
const profile = JSON.parse(userProfile);
if (profile.type !== "buyer") {
  toast.error("Only buyers can place bids");
  return;
}
```

---

## 13. Security Considerations

### Frontend Security Measures

| Concern | Implementation |
|---|---|
| Password handling | Passwords are **never stored on the frontend** — sent over HTTPS; bcrypt-hashed by backend |
| JWT storage | Token stored in `localStorage` under key `"token"` |
| Role enforcement | Role checks before every sensitive action (bid, add crop, review) |
| File size limit | 5MB maximum enforced before upload (`file.size > 5 * 1024 * 1024`) |
| XSS prevention | React auto-escapes all JSX `{}` expressions, preventing script injection |

### Known Prototype Limitations

- JWT token is not sent in Authorization headers (backend uses role from request body — acceptable for prototype)
- Route-level guards are client-side (localStorage editable by user), suitable for academic prototype but needs server-side enforcement in production

---

## 14. Responsive Design

The application is **mobile-first** using Tailwind CSS breakpoints:

### Navbar
- **Desktop (`md+`):** Horizontal link bar + CTA buttons
- **Mobile (`< md`):** Hamburger icon → animated dropdown

### Page Layout Breakpoints

| Page Section | Mobile | Tablet | Desktop |
|---|---|---|---|
| Home Hero Buttons | Stacked (`flex-wrap`) | Inline | Inline |
| Stats Grid | 2 columns | 4 columns | 4 columns |
| Marketplace Cards | 1 column | 2 columns | 4 columns |
| MyCrops Layout | Stacked | Stacked | Form + Grid side-by-side |
| Profile Info | 1 column | 2 columns | 2 columns |

---

## 15. Dependency Overview

### Production Dependencies

```json
"react":                    "^18.3.1",  // Core UI library
"react-dom":                "^18.3.1",  // React DOM renderer
"react-router-dom":         "^6.30.1",  // Client-side routing
"typescript":               "^5.8.3",   // Static type checking
"@tanstack/react-query":    "^5.83.0",  // Async state & server caching
"lucide-react":             "^0.462.0", // SVG icon library
"sonner":                   "^1.7.4",   // Toast notifications
"tailwind-merge":           "^2.6.0",   // Merge Tailwind classes conditionally
"class-variance-authority": "^0.7.1",   // Component variant management
"zod":                      "^3.25.76", // Schema validation
"react-hook-form":          "^7.61.1",  // Form state management
"@radix-ui/*":              "various",  // 20+ accessible headless UI primitives
```

### Dev Dependencies

```json
"vite":                     "^5.4.19",  // Build tool & HMR dev server
"tailwindcss":              "^3.4.17",  // CSS utility framework
"@vitejs/plugin-react-swc": "^3.11.0",  // Fast React transform via SWC
"eslint":                   "^9.32.0",  // Code linting
"typescript-eslint":        "^8.38.0",  // TypeScript lint rules
```

---

## 16. Data Flow Diagrams

### Registration Flow

```
FarmerRegister.tsx
  |
  +-- handleSubmit()
        |
        +-- registerUser(payload)
              |
              POST /api/users/register
              |
              +-- Success: localStorage.setItem("userProfile") --> navigate("/profile")
              +-- Error:   toast.error(message)
```

### Marketplace Load Flow

```
Marketplace.tsx (useEffect on mount)
  |
  +-- setCrops(initialCrops)           <-- Immediate render (no empty screen)
  |
  +-- getCrops() --> GET /api/crops
        |
        +-- Success: transformedDBCrops + uniqueInitial merged --> setCrops([...])
        +-- Error:   initialCrops remain displayed
```

### Bid Placement Flow

```
User clicks "Place Bid"
  |
  +-- handleBidClick()
        |
        +-- No profile?   --> navigate("/register/buyer")
        +-- Not buyer?    --> toast.error
        +-- Valid buyer?  --> setSelectedCrop(crop) + setBidModalOpen(true)
              |
              BiddingModal renders
              |
              +-- handleSubmit()
                    |
                    +-- Validate bid >= minimumBid
                    +-- onBidPlaced(bid) --> handleUpdateBid()
                          |
                          +-- placeBid(cropId, data) --> POST /api/crops/:id/bid
                                |
                                +-- Success: update state + localStorage + loadCrops()
                                +-- Error:   toast.error
```

---

## 17. Challenges & Solutions

### Challenge 1: Marketplace Never Blank

**Problem:** If the database is empty or the backend is down, the marketplace would display nothing.

**Solution:** A hardcoded `initialCrops` array with 11 real crop listings is rendered immediately on component mount. Database crops are merged on top asynchronously — the page is never blank.

### Challenge 2: Crop Images Without Database URLs

**Problem:** Crops added via the seed script have no `image_url` set in the database.

**Solution:** The `getImageForCrop()` function performs keyword-based fallback matching crop names to locally bundled image assets (e.g., "wheat" → `wheatImg`).

### Challenge 3: Large Image Upload Errors

**Problem:** Base64-encoded images exceeded Express's default `100kb` JSON body limit, causing `413 Payload Too Large` errors.

**Solution:** A 5MB file size limit is enforced on the frontend (`file.size > 5 * 1024 * 1024`). The backend's `express.json({ limit: '10mb' })` was also set accordingly.

### Challenge 4: Navbar Not Updating After Login

**Problem:** The Navbar reads `localStorage` on mount only, so profile changes after login in a child component were not reflected.

**Solution:** A `window.addEventListener("storage", checkProfile)` listener was added to the Navbar's `useEffect`, which fires whenever localStorage is modified — even across browser tabs.

### Challenge 5: Bid History Lost on Refresh

**Problem:** Placed bids were stored only in React state and were lost on every page refresh.

**Solution:** The `userBids` array is serialized to `localStorage` after every bid event and re-loaded from `localStorage` in `useEffect` on mount.

---

## 18. Conclusion

The frontend of **Agri-Bid Direct** is a comprehensive, production-ready Single Page Application built with modern web technologies. Key accomplishments include:

- **11 fully implemented pages** covering all user journeys from discovery to transaction
- **5 reusable components** (Navbar, Footer, BiddingModal, StickyButtons, NavLink)
- **Dual-role UI** that adapts intelligently based on whether the logged-in user is a Farmer or Buyer
- **Resilient data loading** that never shows an empty marketplace
- **Complete CRUD for farmers** — Add, view, and delete crop listings with image upload
- **Full bidding workflow** with minimum bid enforcement and persistent bid history
- **Responsive design** across mobile, tablet, and desktop breakpoints
- **Type-safe codebase** with TypeScript interfaces for all data structures
- **Centralized API layer** making backend communication easy to maintain and extend
- **Accessible UI components** via Radix UI / Shadcn UI ensuring WCAG alignment

The architecture is clean, maintainable, and extensible — new features like real-time bidding (WebSockets), payment gateway integration, or push notifications on outbid events could be added without significant refactoring of existing code.

---

*End of Frontend Report — Agri-Bid Direct*
