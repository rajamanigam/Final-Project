# 💰 FinanceAI — Smart Money Manager

A modern, AI-powered expense tracker with Google Gemini integration.

## ✨ Features

- 🏠 **Dashboard** — Balance overview, income vs expense charts, recent transactions
- 💸 **Expenses** — Add/edit/delete with 12 categories, search & filter
- 💵 **Income** — Track salary, freelance, business with recurring support
- 💳 **EMI Tracker** — Monitor installments with overdue alerts
- 🏦 **Loan Tracker** — Repayment progress with one-click EMI recording
- ⚡ **AI Insights** — Smart spending analysis & recommendations
- 📅 **Calendar** — Financial event planning with reminders
- 👨‍👩‍👧 **Family** — Individual member expense tracking
- 📊 **Analytics** — Bar, line, pie charts + CSV export
- 🤖 **AI Assistant** — Gemini-powered chatbot with your financial context
- ⚙️ **Settings** — Profile, currency, data management

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open http://localhost:5173 in your browser.

## 🏗️ Build for Production

```bash
npm run build
npm run preview
```

## 📁 Project Structure

```
src/
├── pages/
│   ├── AuthPage.jsx      — Login & Registration
│   ├── Dashboard.jsx     — Main overview
│   ├── ExpensesPage.jsx  — Expense management
│   ├── IncomePage.jsx    — Income management
│   ├── EMIPage.jsx       — EMI tracking
│   ├── LoansPage.jsx     — Loan tracking
│   ├── InsightsPage.jsx  — AI insights
│   ├── CalendarPage.jsx  — Events & reminders
│   ├── FamilyPage.jsx    — Family members
│   ├── AnalyticsPage.jsx — Charts & export
│   ├── ChatPage.jsx      — Gemini AI chatbot
│   └── SettingsPage.jsx  — Settings
├── components/
│   ├── Sidebar.jsx       — Navigation sidebar
│   └── ui/index.jsx      — Shared UI components
├── constants/index.js    — App-wide constants
├── hooks/useStorage.js   — localStorage persistence
├── App.jsx               — Root component
├── main.jsx              — Entry point
└── index.css             — Global styles
```

## 🤖 AI Integration

The AI Assistant uses **Google Gemini 2.0 Flash** and is pre-configured with your API key. It analyzes your real financial data to provide personalized advice.

## 💾 Data Storage

All data is stored locally in your browser via localStorage. Nothing is sent to external servers except AI queries.

## 🛠️ Tech Stack

- **React 18** + **Vite**
- **Tailwind CSS**
- **Recharts** for charts
- **Lucide React** for icons
- **Google Gemini API** for AI
