# Agri-Bid Direct: Project Documentation

## 1. Project Overview
**Agri-Bid Direct** is a comprehensive agricultural bidding platform designed to bridge the gap between farmers and buyers. The platform allows farmers to list their crops with descriptions, quantities, base prices, and images, while buyers can browse the marketplace and place bids on the available products. This transparent process ensures fair pricing and direct transactions without intermediaries.

## 2. Technology Stack

### Frontend (Client-side)
The frontend is a modern Single Page Application (SPA) built using React.
- **Framework:** React 18 with Vite for fast building and HMR (Hot Module Replacement).
- **Language:** TypeScript for static typing and improved developer experience.
- **Styling:** Tailwind CSS for rapid UI development and styling.
- **UI Components:** Shadcn UI (built on Radix UI) for accessible, customizable components like dialogs, menus, tabs, and forms.
- **Routing:** React Router DOM for managing page navigation.
- **Form Handling:** React Hook Form combined with Zod for robust schema validation.

### Backend (Server-side)
The backend acts as a robust RESTful API layer managing data storage, retrieval, and business logic.
- **Runtime:** Node.js.
- **Framework:** Express.js for handling HTTP requests and routing.
- **Language:** JavaScript (ES6 Modules).
- **Authentication:** JSON Web Tokens (JWT) for secure session management and `bcrypt` for secure password hashing.
- **Database Connection:** `mysql2` module for interacting with the MySQL database in a promised-based approach.

### Database
- **Relational Database:** MySQL.
- **Schema Name:** `agri_bid_db`

## 3. Database Architecture (Entity-Relationship)

The system relies on a well-structured relational schema comprising four main tables:

### 3.1. Users Table
Stores all user information, distinguishing between 'farmers' and 'buyers'. Features include:
- `id`, `name`, `email`, `role`, `phone`, `location`, `password`, `created_at`.

### 3.2. Crops Table
Stores the listings created by farmers.
- `id`, `farmer_id`, `name`, `description`, `qty`, `base_price`, `current_bid`, `image_url`, `status`, `ends_at`.

### 3.3. Bids Table
Records the bidding history between buyers and specific crops.
- `id`, `crop_id`, `buyer_id`, `amount`, `created_at`.

### 3.4. Reviews Table
Provides a feedback mechanism post-transaction.
- `id`, `crop_id`, `buyer_id`, `rating`, `comment`.

## 4. Key Application Features & Workflows

### Authentication Flow
- **Registration:** Users register as either a `Farmer` or a `Buyer`. The phone number field defaults to "+91".
- **Login:** Users log in using their registered `contact` (phone number) and password. A JWT token is issued for protected routes.

### The Farmer Journey
- **Dashboard/My Crops:** A farmer can access their dashboard listing all crops they've added. 
- **Adding a Crop:** A farmer can fill out a detailed form to add a new crop, specifying the crop name, description, quantity, start price, auction end date, and uploading an image.

### The Buyer Journey
- **Marketplace Browsing:** Buyers can visit the centralized Marketplace to view all active crop listings from different farmers.
- **Bidding Mechanism:** Buyers can place a bid greater than the current bid.

## 5. Security Measures
1. **Password Hashing:** Passwords are encrypted using `bcrypt`.
2. **JWT Authorization:** Secured endpoints requiring user identity check the JWT token.
3. **Role-Based Access Control (RBAC):** Backend logic restricts actions based on roles (e.g., only farmers can create listings).
4. **SQL Injection Prevention:** Parameterized queries are used uniformly.

## 6. Directory Structure Overview
- `/backend`: Contains server-side code `/controllers`, `/routes`, `/config`, and `server.js`.
- `/frontend`: Contains the Vite+React application with `/src/pages`, `/src/components`, and Tailwind configurations.
