import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AppLayout } from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { platforms, Platform } from "@/lib/mockData";
import { ShoppingBag, ExternalLink, Info, ArrowLeft } from "lucide-react";

interface SavedCartItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  unit: string;
}

interface SavedCartData {
  items: SavedCartItem[];
  platform: Platform;
  platformName: string;
  total: number;
  timestamp: string;
}

export default function CartSummary() {
  const [cartData, setCartData] = useState<SavedCartData | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("clearchoice_cart");
    if (saved) {
      try {
        setCartData(JSON.parse(saved));
      } catch (error) {
        console.error("Failed to parse saved cart:", error);
      }
    }
  }, []);

  const getSearchUrl = (itemName: string, platform: Platform): string => {
    const encodedName = encodeURIComponent(itemName);
    const searchUrls: Record<Platform, string> = {
      blinkit: `https://www.blinkit.com/s/?q=${encodedName}`,
      zepto: `https://www.zeptonow.com/search?q=${encodedName}`,
      instamart: `https://www.swiggy.com/instamart/search?q=${encodedName}`,
    };
    return searchUrls[platform];
  };

  if (!cartData) {
    return (
      <AppLayout>
        <div className="container flex flex-col items-center justify-center px-4 py-16 text-center">
          <div className="mb-4 rounded-full bg-muted p-6">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-foreground">No saved cart found</h2>
          <p className="mb-6 text-muted-foreground">
            Your cart summary will appear here after you click "Buy on {platform}"
          </p>
          <Button asChild variant="hero">
            <Link to="/cart">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cart
            </Link>
          </Button>
        </div>
      </AppLayout>
    );
  }

  const subtotal = cartData.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <AppLayout>
      <div className="container px-4 py-6">
        <div className="mb-6">
          <Button asChild variant="ghost" size="sm" className="mb-4">
            <Link to="/cart">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Cart
            </Link>
          </Button>
          <h1 className="text-2xl font-bold text-foreground">Cart Summary</h1>
          <p className="text-muted-foreground">
            Platform: {cartData.platformName}
          </p>
        </div>

        <Alert className="mb-6">
          <Info className="h-4 w-4" />
          <AlertDescription>
            Due to platform limitations, items cannot be automatically added to your cart. 
            Please use the "Search on {cartData.platformName}" buttons below to find and add each item manually.
          </AlertDescription>
        </Alert>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Cart Items */}
          <div className="space-y-3">
            <h2 className="font-semibold text-foreground">Items ({cartData.items.length})</h2>
            {cartData.items.map((item, index) => (
              <Card key={index} className="p-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">
                        {item.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {item.unit}
                      </p>
                      <p className="text-sm font-medium text-foreground mt-1">
                        Quantity: {item.quantity} × ₹{item.price} = ₹{item.price * item.quantity}
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      window.open(getSearchUrl(item.name, cartData.platform), "_blank");
                    }}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Search on {cartData.platformName}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <div className="space-y-4">
            <Card className="p-6">
              <h2 className="mb-4 text-lg font-semibold text-foreground">Order Summary</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{subtotal}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Delivery Fee</span>
                  <span className="font-medium">
                    ₹{platforms[cartData.platform].deliveryFee}
                  </span>
                </div>
                
                <div className="border-t border-border pt-3">
                  <div className="flex justify-between">
                    <span className="font-semibold text-foreground">Total</span>
                    <span className="text-xl font-bold text-foreground">
                      ₹{cartData.total}
                    </span>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="border-dashed bg-muted/50 p-4">
              <div className="text-sm text-muted-foreground">
                <p className="mb-2">
                  <span className="font-medium text-foreground">{cartData.items.length} items</span> to add on {cartData.platformName}
                </p>
                <p className="text-xs">
                  Saved on {new Date(cartData.timestamp).toLocaleString()}
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
