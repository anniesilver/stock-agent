# Stock Agent

A personal stock trade tracker built with React Native + Expo. Log your trades, track portfolio holdings, and monitor your ROI — all in one place.

## Features

- **Portfolio overview** — account value, total cost, overall ROI, and per-holding gain/loss
- **Trade history** — full log of all buys and sells, filterable by ticker
- **Add trades** — log a buy or sell with ticker, shares, price, date (calendar picker), fee, and notes
- **Persistent auth** — stay logged in across app restarts

## Tech Stack

- [Expo](https://expo.dev) (SDK 54, managed workflow)
- [React Navigation](https://reactnavigation.org) v7 — bottom tabs
- [Supabase](https://supabase.com) — auth + PostgreSQL database
- [Zustand](https://zustand-demo.pmnd.rs) — state management
- TypeScript

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/stock-agent.git
cd stock-agent
npm install
```

### 2. Set up environment variables

Create a `.env` file in the project root:

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Set up the database

Run `supabase_setup.sql` in your Supabase project's SQL Editor. This creates the `trades` table with row-level security.

### 4. Start the app

```bash
npx expo start
```

Scan the QR code with [Expo Go](https://expo.dev/go) on your phone.

## Project Structure

```
src/
├── components/       # HoldingRow, TradeCard, StatBadge
├── navigation/       # Bottom tab navigator
├── screens/          # Portfolio, Trades, AddTrade, Auth
├── services/         # Supabase client, trade API calls
├── stores/           # Zustand stores (auth, trades)
├── types/            # TypeScript interfaces
└── utils/            # Portfolio calculations, formatting
```

## How Portfolio Stats Work

- **Account value** — sum of (shares held × most recent trade price) per ticker
- **Cost basis** — weighted average buy price × shares held
- **ROI** — `(current value − cost basis) / cost basis × 100`
- All computed client-side from your trade history — no external price feed needed
