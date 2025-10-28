import { useState, useRef, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Send, Bot, User, Loader2, X } from 'lucide-react';
import { getChatResponse } from '../lib/chat-service';
import { useCrypto } from '../context/CryptoContext';

interface Message {
  role: 'assistant' | 'user';
  content: string;
  timestamp: string;
}

interface AIChatInterfaceProps {
  onClose?: () => void;
}

export function AIChatInterface({ onClose }: AIChatInterfaceProps) {
  const { cryptoSymbol, selectedMarket } = useCrypto();
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: `Hallo! Ik ben je AI trading assistent. Je hebt momenteel ${selectedMarket || 'geen munt'} geselecteerd. Hoe kan ik je helpen met je crypto trading analyse?`,
    timestamp: new Date().toLocaleTimeString()
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
    if (!isLoading) {
      inputRef.current?.focus();
    }
  }, [messages, isLoading]);

  // Update initial message when selected market changes
  useEffect(() => {
    setMessages([{
      role: 'assistant',
      content: `Hallo! Ik ben je AI trading assistent. Je hebt momenteel ${selectedMarket || 'geen munt'} geselecteerd. Hoe kan ik je helpen met je crypto trading analyse?`,
      timestamp: new Date().toLocaleTimeString()
    }]);
  }, [selectedMarket]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toLocaleTimeString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await getChatResponse(
        input.trim(),
        [
          {
            role: 'system',
            content: `De gebruiker heeft momenteel ${selectedMarket} geselecteerd voor analyse. Gebruik deze context in je antwoorden.`
          },
          ...messages.map(m => ({
            role: m.role,
            content: m.content
          }))
        ]
      );
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toLocaleTimeString()
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setError(error instanceof Error ? error.message : 'Er is een onverwachte fout opgetreden');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-semibold">AI Trading Assistant</h2>
          {selectedMarket && (
            <span className="text-sm text-gray-500">({selectedMarket})</span>
          )}
        </div>
        {onClose && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-2 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <Bot className="h-6 w-6 text-blue-500 flex-shrink-0" />
            )}
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                message.role === 'user'
                  ? 'bg-blue-500 text-white dark:bg-blue-600'
                  : 'bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100'
              }`}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              <span className="text-xs opacity-70 mt-1 block">
                {message.timestamp}
              </span>
            </div>
            {message.role === 'user' && (
              <User className="h-6 w-6 text-blue-500 flex-shrink-0" />
            )}
          </div>
        ))}
        {error && (
          <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
            ⚠️ {error}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            ref={inputRef}
            type="text"
            placeholder="Stel een vraag over crypto trading..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1"
          />
          <Button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="bg-blue-500 hover:bg-blue-600"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}