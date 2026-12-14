# TableTaste - Responsive QR-Code Dine-In Ordering MVP

**TableTaste** is a responsive web application built for **Spice Garden Restaurant**. Customers scan a QR code placed on their dining table (e.g. `/menu?table=3`), browse the menu, customize dishes (spice level, crispiness, add-ons), place orders directly to the kitchen without needing customer registration, and track order status in real time. Restaurant staff log into a protected management dashboard to track incoming orders, update order statuses, manage dishes and categories, and print table QR codes.

---

## Features

### 1. Customer Dine-In Experience (Mobile-First)
- **Automatic Table Recognition**: Scanning a table QR code (such as `/menu?table=3`) displays the customer's table number prominently. Table session persists on refresh.
- **Friendly Missing Table Error**: If `/menu` is accessed without a table number, the app shows a helpful notice: *"Please scan the QR code on your restaurant table"* with quick table selection for testing.
- **Categories & Instant Search**: Filter by *Starters*, *Gobi*, *Chicken*, *Fried Rice*, *Noodles*, *Pasta*, and *Beverages*, with dish search and Veg/Non-Veg toggles.
- **Full Customization Options**:
  - **Spice Level**: *Mild, Medium, Spicy, Extra Spicy* (required single-choice validation).
  - **Crispiness**: *Normal, Crispy, Extra Crispy*.
  - **Styles & Types**: *Dry vs. Semi-gravy*, *Veg vs. Egg vs. Chicken*.
  - **Add-ons**: *Extra egg (+₹20), Extra chicken (+₹80), Extra vegetables (+₹30), Extra cheese (+₹40)*.
  - **Special Instructions**: Notes for the kitchen (e.g., "less oil", "extra napkins").
- **Working Cart & Checkout**: Live quantity adjustments, dynamic price calculation, 5% GST tax calculation, and server-side price validation to ensure prices cannot be tampered with in browser code.
- **Order Tracking & Timeline Progress**: Visual progress stepper:
  $$\text{New} \longrightarrow \text{Accepted} \longrightarrow \text{Preparing} \longrightarrow \text{Ready} \longrightarrow \text{Served}$$
- **Add More Items**: Customers can click **Add More Items** at any time to return to the menu and place subsequent orders while remaining linked to their active table and session.

### 2. Staff Management Experience (Tablet & Desktop)
- **Secure Staff Authentication**: Dedicated login at `/staff/login` with email and password.
- **Live Orders Board (`/staff/orders`)**:
  - Displays Table Number prominently on every order card.
  - Shows snapshot item names, selected customizations (e.g., *Extra Spicy*, *Extra Crispy*), customer notes, and itemized totals.
  - One-click status actions: *Accept*, *Mark as Preparing*, *Mark as Ready*, *Mark as Served*, *Complete*, and *Cancel*.
  - Status filters (*All, New, Accepted, Preparing, Ready, Served, Completed, Cancelled*) and sorting (*Newest / Oldest*).
- **Menu Management (`/staff/menu`)**:
  - Real-time availability toggling (instantly disables items on customer menu).
  - Add new dishes with price, food type (veg/non-veg/egg), and description.
- **Category Management (`/staff/categories`)**: Manage menu sections.
- **Table & QR Code Management (`/staff/tables`)**:
  - Pre-configured for 10 tables.
  - Dynamically generates QR codes based on your application's current host (`/menu?table=X`).
  - Download individual PNG QR stickers.
  - **Print All QR Cards**: Formatted printable sheet for dining table tents.

---

## Tech Stack
- **Framework**: Next.js 14+ (App Router) with TypeScript
- **Styling**: Tailwind CSS (Warm restaurant theme with amber, orange, stone, and emerald accents)
- **Icons**: Lucide React
- **QR Generation**: `qrcode`
- **Database & Auth**: Supabase PostgreSQL with Row Level Security (RLS) + dual-mode local fallback for instant zero-config startup

---

