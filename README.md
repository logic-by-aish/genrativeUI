# FinAgent: Real-Time Financial AI Assistant

FinAgent is a sophisticated web application that combines the power of **Gemini 2.5 Flash** with **Alpha Vantage's** financial data to provide real-time stock market analysis and interactive visualizations.

## 🚀 Quick Start

### Prerequisites
- Node.js (v20+)
- Python (3.11+)
- Gemini API Key ([Get one here](https://aistudio.google.com/))
- Alpha Vantage API Key ([Get one here](https://www.alphavantage.co/support/#api-key))

### 1. Setup Backend
1. Navigate to the backend folder: `cd backend`
2. Create a `.env` file:
   ```env
   GEMINI_API_KEY=your_key_here
   ALPHAVANTAGE_API_KEY=your_key_here
   ```
3. Install dependencies: `pip install -r requirements.txt`
4. Run the server: `python main.py` (Starts on http://localhost:8000)

### 2. Setup Frontend
1. Open a new terminal in the root directory.
2. Install dependencies: `npm install`
3. Start the development server:
   ```powershell
   # Windows (PowerShell)
   $env:NEXT_PUBLIC_BACKEND_URL="http://localhost:8000"; npm run dev
   
   # Linux/Mac/Bash
   NEXT_PUBLIC_BACKEND_URL="http://localhost:8000" npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```text
genui/
├── app/                # Next.js App Router (Pages & Layout)
├── backend/            # Python FastAPI Server
│   ├── main.py         # API Endpoints & Middleware
│   ├── agent.py        # Gemini AI Logic & Financial Tools
│   └── .env            # Private API Keys
├── components/         # React Components
│   ├── ChatPanel.tsx   # Main Chat Interface
│   └── visualizations/ # Specialized Financial UI Components
├── lib/                # Shared Types & API Utilities
├── package.json        # Frontend Dependencies
└── requirements.txt    # Backend Dependencies
```

## 🛠 Features
- **Real-Time Data:** Fetches live stock quotes and company overviews.
- **AI-Powered Analysis:** Uses Gemini 2.5 Flash to interpret financial data.
- **Interactive Charts:** Visualizes stock trends using Recharts.
- **Streaming Responses:** Provides immediate AI feedback via Server-Sent Events (SSE).
