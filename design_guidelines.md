# FoodSense Design Guidelines

## Design Approach
**System-Based with Health & Wellness Adaptation**: Drawing from Material Design's clarity and structure, adapted for health tracking with wellness app patterns (similar to MyFitnessPal, Noom). Emphasizing trust, calm, and data clarity for medical information capture.

## Typography
- **Primary Font**: Inter (Google Fonts) - excellent readability for health data
- **Hierarchy**:
  - Headers: 28px/semibold (onboarding titles), 24px/semibold (screen titles)
  - Subheaders: 18px/medium (section headers, card titles)
  - Body: 16px/regular (primary content, form labels)
  - Caption: 14px/regular (helper text, timestamps)
  - Small: 12px/regular (metadata, legal text)

## Layout System
**Spacing Primitives**: Tailwind units 2, 4, 6, and 8 (p-2, m-4, gap-6, py-8, etc.)
- Mobile container: Full width with px-4 side padding
- Card/component spacing: p-6 internal padding
- Section spacing: py-8 between major sections
- List item gaps: gap-4 for vertical stacks
- Form field spacing: space-y-6

## Component Library

### Onboarding Flow (Priority Focus)
**Multi-Step Progress Flow**:
- Top: Fixed progress bar (filled segments with current step highlighted)
- Step indicator: "Step 2 of 4" in 14px caption below progress bar
- Main content area: White card (rounded-2xl) on mint background with p-6
- Title + descriptive subtitle at card top
- Form sections with clear visual grouping
- Bottom: Fixed action bar with "Back" (text button) and "Continue" (filled sage green button)

**Step Screens**:
1. Welcome/Purpose: Large icon, headline, benefits list with checkmarks
2. Allergies Input: Search/select chips interface, "Common Allergies" quick-add grid (2-column), custom input field
3. Health Conditions: Checkbox list with search, expandable categories (Digestive, Autoimmune, etc.)
4. Dietary Preferences: Multi-select cards (Vegetarian, Vegan, Gluten-Free, etc.) in 2-column grid
5. Goals: Single-select large cards with icons (Identify triggers, Reduce symptoms, etc.)

### Food Diary (Camera-First)
- Floating action button (FAB): Large circular sage green button, bottom-right, camera icon
- Entry cards: Photo thumbnail left (80px square), time/meal type top-right, food name below, tap to expand
- Empty state: Centered illustration, "Add your first meal" with camera icon button
- Daily timeline: Date selector horizontal scroll at top, entries grouped by meal

### Symptom Tracking
- Quick log cards: Body area selector with human diagram, symptom intensity slider (1-10 with color gradient from mint to darker sage), time selector, notes field
- Symptom library: Pre-defined symptoms in searchable chips (Bloating, Headache, Nausea, etc.)
- History view: Calendar heatmap showing symptom intensity by day

### Insights Dashboard
- Top: Date range selector (Last 7/30/90 days)
- Cards stack:
  - Trigger Foods: Horizontal scroll cards with food photo, name, correlation percentage
  - Symptom Trends: Line chart with multiple symptom tracks
  - Pattern Detection: Text insights with lightbulb icon, "You often experience X after Y"
  - Weekly Summary: Stats grid (2x2) with icons

### Settings & Profile
- Profile header: Avatar (large circle), name, "Member since" date
- Settings sections with dividers: Account, Notifications, Privacy, Health Data
- List items: Icon left, label, chevron right, descriptive text below label in gray

## Navigation
**Bottom Tab Bar** (Fixed):
- 4 tabs: Diary (fork-knife icon), Symptoms (heart icon), Insights (chart icon), Profile (user icon)
- Active state: Sage green icon + label, inactive: gray
- Safe area padding for notch devices

## Form Elements
- Input fields: White background, subtle border (mint darker), rounded-lg, p-4, focus state with sage border
- Buttons: Primary (sage green, white text, rounded-full), Secondary (white, sage border/text), Text-only (sage text)
- Chips/Tags: Rounded-full, sage background at 20% opacity, sage text, dismiss × when selected
- Camera buttons on images: Blurred white/translucent background (backdrop-blur-md), no hover states

## Images
**No hero image** - This is a mobile health tracking app focused on utility.

**Image Usage**:
1. **Onboarding illustrations**: Custom health-focused icons/illustrations for each step (large, centered, 120px)
2. **Food diary photos**: User-captured meal photos (square thumbnails, full-width when expanded)
3. **Empty states**: Friendly illustrations for empty diary, no symptoms tracked
4. **Profile avatar**: User photo or default icon (circular, 80px in profile, 40px in header)
5. **Insight cards**: Small icons for pattern types (24px)

All decorative images should use soft, calming illustration style matching the mint/sage palette.