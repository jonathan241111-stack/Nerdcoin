import { getChatResponse } from '@/lib/chat-service';
import type { ChatCompletionMessageParam } from 'openai/resources/chat';

interface ChatRequest {
  message: string;
  history: ChatCompletionMessageParam[];
}

export async function handler(req: Request) {
  // Log incoming request
  console.log('Received chat request:', {
    method: req.method,
    headers: Object.fromEntries(req.headers.entries())
  });

  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      }
    });
  }

  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  try {
    const body = await req.json() as ChatRequest;
    console.log('Processing chat request with message:', body.message);

    const response = await getChatResponse(body.message, body.history);
    console.log('Generated response:', response);
    
    return new Response(JSON.stringify({ response }), {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    
    // Return a more specific error message
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return new Response(
          JSON.stringify({ 
            error: 'De AI service is momenteel niet beschikbaar. Controleer de API key configuratie.',
            details: error.message
          }), {
            status: 500,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      } else if (error.message.includes('network')) {
        return new Response(
          JSON.stringify({ 
            error: 'Kan geen verbinding maken met de AI service. Controleer je internetverbinding.',
            details: error.message
          }), {
            status: 500,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      }
    }
    
    return new Response(
      JSON.stringify({ 
        error: 'Er is een fout opgetreden bij het verwerken van je vraag',
        details: error instanceof Error ? error.message : 'Unknown error'
      }), {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        },
      }
    );
  }
}