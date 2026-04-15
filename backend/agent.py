import os
import json
import asyncio
from typing import AsyncGenerator, List, Dict, Any
from google import genai
from google.genai import types
import httpx
import re
from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
ALPHAVANTAGE_API_KEY = os.getenv("ALPHAVANTAGE_API_KEY")

client = genai.Client(api_key=GEMINI_API_KEY)

def get_company_overview(symbol: str) -> Dict[str, Any]:
    """Get company information, financial ratios, and other key metrics for a given ticker symbol."""
    url = f"https://www.alphavantage.co/query?function=OVERVIEW&symbol={symbol}&apikey={ALPHAVANTAGE_API_KEY}"
    with httpx.Client() as client:
        response = client.get(url)
        return response.json()

def get_stock_quote(symbol: str) -> Dict[str, Any]:
    """Get real-time stock price and quote for a given ticker symbol."""
    url = f"https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol={symbol}&apikey={ALPHAVANTAGE_API_KEY}"
    with httpx.Client() as client:
        response = client.get(url)
        return response.json()

def get_stock_timeseries(symbol: str) -> Dict[str, Any]:
    """Get daily stock price history (OHLCV) for a given ticker symbol."""
    url = f"https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={symbol}&apikey={ALPHAVANTAGE_API_KEY}"
    with httpx.Client() as client:
        response = client.get(url)
        data = response.json()
        
        # Check for error or rate limit
        if "Time Series (Daily)" not in data:
            return data
            
        # Format for our components (last 20 days)
        timeseries = data["Time Series (Daily)"]
        dates = sorted(timeseries.keys(), reverse=True)[:20]
        
        formatted_data = []
        for date in reversed(dates):
            day = timeseries[date]
            # Calculate a mock change percent if not provided by API in this endpoint
            formatted_data.append({
                "date": date,
                "open": float(day["1. open"]),
                "high": float(day["2. high"]),
                "low": float(day["3. low"]),
                "close": float(day["4. close"]),
                "volume": int(day["5. volume"]),
                "changePercent": 0.0 # Placeholder
            })
        
        # Calculate changePercent for the table
        for i in range(1, len(formatted_data)):
            prev_close = formatted_data[i-1]["close"]
            curr_close = formatted_data[i]["close"]
            formatted_data[i]["changePercent"] = ((curr_close - prev_close) / prev_close) * 100
            
        return {"data": formatted_data}

def get_ticker_search(keywords: str) -> Dict[str, Any]:
    """Search for ticker symbols and company names based on keywords."""
    url = f"https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords={keywords}&apikey={ALPHAVANTAGE_API_KEY}"
    with httpx.Client() as client:
        response = client.get(url)
        return response.json()

def get_top_gainers_losers() -> Dict[str, Any]:
    """Get top gainers, losers, and most active stocks in the US market."""
    url = f"https://www.alphavantage.co/query?function=TOP_GAINERS_LOSERS&apikey={ALPHAVANTAGE_API_KEY}"
    with httpx.Client() as client:
        response = client.get(url)
        return response.json()

# Tool definitions for Gemini
tools = [
    get_company_overview,
    get_stock_quote,
    get_stock_timeseries,
    get_ticker_search,
    get_top_gainers_losers
]

async def process_chat(message: str, session_id: str, history: List[Dict[str, Any]]) -> AsyncGenerator[str, None]:
    system_prompt = """
    You are a financial research assistant with access to real-time Alpha Vantage data.
    
    CRITICAL INSTRUCTION: You MUST use the provided tools to fetch real-time financial data. 
    DO NOT generate mock data or make up financial metrics. 
    If a tool returns no data or an error (like a rate limit message), explain this to the user.
    
    When you retrieve financial data, you MUST include a visualization object at the VERY END of your response wrapped in a special code block:
    
    ```json_visualization
    {
      "type": "ohlcv_table" | "metric_cards" | "line_chart" | "company_card",
      "title": "Title of the visualization",
      "data": <the actual data from the tool, formatted for the component>
    }
    ```

    Data Formats for components:
    - company_card: { "name": str, "ticker": str, "description": str, "metrics": { "Sector": str, "Industry": str, "Market Cap": str, "PE Ratio": str, "Dividend Yield": str } }
      (Map data from get_company_overview)
      
    - metric_cards: [ { "label": str, "value": str, "isPrimary": bool } ]
      (Map data from get_stock_quote or top gainers/losers)
      
    - line_chart: [ { "date": str, "price": float } ]
      (Map from get_stock_timeseries, use "close" as "price")
      
    - ohlcv_table: [ { "date": str, "open": float, "high": float, "low": float, "close": float, "volume": int, "changePercent": float } ]
      (Map from get_stock_timeseries)

    Provide a helpful analysis of the real data before the visualization block.
    """

    # Convert history format
    contents = []
    for msg in history:
        role = "model" if msg["role"] == "agent" else "user"
        contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg["content"])]))
    
    contents.append(types.Content(role="user", parts=[types.Part.from_text(text=message)]))

    # Configuration for the chat
    config = types.GenerateContentConfig(
        system_instruction=system_prompt,
        tools=tools,
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=False)
    )

    try:
        # We'll use generate_content with streaming
        response_stream = client.models.generate_content_stream(
            model="gemini-2.5-flash",
            contents=contents,
            config=config
        )

        full_text = ""

        for chunk in response_stream:
            if chunk.text:
                full_text += chunk.text
                yield f"data: {json.dumps({'text': chunk.text})}\n\n"

        # Look for the visualization tag at the end
        viz_match = re.search(r'```json_visualization\s*([\s\S]*?)\s*```', full_text)
        if viz_match:
            try:
                viz_data = json.loads(viz_match.group(1))
                yield f"data: {json.dumps({'text': '', 'visualization': viz_data})}\n\n"
            except Exception as e:
                print(f"Error parsing visualization JSON: {e}")

    except Exception as e:
        yield f"data: {json.dumps({'text': f'Error: {str(e)}'})}\n\n"
