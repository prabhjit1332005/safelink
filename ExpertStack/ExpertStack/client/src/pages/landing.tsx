import { Shield, Lock, Target, Trophy, BookOpen, Zap, CheckCircle2, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(14,116,144,0.15),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(14,116,144,0.1),transparent_50%)]"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 text-center">
          <Badge variant="secondary" className="mb-6 text-sm px-4 py-2" data-testid="badge-hero">
            🛡️ Interactive Cybersecurity Training
          </Badge>

          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 tracking-tight">
            Master Digital Safety
            <br />
            <span className="text-primary">One Lesson at a Time</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            Learn cybersecurity through engaging stories, interactive quizzes, and hands-on simulations.
            Build the skills to protect yourself, your data, and your digital life.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mb-12">
            <Button
              size="lg"
              onClick={() => window.location.href = "/api/login"}
              className="px-8 py-6 text-lg font-semibold"
              data-testid="button-get-started"
            >
              Get Started Free
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-6 text-lg font-semibold bg-background/50 backdrop-blur-sm"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-primary font-mono">10+</div>
              <div className="text-sm text-muted-foreground">Interactive Lessons</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border"></div>
            <div>
              <div className="text-3xl font-bold text-primary font-mono">50+</div>
              <div className="text-sm text-muted-foreground">Quiz Questions</div>
            </div>
            <div className="hidden sm:block w-px h-12 bg-border"></div>
            <div>
              <div className="text-3xl font-bold text-primary font-mono">100%</div>
              <div className="text-sm text-muted-foreground">Gamified</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">Features</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Everything You Need to Stay Safe Online
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our comprehensive platform makes learning cybersecurity engaging, practical, and fun.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Story-Driven Lessons</h3>
                <p className="text-muted-foreground">
                  Learn through engaging narratives that show real-world consequences of security mistakes.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Lock className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Password Strength Lab</h3>
                <p className="text-muted-foreground">
                  Test passwords in real-time and learn what makes them strong or vulnerable to attacks.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Phishing Simulator</h3>
                <p className="text-muted-foreground">
                  Practice identifying phishing emails in a realistic inbox environment with instant feedback.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Trophy className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Gamification System</h3>
                <p className="text-muted-foreground">
                  Earn XP, unlock badges, level up, and compete on leaderboards as you progress.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Interactive Quizzes</h3>
                <p className="text-muted-foreground">
                  Multiple question types including scenario-based challenges to test your knowledge.
                </p>
              </CardContent>
            </Card>

            <Card className="border-card-border hover-elevate">
              <CardContent className="p-6">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Progress Tracking</h3>
                <p className="text-muted-foreground">
                  Monitor your learning journey with detailed stats, streaks, and achievement tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Topics Section */}
      <section className="py-20 px-6 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4">Curriculum</Badge>
            <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              What You'll Learn
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Comprehensive cybersecurity training covering essential topics for digital safety.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { icon: Lock, title: "Password Hygiene", desc: "Create and manage strong, unique passwords" },
              { icon: Target, title: "Phishing Awareness", desc: "Identify and avoid email scams and social engineering" },
              { icon: Shield, title: "Social Engineering", desc: "Recognize manipulation tactics used by attackers" },
              { icon: Lock, title: "Device Security", desc: "Secure your computers, phones, and IoT devices" },
              { icon: Shield, title: "Privacy Protection", desc: "Control your personal data and digital footprint" },
              { icon: CheckCircle2, title: "Two-Factor Authentication", desc: "Add an extra layer of security to your accounts" },
            ].map((topic, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-4 rounded-lg bg-card border border-card-border hover-elevate"
              >
                <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-lg flex-shrink-0">
                  <topic.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{topic.title}</h3>
                  <p className="text-sm text-muted-foreground">{topic.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-primary/5 via-background to-accent/5">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Ready to Become Cyber-Safe?
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of learners mastering digital security. Start your journey today - it's completely free!
          </p>
          <Button
            size="lg"
            onClick={() => window.location.href = "/api/login"}
            className="px-8 py-6 text-lg font-semibold"
            data-testid="button-cta-start"
          >
            Start Learning Now
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border">
        <div className="max-w-7xl mx-auto text-center text-sm text-muted-foreground">
          <p>© 2025 SafeLink. Building a safer digital world through education.</p>
        </div>
      </footer>
    </div>
  );
}
