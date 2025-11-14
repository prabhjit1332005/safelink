import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AchievementToastProps {
  title: string;
  description: string;
  xpGained: number;
  onClose: () => void;
}

export function AchievementToast({ title, description, xpGained, onClose }: AchievementToastProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    const autoClose = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 300);
    }, 5000);

    return () => {
      clearTimeout(timer);
      clearTimeout(autoClose);
    };
  }, [onClose]);

  return (
    <div
      className={`fixed top-20 right-4 z-50 transition-all duration-300 ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-full opacity-0"
      }`}
      data-testid="achievement-toast"
    >
      <Card className="w-80 p-4 bg-card border-card-border shadow-xl">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg animate-confetti">
            <Trophy className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-foreground mb-1">{title}</h3>
            <p className="text-xs text-muted-foreground mb-2">{description}</p>
            <Badge variant="secondary" className="text-xs font-mono">
              +{xpGained} XP
            </Badge>
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={() => {
              setIsVisible(false);
              setTimeout(onClose, 300);
            }}
            className="w-6 h-6"
            data-testid="button-close-toast"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
