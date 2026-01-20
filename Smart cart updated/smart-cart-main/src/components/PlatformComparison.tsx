import { useCart } from "@/contexts/CartContext";
import { calculateCartTotal, platforms, Platform, getCartSavings } from "@/lib/mockData";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingDown, Package, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlatformComparisonProps {
  selectedPlatform: Platform | null;
  onSelectPlatform: (platform: Platform) => void;
}

export function PlatformComparison({ selectedPlatform, onSelectPlatform }: PlatformComparisonProps) {
  const { cart } = useCart();

  if (cart.length === 0) {
    return null;
  }

  const { bestPlatform, savings } = getCartSavings(cart);

  const platformData = (Object.keys(platforms) as Platform[]).map((platform) => ({
    ...platforms[platform],
    total: calculateCartTotal(cart, platform) + platforms[platform].deliveryFee,
    isBest: platform === bestPlatform,
  }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">Platform Comparison</h2>
        {savings > 0 && (
          <Badge className="gap-1 bg-success text-success-foreground">
            <TrendingDown className="h-3 w-3" />
            Save ₹{savings}
          </Badge>
        )}
      </div>

      <div className="grid gap-3">
        {platformData
          .sort((a, b) => a.total - b.total)
          .map((platform, index) => {
            const isSelected = selectedPlatform === platform.id;
            return (
              <Card
                key={platform.id}
                className={cn(
                  "relative overflow-hidden p-4 transition-all cursor-pointer",
                  "hover:border-primary/50",
                  platform.isBest
                    ? "border-2 border-success bg-success/5 shadow-md"
                    : "border border-border",
                  isSelected && "border-2 border-primary bg-primary/5 shadow-md"
                )}
                onClick={() => onSelectPlatform(platform.id)}
              >
                {platform.isBest && (
                  <div className="absolute right-0 top-0 rounded-bl-lg bg-success px-2 py-1">
                    <Trophy className="h-4 w-4 text-success-foreground" />
                  </div>
                )}

                {isSelected && (
                  <div className="absolute right-0 top-0 rounded-bl-lg bg-primary px-2 py-1">
                    <Check className="h-4 w-4 text-primary-foreground" />
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-10 w-10 items-center justify-center rounded-xl text-lg font-bold",
                        isSelected
                          ? "bg-primary text-primary-foreground"
                          : platform.isBest
                          ? "bg-success text-success-foreground"
                          : "bg-muted text-muted-foreground"
                      )}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{platform.name}</p>
                      <p className="text-xs text-muted-foreground">
                        +₹{platform.deliveryFee} delivery
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={cn(
                      "text-xl font-bold",
                      isSelected ? "text-primary" : platform.isBest ? "text-success" : "text-foreground"
                    )}>
                      ₹{platform.total}
                    </p>
                    {platform.isBest && !isSelected && (
                      <p className="text-xs font-medium text-success">Best Price</p>
                    )}
                    {isSelected && (
                      <p className="text-xs font-medium text-primary">Selected</p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
      </div>

      <Card className="border-dashed bg-muted/50 p-4">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Package className="h-5 w-5" />
          <p>
            <span className="font-medium text-foreground">{cart.length} items</span> in your cart • 
            Prices include delivery fees
          </p>
        </div>
      </Card>
    </div>
  );
}
