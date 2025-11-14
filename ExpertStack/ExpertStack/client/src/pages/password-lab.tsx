import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import {
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Info,
} from "lucide-react";

export default function PasswordLab() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [strength, setStrength] = useState(0);
  const [feedback, setFeedback] = useState<any>({});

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

  const analyzePassword = (pwd: string) => {
    let score = 0;
    const checks = {
      length: pwd.length >= 12,
      uppercase: /[A-Z]/.test(pwd),
      lowercase: /[a-z]/.test(pwd),
      numbers: /[0-9]/.test(pwd),
      symbols: /[!@#$%^&*(),.?":{}|<>]/.test(pwd),
      noCommon: !['password', '123456', 'qwerty', 'abc123', 'letmein', 'monkey', 'dragon'].some(common => 
        pwd.toLowerCase().includes(common)
      ),
    };

    if (checks.length) score += 25;
    if (checks.uppercase) score += 15;
    if (checks.lowercase) score += 15;
    if (checks.numbers) score += 15;
    if (checks.symbols) score += 20;
    if (checks.noCommon) score += 10;

    setStrength(score);
    setFeedback(checks);
  };

  useEffect(() => {
    if (password) {
      analyzePassword(password);
    } else {
      setStrength(0);
      setFeedback({});
    }
  }, [password]);

  const getStrengthLabel = () => {
    if (strength === 0) return { label: "No password", color: "text-muted-foreground" };
    if (strength < 40) return { label: "Weak", color: "text-red-600 dark:text-red-400" };
    if (strength < 70) return { label: "Fair", color: "text-orange-600 dark:text-orange-400" };
    if (strength < 90) return { label: "Good", color: "text-blue-600 dark:text-blue-400" };
    return { label: "Strong", color: "text-green-600 dark:text-green-400" };
  };

  const strengthInfo = getStrengthLabel();

  const getProgressColor = () => {
    if (strength < 40) return "bg-red-500";
    if (strength < 70) return "bg-orange-500";
    if (strength < 90) return "bg-blue-500";
    return "bg-green-500";
  };

  const CheckItem = ({ passed, label }: { passed: boolean; label: string }) => (
    <div className="flex items-center gap-2">
      {passed ? (
        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-400" />
      ) : (
        <XCircle className="w-4 h-4 text-muted-foreground/40" />
      )}
      <span className={passed ? "text-foreground" : "text-muted-foreground"}>
        {label}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-xl">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Password Strength Lab
            </h1>
            <p className="text-muted-foreground">
              Test and improve your password security in real-time
            </p>
          </div>
        </div>

        {/* Main Testing Card */}
        <Card className="border-card-border">
          <CardHeader>
            <CardTitle>Test Your Password</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Password Input */}
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter a password to test..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-12 text-lg h-14"
                data-testid="input-password"
              />
              <Button
                size="icon"
                variant="ghost"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-2 top-2"
                data-testid="button-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </Button>
            </div>

            {/* Strength Indicator */}
            {password && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Strength:</span>
                  <Badge
                    variant="secondary"
                    className={`${strengthInfo.color} font-semibold`}
                    data-testid="badge-strength"
                  >
                    {strengthInfo.label}
                  </Badge>
                </div>
                <div className="relative">
                  <Progress value={strength} className="h-3" />
                  <div
                    className={`absolute inset-0 h-3 rounded-full ${getProgressColor()} transition-all`}
                    style={{ width: `${strength}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground font-mono">
                  <span>Score: {strength}/100</span>
                  {strength === 100 && <span>Perfect! 🎉</span>}
                </div>
              </div>
            )}

            {/* Security Checklist */}
            <div className="p-4 rounded-lg bg-muted/50 space-y-3">
              <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide mb-3">
                Security Requirements
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <CheckItem
                  passed={feedback.length}
                  label="At least 12 characters"
                />
                <CheckItem
                  passed={feedback.uppercase}
                  label="Uppercase letters (A-Z)"
                />
                <CheckItem
                  passed={feedback.lowercase}
                  label="Lowercase letters (a-z)"
                />
                <CheckItem
                  passed={feedback.numbers}
                  label="Numbers (0-9)"
                />
                <CheckItem
                  passed={feedback.symbols}
                  label="Special characters (!@#$%)"
                />
                <CheckItem
                  passed={feedback.noCommon}
                  label="Not a common password"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Best Practices */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="border-card-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                Do's
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-green-600 dark:text-green-400">✓</span>
                <p className="text-foreground">Use at least 12 characters (longer is better)</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 dark:text-green-400">✓</span>
                <p className="text-foreground">Mix uppercase, lowercase, numbers, and symbols</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 dark:text-green-400">✓</span>
                <p className="text-foreground">Use unique passwords for each account</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 dark:text-green-400">✓</span>
                <p className="text-foreground">Consider using a password manager</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-green-600 dark:text-green-400">✓</span>
                <p className="text-foreground">Use passphrases with modifications</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-card-border">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                Don'ts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <span className="text-red-600 dark:text-red-400">✗</span>
                <p className="text-foreground">Don't use dictionary words alone</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-600 dark:text-red-400">✗</span>
                <p className="text-foreground">Don't reuse passwords across sites</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-600 dark:text-red-400">✗</span>
                <p className="text-foreground">Don't use personal information (birthdays, names)</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-600 dark:text-red-400">✗</span>
                <p className="text-foreground">Don't share passwords via email or text</p>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-red-600 dark:text-red-400">✗</span>
                <p className="text-foreground">Don't write passwords on sticky notes</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tips Card */}
        <Card className="border-card-border bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-semibold text-foreground">
                  Pro Tip: The Passphrase Method
                </h3>
                <p className="text-sm text-muted-foreground">
                  Create a memorable sentence and modify it. For example:
                  <br />
                  <span className="font-mono text-foreground">
                    "I adopted 2 cats in March!" → I@d0pt3d2Cat$!nM@rch!
                  </span>
                  <br />
                  Long, complex, and easy to remember!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Common Passwords Warning */}
        <Card className="border-destructive/20 bg-destructive/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="space-y-2">
                <h3 className="font-semibold text-foreground">
                  Never Use These Common Passwords
                </h3>
                <div className="flex flex-wrap gap-2 text-sm">
                  {['123456', 'password', 'qwerty', 'abc123', 'letmein', 'monkey', 'dragon', '111111', 'iloveyou', 'admin'].map(pwd => (
                    <Badge key={pwd} variant="destructive" className="font-mono">
                      {pwd}
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  These are the first passwords hackers try. They can be cracked in seconds!
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
