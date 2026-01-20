# 🛒 ClearChoice – AI-Powered Smart Grocery Comparison Platform

ClearChoice is an **AI-driven grocery comparison and decision-support web app** that helps users **compare prices, optimize carts, and make smarter shopping decisions** across platforms like **Blinkit, Zepto, and Swiggy Instamart**.

Unlike traditional grocery apps that focus only on ordering, ClearChoice focuses on **decision intelligence** — helping users understand **where, what, and how to buy** using AI-powered cart analysis and optimization.

---

## 🎯 Problem Statement

Online grocery platforms make purchasing fast, but **decision-making is still manual and inefficient**.

Users often:

* Compare prices item-by-item across multiple apps
* Miss unit price differences (₹/kg, ₹/unit)
* Order everything from a single platform
* Lose potential savings due to poor cart optimization

There is **no unified layer** that helps users **analyze and optimize an entire grocery cart across platforms**.

---

## 💡 Solution Overview

ClearChoice acts as a **smart decision layer** on top of grocery platforms.

It enables users to:

* Compare products across platforms in one place
* See true value using unit pricing
* Compare entire carts, not just items
* Use AI to get smarter recommendations and savings insights

ClearChoice **does not replace** Blinkit, Zepto, or Instamart —
it helps users **use them more intelligently**.

---

## ✨ Key Features

### 🔐 User Sessions

* Session-based user experience
* Private carts and comparisons per user
* No shared data between users

---

### 📍 Location-Aware Shopping

* Location selector at the top (similar to Blinkit / Zepto)
* Auto-detect or manual location selection
* Location influences product availability and pricing (mocked)

---

### 🔍 Cross-Platform Product Comparison

* Compare groceries across:

  * Blinkit
  * Zepto
  * Swiggy Instamart
* Platform-specific pricing and quantities
* Clear “Cheapest” and “Best Value” indicators

---

### 📦 Large Realistic Mock Dataset

* 500+ grocery products
* Realistic price variations across platforms
* Multiple pack sizes (1kg, 2kg, 5kg, etc.)
* Real-looking product images

---

### 📊 Unit Pricing (Comparify-Style)

* Displays:

  * Total price
  * Price per unit (₹/kg, ₹/litre, ₹/piece)
* Helps users understand **true value**, not just total cost

---

### 🤖 AI Assistant (Chat Feature)

A conversational AI assistant that helps users:

* Find products
* Compare prices
* Get budget-based suggestions

Key characteristics:

* Natural, ChatGPT-like responses
* Strictly **data-aware** (no hallucinated products)
* Supports **Add to Cart directly from chat**

> The AI chatbot is a **feature**, not the entire app.

---

### 🧠 AI Cart Intelligence (Core Differentiator)

#### 🔄 Smart Split Cart Suggestions

ClearChoice analyzes the **entire cart** and suggests optimal splits across platforms.

Example:

> *“Order 6 items from Zepto and 4 items from Instamart to save ₹80.”*

Logic considers:

* Platform-wise prices
* Minimum order values:

  * Zepto: ₹99
  * Blinkit: ₹149
  * Swiggy Instamart: ₹199

This enables savings that **single-platform shopping cannot achieve**.

---

#### 🔁 Smart Alternatives & Substitutions

* Suggests cheaper equivalent brands across platforms
* Example:

  * Aashirvaad Atta 5kg (Blinkit)
  * Fortune Atta 5kg (Zepto) → ₹20 cheaper
* Suggestions are data-backed and clearly explained

---

### 🛒 Cart Page

* Unified cart view
* Platform-wise cart totals
* **Redirect Cart** button (placeholder for future integration)

---

## 🧪 Current Limitations (MVP Scope)

This project is currently a **hackathon / proof-of-concept build**.

The following features are intentionally pending:

* ❌ Real-time price fetching from live platforms
* ❌ Live inventory syncing
* ❌ Actual cart redirection to Blinkit / Zepto / Instamart

The app currently operates on **large, realistic mock data** to demonstrate logic, UX, and AI reasoning.

---

## 🛠️ Tech Stack (Essential)

### Frontend

* **React 18 + TypeScript** – Component-based UI with strong type safety
* **Vite** – Fast development and optimized production builds
* **Tailwind CSS** – Utility-first styling for responsive UI
* **shadcn/ui + Radix UI** – Accessible, modern UI components

### State & Routing

* **React Context API** – Session, authentication, and cart state management
* **React Router DOM** – Client-side routing and navigation

### Backend & Data

* **Supabase** – Authentication, session handling, and database
  *(used with mock data for MVP logic)*

### AI & Logic Layer

* **LLM-based AI Assistant** – Conversational shopping assistance
* **Cart Intelligence Engine** – Cart comparison, smart split suggestions, and alternative recommendations

### Data Visualization

* **Recharts** – Platform-wise price and cart comparison charts

---

## 🧠 How the AI Works (High Level)

1. User query or cart action is captured
2. AI assistant understands user intent
3. Responses are constrained to existing product data
4. Cart intelligence engine:

   * Compares totals
   * Applies minimum order logic
   * Suggests optimal splits or alternatives
5. Results are presented clearly with explanations

---

## 📊 Feature Comparison

| Feature                   | Grocery Apps | Price Comparison Sites | ClearChoice |
| ------------------------- | ------------ | ---------------------- | ----------- |
| Cross-platform comparison | ❌            | ✅                      | ✅           |
| Cart-level analysis       | ❌            | ❌                      | ✅           |
| Unit pricing              | ❌            | ❌                      | ✅           |
| AI decision support       | ❌            | ❌                      | ✅           |
| Smart cart splitting      | ❌            | ❌                      | ✅           |

---

## 🏁 Project Status

✅ UI & UX complete
✅ AI assistant implemented
✅ Cart intelligence & smart split logic
✅ Large mock dataset
🚧 Live integrations pending

---

## 🔮 Future Enhancements

* Real-time API integrations with grocery platforms
* Live cart redirection
* Dynamic inventory sync
* Personalized long-term user preferences
* Advanced AI-driven budget planning

---

## 👨‍💻 Author

**Yogesh Rauniyar**

* GitHub: [https://github.com/Yogeshrauniyar](https://github.com/Yogeshrauniyar)
* LinkedIn: https://www.linkedin.com/in/yogeshrauniyar/

---

## 📎 Note to Reviewers

ClearChoice is designed as a **proof-of-concept** to demonstrate how **AI can enhance everyday consumer decisions** by working at the **cart and context level**, not just search.

---

⭐ **Star this repository if you found the idea or implementation useful!**

