# SafeLink Design Guidelines

## Design Approach

**Selected Approach:** Reference-Based with EdTech Gamification Focus

**Key References:**
- **Duolingo**: Gamification mechanics, achievement celebrations, progress visualization
- **Khan Academy**: Clear learning pathways, encouraging feedback, accessible education design
- **Linear**: Modern typography hierarchy, refined spacing, subtle micro-interactions
- **Cybersecurity aesthetic**: Tech-inspired visual language with trustworthy, professional undertones

**Core Principle:** Create an approachable, engaging learning experience that makes cybersecurity education feel accessible rather than intimidating, using game-like progression to maintain motivation.

---

## Typography

**Font Families:**
- **Primary (Headings):** Inter (700, 600, 500) - Modern, tech-forward, highly readable
- **Secondary (Body):** Inter (400, 500) - Consistency across the experience
- **Accent (Stats/Numbers):** JetBrains Mono (500) - Monospace for technical elements, code snippets, stats

**Hierarchy:**
- Page Titles: 3xl-4xl (mobile-desktop), font-bold, tight tracking
- Section Headers: 2xl-3xl, font-semibold
- Card Titles: lg-xl, font-medium
- Body Text: base-lg, font-normal, relaxed line-height (1.6-1.7)
- Labels/Meta: sm-base, font-medium, uppercase tracking for badges/stats
- Quiz Questions: xl, font-medium, increased line-height for readability

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, 8, 12, 16** (p-2, m-4, gap-6, py-8, space-y-12, mb-16)

**Grid Structure:**
- **Dashboard:** 12-column grid with 4-8 gap
- **Lesson Content:** max-w-4xl centered container for optimal reading
- **Cards:** Grid layouts - grid-cols-1 md:grid-cols-2 lg:grid-cols-3 with gap-6
- **Quiz Interface:** max-w-3xl for focused question presentation

**Container Widths:**
- Full-width sections: w-full with inner max-w-7xl mx-auto px-6
- Content sections: max-w-6xl mx-auto
- Reading content: max-w-3xl for optimal comprehension

---

## Component Library

### Navigation
**Main Header:**
- Persistent top bar with logo (shield icon + "SafeLink" wordmark), navigation links, XP indicator, profile avatar dropdown
- Height: h-16, sticky positioning
- Mobile: Hamburger menu with slide-out drawer

**Dashboard Sidebar:**
- Left sidebar (w-64) with course navigation, progress ring indicators, achievement preview
- Collapsible on mobile/tablet
- Sections: My Lessons, Leaderboard, Achievements, Profile

### Core Components

**Lesson Cards:**
- Rounded borders (rounded-xl), subtle shadow (shadow-md)
- Header with lesson icon, title, duration estimate
- Progress bar (h-2 rounded-full with gradient fill)
- Lock icon overlay for incomplete prerequisites
- "Start" or "Continue" CTA button (rounded-lg, px-6 py-3)

**Quiz Interface:**
- Question card: Large, centered (max-w-3xl), rounded-2xl with elevated shadow
- Answer options: Interactive cards with hover lift effect, checkmark animation on select
- Progress indicator: Step dots at top showing question number
- Feedback panel: Slide-in from bottom with success/error messaging and explanation

**Gamification Widgets:**
- **XP Bar:** Horizontal progress bar in header showing level progress (gradient fill, animated on gain)
- **Badge Display:** Grid of earned badges (grayscale locked, vibrant unlocked), hover reveals badge name/description
- **Achievement Toast:** Slide-in notification (top-right) with confetti animation, badge icon, XP gained
- **Streak Counter:** Flame icon with number, displayed in dashboard hero

**Password Lab:**
- Live password input with real-time strength meter (4-tier: weak/fair/good/strong)
- Visual indicators: Length check, character variety, common password detection
- Breach checker integration display
- Best practices sidebar with do's/don'ts

**Phishing Simulator:**
- Realistic email inbox interface (Gmail-inspired layout)
- Email preview cards with sender, subject, timestamp
- Detail view with red-flag highlighter tool
- Decision buttons: "Safe" / "Phishing" / "Unsure"
- Immediate feedback overlay showing actual threats

**Leaderboard:**
- Table format with rank, avatar, username, XP, streak
- Highlighting for current user row (subtle background treatment)
- Medal icons for top 3 positions
- Weekly/Monthly/All-time tabs

### Dashboard Sections

**Student Dashboard:**
1. **Hero Section:** Welcome message, current streak, daily goal progress, quick-start CTA
2. **Progress Overview:** Course completion cards in 2-column grid
3. **Recommended Next:** AI-suggested lesson card (highlighted treatment)
4. **Recent Achievements:** Horizontal scrollable badge gallery
5. **Leaderboard Preview:** Top 5 with "View All" link

**Admin Dashboard:**
- Stats cards (4-column grid): Total users, Active learners, Avg completion rate, Total quizzes taken
- Activity graph: Line chart showing daily engagement
- User table with search/filter
- Quick actions: Create lesson, Add quiz, View reports

---

## Images

**Hero Image:** Yes - Large hero section on landing page
- Placement: Full-width section at page top (h-96 to h-screen depending on viewport)
- Description: Isometric illustration of digital devices (phone, laptop, tablet) with shield icons, lock symbols, and interconnected nodes suggesting network security. Modern, tech-forward style with slight parallax effect on scroll.
- Treatment: Gradient overlay (dark to transparent) for text readability

**Lesson Thumbnails:**
- Description: Custom illustrations for each module - e.g., password with strength meter, envelope with warning symbol, social engineering scenario with figure silhouettes
- Placement: Top of lesson cards, aspect ratio 16:9, rounded-t-xl
- Style: Consistent illustrative style with limited palette matching brand

**Achievement Badges:**
- Description: Icon-based circular badges - shield for security milestones, flame for streaks, star for perfect scores, trophy for completions
- Placement: Profile page grid, achievement toasts, dashboard widget
- Style: Flat design with subtle gradients, locked state in grayscale

**Profile Avatars:**
- Description: User-uploaded photos or default avatar set (geometric patterns, initials-based)
- Placement: Header dropdown, leaderboard, profile page
- Style: Circular (rounded-full), 32x32 to 128x128 depending on context

---

## Interaction Patterns

**Micro-interactions:**
- Button press: Slight scale down (scale-95) on active
- Card hover: Subtle lift (translate-y-1, shadow-lg transition)
- Quiz selection: Checkmark fade-in with bounce
- XP gain: Number count-up animation
- Achievement unlock: Badge slide-in with scale animation

**Transitions:**
- Page navigation: Instant (no fade)
- Modal/overlay: Fade + scale (duration-200)
- Drawer open/close: Slide with spring easing (duration-300)
- Progress bars: Smooth width transition (duration-500)

**Feedback:**
- Correct answer: Green checkmark icon, subtle success pulse
- Wrong answer: Red X, gentle shake animation
- Form validation: Inline error messages below input
- Loading states: Skeleton screens for content, spinner for actions

---

## Accessibility

- Keyboard navigation: Full support for tab order, focus indicators (ring-2 ring-offset-2)
- Screen reader: Semantic HTML, ARIA labels on interactive elements, descriptive alt text
- Contrast: WCAG AA minimum for all text/background combinations
- Focus states: Visible outline on all interactive elements
- Form inputs: Clear labels, error messages, placeholder text

This design creates a modern, engaging learning platform that balances professionalism with approachability, using gamification to drive engagement while maintaining credibility in cybersecurity education.