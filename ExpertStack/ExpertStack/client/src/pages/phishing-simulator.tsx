import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import {
  Target,
  Mail,
  Shield,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronRight,
  HelpCircle,
} from "lucide-react";

export default function PhishingSimulator() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [currentEmailIndex, setCurrentEmailIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [stats, setStats] = useState({ correct: 0, total: 0 });

  const { data: simulations, isLoading } = useQuery({
    queryKey: ["/api/phishing/simulations"],
    enabled: isAuthenticated,
  });

  const submitAttemptMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/phishing/attempt", data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setStats(prev => ({
        correct: prev.correct + (data.isCorrect ? 1 : 0),
        total: prev.total + 1,
      }));
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      }
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-5xl mx-auto">
          <Skeleton className="w-full h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!simulations || simulations.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground">
            No phishing simulations available yet.
          </p>
        </div>
      </div>
    );
  }

  const currentEmail = simulations[currentEmailIndex];

  const handleSubmit = (choice: string) => {
    setSelectedChoice(choice);
    setShowResult(true);

    const isCorrect =
      (choice === "phishing" && currentEmail.isPhishing) ||
      (choice === "safe" && !currentEmail.isPhishing);

    submitAttemptMutation.mutate({
      simulationId: currentEmail.id,
      userChoice: choice,
      isCorrect,
    });
  };

  const handleNext = () => {
    if (currentEmailIndex < simulations.length - 1) {
      setCurrentEmailIndex(prev => prev + 1);
      setSelectedChoice(null);
      setShowResult(false);
    } else {
      toast({
        title: "All Done!",
        description: `You completed all simulations! Accuracy: ${Math.round((stats.correct / stats.total) * 100)}%`,
      });
    }
  };

  const handleReset = () => {
    setCurrentEmailIndex(0);
    setSelectedChoice(null);
    setShowResult(false);
    setStats({ correct: 0, total: 0 });
  };

  const getDifficultyBadge = (difficulty: number) => {
    const levels = ["Easy", "Medium", "Hard"];
    const colors = ["bg-green-500", "bg-orange-500", "bg-red-500"];
    return (
      <Badge className={`${colors[difficulty - 1]} text-white`}>
        {levels[difficulty - 1]}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground">
                Phishing Simulator
              </h1>
              <p className="text-muted-foreground">
                Practice identifying phishing attempts
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold font-mono text-foreground">
                {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">Accuracy</p>
            </div>
            <div className="w-px h-12 bg-border"></div>
            <div className="text-right">
              <div className="text-2xl font-bold font-mono text-foreground">
                {currentEmailIndex + 1}/{simulations.length}
              </div>
              <p className="text-xs text-muted-foreground">Progress</p>
            </div>
          </div>
        </div>

        {/* Email Interface */}
        <Card className="border-card-border">
          <CardHeader className="border-b border-card-border bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <h3 className="font-semibold text-foreground">Inbox</h3>
                  <p className="text-xs text-muted-foreground">
                    Is this email safe or phishing?
                  </p>
                </div>
              </div>
              {getDifficultyBadge(currentEmail.difficulty)}
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            {/* Email Header */}
            <div className="space-y-3 p-4 rounded-lg bg-muted/50">
              <div className="grid grid-cols-1 gap-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground font-medium min-w-[80px]">From:</span>
                  <div className="flex-1">
                    <p className="text-foreground font-medium">{currentEmail.sender}</p>
                    <p className="text-muted-foreground font-mono text-xs">
                      {currentEmail.senderEmail}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-muted-foreground font-medium min-w-[80px]">Subject:</span>
                  <p className="text-foreground font-semibold flex-1">
                    {currentEmail.subject}
                  </p>
                </div>
              </div>
            </div>

            {/* Email Body */}
            <div className="p-6 rounded-lg border border-border bg-background min-h-[200px]">
              <div className="prose prose-sm max-w-none">
                <p className="text-foreground whitespace-pre-line leading-relaxed">
                  {currentEmail.body}
                </p>
              </div>
            </div>

            {/* Decision Buttons */}
            {!showResult ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
                <Button
                  variant="outline"
                  onClick={() => handleSubmit("safe")}
                  className="h-auto py-4 flex-col gap-2 hover-elevate"
                  data-testid="button-safe"
                >
                  <Shield className="w-6 h-6 text-green-600 dark:text-green-400" />
                  <span className="font-semibold">Safe</span>
                  <span className="text-xs text-muted-foreground">This email is legitimate</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSubmit("unsure")}
                  className="h-auto py-4 flex-col gap-2 hover-elevate"
                  data-testid="button-unsure"
                >
                  <HelpCircle className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                  <span className="font-semibold">Unsure</span>
                  <span className="text-xs text-muted-foreground">I'm not certain</span>
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleSubmit("phishing")}
                  className="h-auto py-4 flex-col gap-2 hover-elevate"
                  data-testid="button-phishing"
                >
                  <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                  <span className="font-semibold">Phishing</span>
                  <span className="text-xs text-muted-foreground">This is a scam</span>
                </Button>
              </div>
            ) : (
              <div className="space-y-4 pt-4">
                {/* Result */}
                <div className={`p-4 rounded-lg border-2 ${
                  currentEmail.isPhishing && selectedChoice === "phishing"
                    ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                    : !currentEmail.isPhishing && selectedChoice === "safe"
                    ? "border-green-500 bg-green-50 dark:bg-green-950/20"
                    : "border-red-500 bg-red-50 dark:bg-red-950/20"
                }`}>
                  <div className="flex items-start gap-3">
                    {(currentEmail.isPhishing && selectedChoice === "phishing") ||
                    (!currentEmail.isPhishing && selectedChoice === "safe") ? (
                      <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0" />
                    )}
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">
                        {(currentEmail.isPhishing && selectedChoice === "phishing") ||
                        (!currentEmail.isPhishing && selectedChoice === "safe")
                          ? "Correct! 🎉"
                          : "Not Quite"}
                      </h3>
                      <p className="text-sm text-foreground">
                        This email is <strong>{currentEmail.isPhishing ? "PHISHING" : "SAFE"}</strong>.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Explanation */}
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <h3 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wide">
                    💡 Explanation
                  </h3>
                  <p className="text-sm text-foreground mb-3">
                    {currentEmail.explanation}
                  </p>
                  {currentEmail.redFlags && currentEmail.redFlags.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-primary mb-2">
                        {currentEmail.isPhishing ? "Red Flags:" : "Why It's Safe:"}
                      </h4>
                      <ul className="space-y-1">
                        {currentEmail.redFlags.map((flag: string, i: number) => (
                          <li key={i} className="text-xs text-foreground flex items-start gap-2">
                            <span className="text-primary">•</span>
                            <span>{flag}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Next Button */}
                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    data-testid="button-restart"
                  >
                    Restart
                  </Button>
                  <Button
                    onClick={handleNext}
                    disabled={currentEmailIndex === simulations.length - 1}
                    data-testid="button-next-email"
                  >
                    Next Email
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Summary */}
        {stats.total > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-card-border">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold font-mono text-green-600 dark:text-green-400">
                  {stats.correct}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Correct</p>
              </CardContent>
            </Card>
            <Card className="border-card-border">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold font-mono text-red-600 dark:text-red-400">
                  {stats.total - stats.correct}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Incorrect</p>
              </CardContent>
            </Card>
            <Card className="border-card-border">
              <CardContent className="p-6 text-center">
                <div className="text-3xl font-bold font-mono text-foreground">
                  {stats.total}
                </div>
                <p className="text-sm text-muted-foreground mt-1">Total Attempts</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
