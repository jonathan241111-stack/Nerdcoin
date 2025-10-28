import OpenAI from 'openai';
import type { ChatCompletionMessageParam } from 'openai/resources';

const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  baseURL: "https://api.deepseek.com/v1",
  dangerouslyAllowBrowser: true
});

export async function getChatResponse(
  message: string,
  history: ChatCompletionMessageParam[]
): Promise<string> {
  try {
    if (!message.trim()) {
      throw new Error('Message cannot be empty');
    }

    // Check for API key and provide mock response if missing
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
    if (!apiKey || apiKey === 'sk-ef6173680d284025909329c0d932b95c') {
      console.warn('Using mock AI response - API key not properly configured');
      return generateMockResponse(message);
    }

    console.log('Sending chat request with message:', message);

    const completion = await openai.chat.completions.create({
      messages: [
        {
          role: 'system',
          content: `You are an experienced cryptocurrency trading assistant.
          You help users with:
          - Technical analysis explanation
          - Trading strategies
          - Risk management
          - Market analysis
          - Price predictions (with disclaimers)

          Important rules:
          - Always give clear, practical advice
          - Explain complex terms
          - Warn about risks
          - Be honest about uncertainties
          - Use English language
          - Keep answers concise but informative`
        },
        ...history,
        { role: 'user', content: message }
      ],
      model: "deepseek-chat",
      temperature: 0.7,
      max_tokens: 1000
    });

    const response = completion.choices[0]?.message?.content;
    
    if (!response) {
      throw new Error('No response received from AI');
    }

    return response;
  } catch (error) {
    console.error('Error in chat response:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('402') || error.message.includes('insufficient_balance')) {
        throw new Error('The AI service is currently unavailable due to insufficient credits. Please try again later.');
      } else if (error.message.includes('API key')) {
        throw new Error('The AI service is currently unavailable. Check the API key configuration.');
      } else if (error.message.includes('network')) {
        throw new Error('Cannot connect to the AI service. Check your internet connection.');
      }
    }
    
    throw new Error('An error occurred while generating a response. Please try again later.');
  }
}

// Generate mock responses for when the API is unavailable
function generateMockResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('price') || lowerMessage.includes('rate') || lowerMessage.includes('cost')) {
    return "The current price trend shows a consolidation pattern. Technical indicators like RSI and MACD suggest we may expect a breakout in the coming days. Watch important support and resistance levels for trading signals.";
  }
  
  if (lowerMessage.includes('buy') || lowerMessage.includes('sell') || lowerMessage.includes('invest')) {
    return "I cannot give direct investment advice, but general principles for crypto trading are: diversify your portfolio, use stop-loss orders, only invest what you can afford to lose, and always do your own research (DYOR). Technical analysis can help identify potential entry and exit points.";
  }
  
  if (lowerMessage.includes('rsi') || lowerMessage.includes('macd') || lowerMessage.includes('indicator')) {
    return "RSI (Relative Strength Index) measures overbought/oversold conditions. Values above 70 suggest overbought, below 30 oversold. MACD (Moving Average Convergence Divergence) shows momentum and trend direction. A positive crossover is often bullish, negative crossover bearish. Bollinger Bands show volatility and possible breakout points.";
  }
  
  if (lowerMessage.includes('risk') || lowerMessage.includes('loss')) {
    return "Risk management is essential in crypto trading. Use stop-loss orders (5-15% below purchase price), diversify your portfolio, and follow the 1-5% rule: don't risk more than 1-5% of your capital per trade. Keeping emotions out of trading is also crucial for long-term success.";
  }
  
  // Default response
  return "As a crypto trading assistant, I can help you with technical analysis, trading strategies, risk management, and market trends. What specifically would you like to know about cryptocurrency trading?";
}