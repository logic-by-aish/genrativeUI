# Project Architecture & Logic: Beginner's Guide

This document explains how FinAgent works, starting from the smallest parts and moving to the core logic.

## 🧱 The Building Blocks (Components & Types)

### 1. `lib/types.ts` (The Blueprint)
This is where we define what "data" looks like. It ensures that when the backend sends a "stock price," the frontend knows exactly what properties (like `open`, `high`, `close`) to expect.

### 2. `components/visualizations/` (The UI Elements)
These are small, specialized pieces of the interface:
- **`CompanyCard.tsx`**: A neat box that shows a company's name, description, and key metrics like Market Cap.
- **`LineChart.tsx`**: Uses the `recharts` library to draw a line graph of stock prices over time.
- **`MetricCards.tsx`**: Small boxes for single numbers, like the current price or dividend yield.
- **`OHLCVTable.tsx`**: A clean table showing Open, High, Low, Close, and Volume for each day.

### 3. `components/visualizations/VisualizationRenderer.tsx` (The Switchboard)
This component is like a traffic controller. It looks at the "type" of data (e.g., `"line_chart"`) and decides which component from above should be used to display it.

---

## 🧠 The Brain (Backend Logic)

### 4. `backend/agent.py` (The AI Engine)
This is the most important file. It does three main things:
1. **Connects to Gemini**: It sets up the AI with a "System Prompt" that tells it to act like a financial assistant.
2. **Defines Tools**: We created Python functions like `get_stock_quote` and `get_company_overview`. These functions actually call the **Alpha Vantage API** to get real-time market data.
3. **Function Calling**: When you ask a question, Gemini decides which tool to use. For example, if you ask "How is Apple doing?", Gemini calls `get_stock_quote("AAPL")`, gets the real data, and then writes a response.

### 5. `backend/main.py` (The Gatekeeper)
This uses **FastAPI** to create a web server. It has one main job:
- It listens for messages from the frontend.
- It passes those messages to `agent.py`.
- It "streams" the response back to the frontend as it's being generated (so you don't have to wait for the whole answer to finish).

---

## 🔗 The Connection (Communication)

### 6. `lib/api.ts` (The Messenger)
This file handles the communication between the frontend (React) and the backend (Python). 
- It sends your message to the server.
- It listens for "chunks" of text.
- It looks for a special block called ` ```json_visualization ``` ` in the AI's response. If it finds one, it extracts that data to show the charts and tables.

### 7. `components/ChatPanel.tsx` (The Main Screen)
This is what you see. It manages the list of messages, the input box where you type, and handles the "loading" state while the AI is thinking.

---

## 🔄 How the Data Flows (Step-by-Step)

1. **User Types**: You ask "Show me Tesla's price history."
2. **Frontend Sends**: `ChatPanel.tsx` uses `api.ts` to send your message to the Python backend.
3. **AI Decides**: Gemini (in `agent.py`) sees your request and knows it needs price history. It automatically calls the `get_stock_timeseries("TSLA")` tool.
4. **Data Fetched**: The tool calls Alpha Vantage, gets the real numbers, and gives them back to Gemini.
5. **AI Formats**: Gemini writes a helpful sentence and then creates a `json_visualization` block containing the Tesla data.
6. **Frontend Renders**: `api.ts` sees the visualization data and `VisualizationRenderer.tsx` draws the chart on your screen.

**And that's it! A seamless flow from your question to real-time data and beautiful charts.**