## Getting Started

### 1. Prerequisites
- **Node.js** (v18.17+ or v20+)
- **npm** or **yarn** / **pnpm**

### 2. Installation
Navigate to the project directory:
```bash
cd C:\Users\HP\.gemini\antigravity\scratch\tabletaste
npm install
```

### 3. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Supabase Configuration (Optional)

TableTaste includes a **dual-mode architecture**:
- **Out of the Box**: It runs immediately with an active in-memory / local storage demo store pre-seeded with *Spice Garden Restaurant*, 10 tables, and full menus.
- **Production / Cloud Supabase**: Follow the steps below to link your cloud PostgreSQL database.

### 1. Create a Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Under **Project Settings -> API**, copy your:
   - Project URL
   - `anon` `public` key
   - `service_role` secret key

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` or edit `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://xyzcompany.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
NEXT_PUBLIC_RESTAURANT_NAME="Spice Garden Restaurant"
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run the Database Migrations
1. In the Supabase Dashboard, navigate to **SQL Editor**.
2. Run the contents of `supabase/schema.sql` to create tables, constraints, indexes, RLS policies, and enable Realtime on `orders`.
3. Run the contents of `supabase/seed.sql` to populate *Spice Garden Restaurant*, 10 tables, categories, and dishes.

### 4. Create a Staff Account
In Supabase Dashboard under **Authentication -> Users**, click **Add user**:
- **Email**: `staff@spicegarden.com`
- **Password**: `admin123` (or your preferred password)
- **Auto Confirm User**: Checked

*(Note: When running without cloud Supabase, you can log in directly using `staff@spicegarden.com` / `admin123`)*.

---

## Acceptance Test Verification Walkthrough

You can verify the complete end-to-end acceptance flow:

1. **Open Customer Menu for Table 3**:
   - Navigate to [http://localhost:3000/menu?table=3](http://localhost:3000/menu?table=3).
   - Verify that **"Spice Garden Restaurant"** and **"Table 3"** badge are displayed.
2. **Select Gobi Manchurian & Customizations**:
   - Locate **Gobi Manchurian** (under Gobi or All Items).
   - Click **Customise**.
   - Under *Spice Level*, select **Extra Spicy**.
   - Under *Crispiness*, select **Extra Crispy**.
   - Click **Add to Cart • ₹199**.
3. **Review Cart & Place Order**:
   - Click the floating cart button or navigate to `/cart`.
   - Verify: Table 3 is indicated, Gobi Manchurian with *Extra Spicy* and *Extra Crispy* are listed.
   - Click **Confirm & Place Order (Table 3)**.
   - An order number is generated (e.g. `SG-1001`).
   - The page redirects to the **Order Tracking Page** (`/order/SG-1001`), showing status **New**.
4. **Staff Management & Status Updates**:
   - Open a new tab or browser window and navigate to [http://localhost:3000/staff/login](http://localhost:3000/staff/login).
   - Log in using `staff@spicegarden.com` / `admin123`.
   - On the **Live Orders Queue** (`/staff/orders`):
     - Notice **Table 3** prominently displayed on the order card.
     - Verify **Extra Spicy** and **Extra Crispy** snapshot tags are shown.
     - Click **To Kitchen** or **Mark as Preparing**.
5. **Verify Customer Tracking Update**:
   - Switch back to the customer tab.
   - The status automatically updates to **Preparing** with the chef cooking icon.
6. **Progress to Ready**:
   - In staff tab, click **Mark as Ready**.
   - In customer tab, the status updates to **Ready**.
7. **Add More Items**:
   - In customer tab, click **Add More Items**.
   - Customer returns to `/menu?table=3`.
   - Select a beverage (e.g. **Fresh Lime Soda** with *Sweet & Salted Mix* or **Coca-Cola**).
   - Place the second order.
   - Second order is also linked to **Table 3**.
   - The staff orders dashboard shows both orders linked to Table 3 with full history.
