import { Message, VisualizationData } from './types';
import { GoogleGenAI } from '@google/genai';

export async function streamChat(
  message: string,
  sessionId: string,
  history: Message[],
  onUpdate: (text: string, visualization?: VisualizationData) => void
): Promise<void> {
  // Use relative URL by default to hit the Next.js API route in the preview environment.
  // When running via docker-compose, NEXT_PUBLIC_BACKEND_URL will point to the Python backend.
  let backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || '';
  
  // Force relative URL if we are in the browser on a non-localhost domain (like AI Studio preview)
  // but the env var is pointing to localhost.
  if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && backendUrl.includes('localhost')) {
    backendUrl = '';
  }
  
  if (backendUrl === '') {
    // Use Gemini API directly in the frontend for the preview environment
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY });
      
      const contents = history.map((msg: any) => ({
        role: msg.role === 'agent' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));
      
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const responseStream = await ai.models.generateContentStream({
        model: 'gemini-3-flash-preview',
        contents: contents,
        config: {
          systemInstruction: `You are FinAgent, a helpful financial research assistant. Provide conversational, concise, and professional answers. 
If the user asks for data, tables, charts, or company info, you MUST generate the appropriate data and append it to the VERY END of your response inside a special JSON block like this:

\`\`\`json_visualization
{
  "type": "line_chart",
  "title": "Chart Title",
  "data": [ ... ]
}
\`\`\`

Supported types and data formats:
- "line_chart": data is an array of objects with a "date" key and one or more keys for the lines (e.g., {"date": "2023-10-01", "AAPL": 150, "IBM": 140}). If comparing, include all entities as keys.
- "ohlcv_table": data is an array of objects: { date, open, high, low, close, volume, changePercent }.
- "metric_cards": data is an array: { label, value, isPrimary? }.
- "company_card": data is an object: { name, ticker, description, metrics: { "Market Cap": "...", "P/E Ratio": "..." } }.

Generate realistic mock data if you don't have real-time data. Make sure dates and numbers make sense. If comparing multiple entities, ensure the chart data includes keys for all entities so they render as multiple lines.`,
        }
      });

      let fullText = '';
      let displayMessage = '';
      let visualization: any = null;

      for await (const chunk of responseStream) {
        fullText += chunk.text;
        
        const vizMatch = fullText.match(/```json_visualization\s*([\s\S]*?)\s*```/);
        if (vizMatch) {
          displayMessage = fullText.replace(/```json_visualization\s*[\s\S]*?\s*```/, '').trim();
          try {
             visualization = JSON.parse(vizMatch[1]);
          } catch (e) {
             // JSON might be incomplete while streaming, ignore until it parses
          }
        } else if (fullText.includes('```json_visualization')) {
          displayMessage = fullText.split('```json_visualization')[0].trim();
        } else {
          displayMessage = fullText;
        }
        
        onUpdate(displayMessage, visualization);
      }
      return;
    } catch (error) {
      console.error("Gemini API Error:", error);
      onUpdate("I'm sorry, I encountered an error connecting to my AI brain. Please check the API key configuration.");
      return;
    }
  }

  try {
    const response = await fetch(`${backendUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        session_id: sessionId,
        history: history.map(m => ({ role: m.role, content: m.content }))
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';
    let latestVisualization: VisualizationData | undefined;
    let buffer = '';

    if (reader) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        // Keep the last incomplete line in the buffer
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (!dataStr || dataStr === '[DONE]') continue;
            
            try {
              const data = JSON.parse(dataStr);
              if (data.text) {
                fullText += data.text; 
              }
              if (data.visualization) {
                latestVisualization = data.visualization;
              }

              // Extract clean message and visualization from fullText if present
              let displayMessage = fullText;
              const vizMatch = fullText.match(/```json_visualization\s*([\s\S]*?)\s*```/);
              if (vizMatch) {
                displayMessage = fullText.replace(/```json_visualization\s*[\s\S]*?\s*```/, '').trim();
                try {
                  latestVisualization = JSON.parse(vizMatch[1]);
                } catch (e) {
                  // Incomplete JSON, ignore
                }
              } else if (fullText.includes('```json_visualization')) {
                displayMessage = fullText.split('```json_visualization')[0].trim();
              }

              onUpdate(displayMessage, latestVisualization);
            } catch (e) {
              console.error('Error parsing SSE data:', e, 'Data string:', dataStr);
            }
          }
        }
      }
    }
  } catch (error) {
    console.error('Chat stream error:', error);
    onUpdate('Sorry, there was an error connecting to the agent.');
  }
}
