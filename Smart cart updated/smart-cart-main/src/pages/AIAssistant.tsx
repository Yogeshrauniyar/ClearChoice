import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AIQuickActions } from "@/components/AIQuickActions";
import { 
  Send, 
  Sparkles, 
  Loader2,
  User,
  AlertCircle,
  ShoppingCart
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import { useCart } from "@/contexts/CartContext";
import { products, searchProducts, getBestPrice } from "@/lib/mockData";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat`;

// Interface for extracted product information
interface ExtractedProduct {
  name: string;
  quantity?: string;
  price?: number;
  platform?: "blinkit" | "zepto" | "instamart";
}

// Function to extract structured product information from AI response
function extractProductsFromResponse(content: string): ExtractedProduct[] {
  const extractedProducts: ExtractedProduct[] = [];
  const lines = content.split('\n');
  
  // More comprehensive patterns to catch various formats
  const patterns = [
    // Pattern 1: "• Product Name 500g - ₹185 on Zepto"
    /[-•]\s*([A-Z][a-zA-Z\s&()]+?)\s+(\d+[kgLmlpcs]+)\s*[-–]?\s*₹(\d+)\s*(?:on|from)?\s*(Blinkit|Zepto|Instamart)?/gi,
    // Pattern 2: "Product Name (500g) - ₹185 on Zepto"
    /([A-Z][a-zA-Z\s&()]+?)\s*\((\d+[kgLmlpcs]+)\)\s*[-–]?\s*₹(\d+)\s*(?:on|from)?\s*(Blinkit|Zepto|Instamart)?/gi,
    // Pattern 3: "Product Name 500g from Zepto at ₹85"
    /([A-Z][a-zA-Z\s&()]+?)\s+(\d+[kgLmlpcs]+)\s+(?:from|on)\s+(Blinkit|Zepto|Instamart)\s+(?:at|for)?\s*₹(\d+)/gi,
    // Pattern 4: "Product Name from Zepto at ₹85"
    /([A-Z][a-zA-Z\s&()]+?)\s+(?:from|on)\s+(Blinkit|Zepto|Instamart)\s+(?:at|for)?\s*₹(\d+)/gi,
    // Pattern 5: "Product Name - ₹100" (simpler format)
    /([A-Z][a-zA-Z\s&()]+?)\s*[-–]\s*₹(\d+)/gi,
  ];
  
  for (const line of lines) {
    // Skip lines that are clearly not product lists
    if (line.match(/^(Want me|Which|Sorry|However|For|Here|Total:|Want|Try)/i)) {
      continue;
    }
    
    for (const pattern of patterns) {
      const matches = line.matchAll(pattern);
      for (const match of matches) {
        let productName = match[1]?.trim();
        const quantity = match[2]?.trim();
        const price = match[3] ? parseInt(match[3]) : undefined;
        const platform = match[4]?.toLowerCase() as "blinkit" | "zepto" | "instamart" | undefined;
        
        if (productName && productName.length > 3) {
          // Clean up product name
          productName = productName
            .replace(/\s*\(?\d+[kgLmlpcs]+\)?\s*/g, '')
            .replace(/\s*[-–]?\s*₹.*$/g, '')
            .replace(/\s*(from|on|at|for)\s+(Blinkit|Zepto|Instamart).*$/gi, '')
            .trim();
          
          // Skip if it's too short or looks like a sentence
          if (productName.length > 3 && productName.length < 60 && 
              !productName.match(/^(For|Here|Total|Want|Try|However|Which|Sorry)/i)) {
            extractedProducts.push({
              name: productName,
              quantity,
              price,
              platform,
            });
          }
        }
      }
    }
  }
  
  // Remove duplicates based on name
  const uniqueProducts = extractedProducts.filter((product, index, self) =>
    index === self.findIndex((p) => p.name.toLowerCase() === product.name.toLowerCase())
  );
  
  return uniqueProducts;
}

// Function to match extracted products to actual catalog products
function matchProductsToCatalog(extractedProducts: ExtractedProduct[]): typeof products {
  const matchedProducts: typeof products = [];
  
  for (const extracted of extractedProducts) {
    // Try exact match first
    let results = searchProducts(extracted.name);
    
    // If no exact match, try partial matching
    if (results.length === 0) {
      // Remove common words and try again
      const cleanedName = extracted.name
        .replace(/\b(and|or|the|a|an|for|with|from|on|at)\b/gi, '')
        .trim();
      results = searchProducts(cleanedName);
    }
    
    // If still no match, try matching individual words
    if (results.length === 0 && extracted.name.split(' ').length > 1) {
      const words = extracted.name.split(' ').filter(w => w.length > 3);
      for (const word of words) {
        const wordResults = searchProducts(word);
        if (wordResults.length > 0) {
          results = wordResults;
          break;
        }
      }
    }
    
    if (results.length > 0) {
      // Prefer product with matching unit if quantity is specified
      if (extracted.quantity) {
        const unitMatch = results.find(p => 
          p.unit.toLowerCase().includes(extracted.quantity!.toLowerCase()) ||
          extracted.quantity!.toLowerCase().includes(p.unit.toLowerCase())
        );
        if (unitMatch) {
          matchedProducts.push(unitMatch);
          continue;
        }
      }
      // Otherwise take the first match
      matchedProducts.push(results[0]);
    }
  }
  
  return matchedProducts;
}

export default function AIAssistant() {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle initial prompt from URL
  useEffect(() => {
    const prompt = searchParams.get("prompt");
    if (prompt && messages.length === 0) {
      handleSendMessage(prompt);
    }
  }, [searchParams]);

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText.trim(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    let assistantContent = "";
    
    const upsertAssistant = (nextChunk: string) => {
      assistantContent += nextChunk;
      setMessages(prev => {
        const last = prev[prev.length - 1];
        if (last?.role === "assistant") {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantContent } : m));
        }
        return [...prev, { id: Date.now().toString(), role: "assistant", content: assistantContent }];
      });
    };

    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ 
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        }),
      });

      if (!resp.ok || !resp.body) {
        if (resp.status === 429) {
          toast.error("Rate limit exceeded. Please try again in a moment.");
        } else if (resp.status === 402) {
          toast.error("AI usage limit reached. Please try again later.");
        } else {
          toast.error("Failed to get AI response. Please try again.");
        }
        setIsLoading(false);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let streamDone = false;

      while (!streamDone) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, newlineIndex);
          textBuffer = textBuffer.slice(newlineIndex + 1);

          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;

          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") {
            streamDone = true;
            break;
          }

          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }

      // Final flush
      if (textBuffer.trim()) {
        for (let raw of textBuffer.split("\n")) {
          if (!raw) continue;
          if (raw.endsWith("\r")) raw = raw.slice(0, -1);
          if (raw.startsWith(":") || raw.trim() === "") continue;
          if (!raw.startsWith("data: ")) continue;
          const jsonStr = raw.slice(6).trim();
          if (jsonStr === "[DONE]") continue;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content as string | undefined;
            if (content) upsertAssistant(content);
          } catch { /* ignore */ }
        }
      }
    } catch (error) {
      console.error("Chat error:", error);
      toast.error("Failed to connect to AI. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(input);
  };

  const handlePromptClick = (prompt: string) => {
    handleSendMessage(prompt);
  };

  return (
    <AppLayout>
      <div className="container flex h-[calc(100vh-160px)] flex-col px-4 py-4 md:h-[calc(100vh-120px)]">
        {/* Header */}
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Sparkles className="h-5 w-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">AI Assistant</h1>
              <p className="text-sm text-muted-foreground">
                Ask anything about shopping, prices, or meal planning
              </p>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 pb-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="mb-6 rounded-2xl bg-primary/10 p-4">
                <Sparkles className="h-10 w-10 text-primary" />
              </div>
              <h2 className="mb-2 text-lg font-semibold text-foreground">
                What would you like to shop for?
              </h2>
              <p className="mb-6 text-sm text-muted-foreground max-w-xs">
                Ask me anything about products, prices, or let me build a shopping basket for your goals
              </p>
              
              <AIQuickActions onSelectPrompt={handlePromptClick} compact />
              
              <div className="mt-6 text-xs text-muted-foreground max-w-sm">
                <p>Try asking:</p>
                <ul className="mt-2 space-y-1">
                  <li>• "Find me basmati rice under ₹100"</li>
                  <li>• "What's the cheapest 5kg rice option?"</li>
                  <li>• "Compare butter prices across platforms"</li>
                </ul>
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex gap-3",
                  message.role === "user" ? "justify-end" : "justify-start"
                )}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary">
                    <Sparkles className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}
                
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-4 py-3",
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-card border border-border"
                  )}
                >
                  {message.role === "user" ? (
                    <p className="whitespace-pre-wrap text-sm">{message.content}</p>
                  ) : (
                    <div className="space-y-3">
                      <div className="prose prose-sm max-w-none dark:prose-invert">
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
                            ul: ({ children }) => <ul className="list-disc list-inside mb-2 space-y-1">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal list-inside mb-2 space-y-1">{children}</ol>,
                            li: ({ children }) => <li className="text-sm">{children}</li>,
                          }}
                        >
                          {message.content}
                        </ReactMarkdown>
                      </div>
                      
                      {/* Add All to Cart Button - Only show for actionable shopping lists */}
                      {(() => {
                        // Skip for clearly conversational replies (greetings, questions, etc.)
                        const isConversational = message.content.match(
                          /^(Hi|Hello|Hey|Thanks|Thank you|Sure|Yes|No|How|What|Why|When|Where|Can you|Could you|Would you|I want|I need|I'm looking)/i
                        ) && !message.content.match(/₹\d+|[-•]\s*[A-Z]/);
                        
                        if (isConversational) {
                          return null;
                        }
                        
                        // Extract products from the response
                        const extractedProducts = extractProductsFromResponse(message.content);
                        const matchedProducts = matchProductsToCatalog(extractedProducts);
                        
                        // Only show button if we successfully matched products
                        // This ensures we only show for actionable shopping lists
                        if (matchedProducts.length > 0) {
                          return (
                            <Button
                              size="sm"
                              variant="outline"
                              className="mt-3 w-full sm:w-auto"
                              onClick={() => {
                                let addedCount = 0;
                                matchedProducts.forEach(product => {
                                  addToCart(product);
                                  addedCount++;
                                });
                                toast.success(`Added ${addedCount} item${addedCount !== 1 ? 's' : ''} to cart!`);
                              }}
                            >
                              <ShoppingCart className="mr-2 h-4 w-4" />
                              Add All to Cart ({matchedProducts.length})
                            </Button>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  )}
                </div>
                
                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))
          )}
          
          {isLoading && messages[messages.length - 1]?.role === "user" && (
            <div className="flex gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary">
                <Sparkles className="h-4 w-4 text-primary-foreground" />
              </div>
              <div className="rounded-2xl border border-border bg-card px-4 py-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Finding the best deals...
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="flex gap-2 pt-4 border-t border-border">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about products, prices, or shopping goals..."
            className="flex-1"
            disabled={isLoading}
          />
          <Button type="submit" variant="hero" disabled={!input.trim() || isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </AppLayout>
  );
}
