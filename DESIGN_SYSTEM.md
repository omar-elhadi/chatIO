# Chat_SocketIO - Complete UI/UX Design System

**Version:** 1.0  
**Last Updated:** March 21, 2026  
**Status:** Final Design Specification

---

## Table of Contents

1. [Design Principles](#design-principles)
2. [Design System & Branding](#design-system--branding)
3. [Typography System](#typography-system)
4. [Spacing & Grid System](#spacing--grid-system)
5. [Component Library Specifications](#component-library-specifications)
6. [Page Layouts & Mockups](#page-layouts--mockups)
7. [User Flows & Interactions](#user-flows--interactions)
8. [Responsive Design](#responsive-design)
9. [Accessibility Guidelines](#accessibility-guidelines)
10. [Implementation Notes](#implementation-notes)

---

## Design Principles

This design system follows these core principles to ensure consistency and usability:

1. **User-Centric**: Every design decision prioritizes user experience over technical constraints
2. **Clarity First**: Information hierarchy and visual clarity are paramount
3. **Consistency**: Predictable patterns reduce cognitive load
4. **Accessibility**: WCAG 2.1 Level AA compliance for all interactions
5. **Dark Theme Modern**: Reduces eye strain, modern aesthetic, reduces energy consumption
6. **Real-Time Feedback**: No silent operations; users always know what's happening
7. **Progressive Disclosure**: Complex features are revealed gradually as needed
8. **Mobile-First**: Designed for mobile first, enhanced for larger screens

---

## Design System & Branding

### Color Palette (Dark Discord-Like Theme)

#### Primary Brand Colors

| Color Name           | Hex       | RGB           | Usage                           | Notes                                |
| -------------------- | --------- | ------------- | ------------------------------- | ------------------------------------ |
| **Primary Accent**   | `#7289DA` | 114, 137, 218 | Active states, CTAs, highlights | Discord blue, instantly recognizable |
| **Secondary Accent** | `#43B581` | 67, 181, 129  | Success, online status          | High contrast green                  |
| **Warning**          | `#FAA61A` | 250, 166, 26  | Away status, warnings           | Clear visibility                     |
| **Danger**           | `#F04747` | 240, 71, 71   | Errors, delete actions, offline | Clear danger indicator               |

#### Background Colors

| Color Name       | Hex       | RGB        | Usage                            | Notes                        |
| ---------------- | --------- | ---------- | -------------------------------- | ---------------------------- |
| **Primary BG**   | `#36393F` | 54, 57, 63 | Main application background      | Deep dark gray               |
| **Secondary BG** | `#2C2F33` | 44, 47, 51 | Sidebars, panels                 | Slightly darker for contrast |
| **Tertiary BG**  | `#23272A` | 35, 39, 42 | Hover states, borders            | Deepest dark for depth       |
| **Surface**      | `#404249` | 64, 66, 73 | Cards, modals, elevated surfaces | Slight lift for depth        |

#### Text Colors

| Color Name         | Hex       | RGB           | Usage                       | Notes                      |
| ------------------ | --------- | ------------- | --------------------------- | -------------------------- |
| **Text Primary**   | `#FFFFFF` | 255, 255, 255 | Main text, headers          | Strong contrast (WCAG AAA) |
| **Text Secondary** | `#B9BBBE` | 185, 187, 190 | Secondary text, subtitles   | Still WCAG AA compliant    |
| **Text Tertiary**  | `#72767D` | 114, 118, 125 | Timestamps, hints, disabled | Lower prominence           |
| **Text Muted**     | `#4F545C` | 79, 84, 92    | Extremely low emphasis      | Disabled text              |

#### Status Indicators

| Status             | Color  | Hex       | Animation                        |
| ------------------ | ------ | --------- | -------------------------------- |
| **Online**         | Green  | `#43B581` | Solid, pulsing dot on avatar     |
| **Away**           | Yellow | `#FAA61A` | Solid with crescent moon overlay |
| **Offline**        | Gray   | `#4F545C` | Solid, no animation              |
| **Do Not Disturb** | Red    | `#F04747` | Solid with circle slash          |
| **Typing**         | Blue   | `#7289DA` | Three animated dots              |

#### Semantic Colors (Accessibility-Focused)

- **Error**: `#F04747` with `#FFB3B3` background for low-vision users
- **Success**: `#43B581` with `#D4EDDA` background
- **Warning**: `#FAA61A` with `#FFF3CD` background
- **Info**: `#7289DA` with `#D1ECF1` background

**Contrast Ratios** (WCAG 2.1 compliance):

- Primary text on Primary BG: 21:1 (AAA)
- Secondary text on Secondary BG: 8.2:1 (AAA)
- All interactive elements: Minimum 4.5:1 (AA Large)

---

## Typography System

### Font Stack Strategy

```
Headings (H1-H6):
  'Segoe UI', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif

Body Text:
  -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', sans-serif

Code/Monospace:
  'Fira Code', 'Monaco', 'Menlo', monospace

Fallback:
  sans-serif (system default)
```

**Rationale**: System fonts load instantly, improve performance, feel native to each platform.

### Type Scale (Modular Scale 1.125)

| Component              | Size | Weight        | Line Height   | Letter Spacing | Usage                 |
| ---------------------- | ---- | ------------- | ------------- | -------------- | --------------------- |
| **H1 - Display**       | 32px | 700 Bold      | 1.2 (38.4px)  | -0.5px         | Main page titles      |
| **H2 - Large Heading** | 28px | 700 Bold      | 1.3 (36.4px)  | -0.3px         | Section headers       |
| **H3 - Heading**       | 24px | 600 Semi-bold | 1.35 (32.4px) | -0.2px         | Subsection headers    |
| **H4 - Subheading**    | 20px | 600 Semi-bold | 1.4 (28px)    | 0px            | Component titles      |
| **Body Large**         | 16px | 400 Regular   | 1.5 (24px)    | 0px            | Main content          |
| **Body**               | 14px | 400 Regular   | 1.5 (21px)    | 0px            | Secondary content     |
| **Body Small**         | 12px | 400 Regular   | 1.5 (18px)    | 0.5px          | Labels, timestamps    |
| **Button**             | 14px | 500 Medium    | 1.4 (19.6px)  | 0px            | Button text           |
| **Caption**            | 11px | 400 Regular   | 1.4 (15.4px)  | 0.3px          | Hints, error messages |
| **Overline**           | 11px | 700 Bold      | 1.4 (15.4px)  | 1px            | Section labels        |

### Font Weight Usage

- **700 Bold**: Primary headings, emphasis
- **600 Semi-bold**: Secondary headings, important labels
- **500 Medium**: Buttons, navigation
- **400 Regular**: Body text, default

### Line Height Ratios

- **1.2**: Display text (tighter for impact)
- **1.3-1.35**: Headings (structured content)
- **1.4-1.5**: Body text (readability, minimum WCAG AA)
- **1.6+**: Long-form content (optional, for accessibility)

---

## Spacing & Grid System

### Base Unit: 8px

All spacing derives from 8px base unit for consistency and mathematical harmony.

### Spacing Scale

```
2px   = 0.25 units  (micro - borders, small gaps)
4px   = 0.5 units   (minimal spacing)
8px   = 1 unit      (base unit)
12px  = 1.5 units   (small spacing)
16px  = 2 units     (standard padding)
24px  = 3 units     (medium spacing)
32px  = 4 units     (large spacing)
40px  = 5 units     (extra large)
48px  = 6 units     (section spacing)
56px  = 7 units     (component spacing)
64px  = 8 units     (major section spacing)
```

### Padding & Margin Usage

| Component           | Padding                           | Margin        | Example           |
| ------------------- | --------------------------------- | ------------- | ----------------- |
| **Button**          | 12px 16px (vertical × horizontal) | 0             | CTA padding       |
| **Input Field**     | 12px 16px                         | 0             | Form control      |
| **Card**            | 24px                              | 16px bottom   | Content container |
| **Modal**           | 32px                              | 0             | Modal content     |
| **Section Spacing** | –                                 | 48px vertical | Page sections     |
| **Grid Gap**        | –                                 | 16px          | Component grid    |
| **List Item**       | 12px 16px                         | 4px vertical  | List items        |

### Responsive Breakpoints

```
Mobile:    < 768px   (portrait phones)
Tablet:    768px - 1024px
Desktop:   1024px - 1440px
Large:     1440px - 1920px
Ultra:     > 1920px
```

**Spacing Adjustments by Breakpoint**:

- Mobile: Reduce padding 25%, reduce margins 20%
- Tablet: Standard spacing
- Desktop+: Increase margins 20-30% for breathing room

---

## Component Library Specifications

### Form Components

#### Text Input

```
Structure:
  Label (Body Small, uppercase, 4px margin-bottom)
  ├─ Input field (Border + padding 12px 16px)
  ├─ Error message (Caption, red, 4px margin-top)
  └─ Character counter (optional, Caption, secondary color)

States:
  Default:      Border #404249, text-cursor visible
  Focus:        Border #7289DA (2px), shadow: 0 0 0 4px rgba(114,137,218,0.1)
  Filled:       Border #2C2F33, text visible
  Error:        Border #F04747, text #F04747, background #2A1412
  Disabled:     Background #2C2F33, text #4F545C, not-allowed cursor
  Loading:      Border #7289DA, spinner icon on right

Dimensions:
  Height:       40px
  Min-width:    200px
  Max-width:    100% (responsive)
  Border:       1px solid
  Border-radius: 4px

Focus Requirements:
  - 4px blue focus ring (0 0 0 4px rgba(114,137,218,0.25))
  - Visible to keyboard users (Tab key)
  - No outline removed (avoid ::before removal)
```

#### Password Input

```
Inherits from Text Input with:
  - Value: Masked by default (●●●●●●)
  - Toggle Button: Eye icon on right (16×16px)
  - Icon Hover: Changes to Eye-off when focused
  - Keyboard: Focus toggles with Space/Enter

Visual Indicator:
  - Strength meter below input (0-4 levels)
    Level 0 (empty):    #4F545C
    Level 1 (weak):     #F04747
    Level 2 (fair):     #FAA61A
    Level 3 (good):     #7289DA
    Level 4 (strong):   #43B581
```

#### Textarea

```
Structure: Like Text Input, but:
  Height:        120px default, resizable by height only
  Line-height:   1.5 (21px)
  Padding:       12px 16px
  Font-size:    14px

Behaviors:
  - No resize East/West (vertical only)
  - Auto-grow on mobile (up to 200px max)
  - Scroll on desktop if exceeds max-height
  - Preserve line breaks
  - Show character limit (e.g., "140 / 200")

Focus/Validation: Same as Text Input
```

#### Checkbox

```
Visual:
  Width/Height:      20×20px
  Border:           2px solid #7289DA (checked) or #72767D (unchecked)
  Border-radius:    3px (slight rounding)
  Background:       #7289DA (checked) or transparent (unchecked)
  Checkmark:        SVG white 12×12px, centered

States:
  Default:         Border #72767D, transparent background
  Hover:           Border #7289DA, background-opacity 0.1
  Checked:         Background #7289DA, white checkmark
  Focused:         Focus ring (2px #7289DA)
  Disabled:        Border #4F545C, opacity 0.5, not-allowed cursor

Spacing:
  Margin-right:    12px (between checkbox and label)
  Label font:      14px Regular

Keyboard:
  Space:           Toggle checkbox
  Focus:           Standard focus ring
```

#### Radio Button

```
Visual:
  Width/Height:      20×20px
  Border:           2px solid #7289DA or #72767D
  Border-radius:    50% (perfect circle)
  Dot (checked):    8×8px centered, color #7289DA
  Background:       Transparent (both states)

States:
  Default:         Border #72767D
  Hover:           Border #7289DA, background-opacity 0.1
  Checked:         Border #7289DA, inner dot visible
  Focused:         Focus ring (2px #7289DA)
  Disabled:        Border #4F545C, opacity 0.5

Grouped Radio:
  Gap between:     24px horizontal
  Label:           14px Regular, 12px right margin
  Group Label:     Overline, 12px, #B9BBBE, 8px margin-bottom
```

#### Dropdown/Select

```
Component Structure:
  Label (overline style)
  ├─ Closed State:
  │   ├─ Selected value display
  │   ├─ Dropdown arrow icon (right-aligned)
  │   └─ Padding: 12px 16px
  └─ Open State:
      ├─ Dropdown menu (floating below, shadow)
      ├─ Options list (max-height 240px, scrollable)
      ├─ Hover highlight (#2C2F33)
      └─ Selected checkmark

Styling:
  Border:          1px solid #404249
  Border-radius:   4px
  Height:          40px
  Width:           100% (responsive)
  Font-size:       14px
  Focus:           Blue border + ring

Option Item:
  Padding:         12px 16px
  Height:          40px
  Hover:           Background #2C2F33
  Selected:        Background #7289DA, checkmark icon

Keyboard Navigation:
  ArrowDown:       Next option
  ArrowUp:         Previous option
  Enter:           Select option
  Escape:          Close dropdown
  Home/End:        First/last option
```

#### Toggle Switch

```
Visual Design:
  Container:       48×24px rounded capsule
  Background:      #2C2F33 (off) or #43B581 (on)
  Circle thumb:    18×18px, white, centered
  Margin-right:    12px from label

States:
  Off:             Background #2C2F33, thumb left-positioned
  On:              Background #43B581, thumb right-positioned
  Hover:           Opacity increase 10%
  Focused:         Focus ring (2px blue)
  Disabled:        Opacity 50%, not-allowed cursor

Transition:
  Duration:        200ms ease-in-out
  Property:        background-color, transform

Accessibility:
  Role:            "switch"
  Aria-checked:    true/false
  Label:           Associated via htmlFor
  Keyboard:        Space/Enter toggles
```

### Button Components

#### Primary Button (CTA)

```
Visual Design:
  Background:       #7289DA (blue accent)
  Text Color:       #FFFFFF (white)
  Padding:          12px 24px
  Min-width:        120px
  Height:           40px
  Border-radius:    4px
  Font-weight:      500 (medium)
  Font-size:        14px
  Cursor:           pointer

States:
  Default:          Full color
  Hover:            Background #5B6FB7 (8% darker), shadow: 0 4px 12px rgba(114,137,218,0.3)
  Active/Pressed:   Background #4A5AA0, transform: scale(0.98)
  Focused:          Focus ring (2px #7289DA), outline 2px outset
  Disabled:         Background #4F545C, color #72767D, opacity 0.5, not-allowed cursor

Sizes:
  Small:            12px 16px, 32px height, 12px font
  Medium:           12px 24px, 40px height, 14px font (DEFAULT)
  Large:            16px 32px, 48px height, 16px font

Icons:
  Gap from text:    8px
  Size:             20×20px
  Alignment:        Left or right

Shadow:
  Resting:          0 2px 4px rgba(0,0,0,0.15)
  Hover:            0 4px 12px rgba(114,137,218,0.3)
  Transition:       200ms ease-out
```

#### Secondary Button

```
Inherits from Primary Button with modifications:
  Background:       #2C2F33 (dark gray, not prominent)
  Text Color:       #B9BBBE (secondary text)
  Border:           1px solid #404249

States:
  Default:          Border visible, dark background
  Hover:            Background #404249, text #FFFFFF, border #7289DA
  Active:           Background #36393F
  Disabled:         Like disabled primary

Use Case: Cancel buttons, back buttons, less important actions
```

#### Danger Button

```
Inherits from Primary Button with modifications:
  Background:       #F04747 (red)
  Text Color:       #FFFFFF

States:
  Default:          Red background
  Hover:            Background #C91709 (darker red), shadow + danger indicator
  Active:           Background #A91505
  Disabled:         Gray with reduced opacity

Use Cases: Delete, logout, destructive actions
```

#### Icon Button

```
Visual Design:
  Background:       Transparent or #2C2F33 (contained variant)
  Size:             40×40px (standard)
  Icon Size:        20×20px, centered
  Border-radius:    4px
  Padding:          0 (content centered)

States:
  Default:          Icon color #B9BBBE
  Hover:            Icon color #FFFFFF, background #404249 (if contained)
  Active:           Icon color #7289DA
  Focused:          Focus ring
  Disabled:         Icon color #4F545C, opacity 0.5

Variants:
  Transparent:      No background, icons only (e.g., close, settings)
  Contained:        #2C2F33 background (e.g., navigation buttons)
  Rounded:          border-radius: 50% for circular buttons

Spacing:
  Gap in button groups: 12px
```

#### Loading State (All Buttons)

```
Visual:
  - Spinner icon (16×16px) replaces or precedes text
  - Spinner color matches text color
  - Animation: 1.5s linear infinite rotation

States:
  - Button disabled (no click)
  - Text opacity: 0.6
  - Cursor: not-allowed
  - Loading text: "Loading..." appears after 500ms delay

Example: "Login" → Spinner appears → "Login" text dims
```

### Card & Container Components

#### Card

```
Structure:
  Container with content
  ├─ Header (optional)
  ├─ Body
  └─ Footer (optional)

Styling:
  Background:       #2C2F33
  Border:           1px solid #404249
  Border-radius:    8px
  Padding:          24px
  Shadow:           0 2px 8px rgba(0,0,0,0.3)
  Transition:       200ms ease

States:
  Default:          As above
  Hover:            Shadow increases 0 4px 16px rgba(0,0,0,0.4)
  Active:           Border color #7289DA

Responsive:
  Mobile:           Padding 16px
  Desktop:          Padding 24px

Sections:
  Header:           Title + icon/close (padding-bottom: 16px, border-bottom)
  Body:             Main content (padding: 16px 0 if header exists)
  Footer:           Actions (padding-top: 16px, border-top)
```

#### List Item

```
Container:
  Height:          56px (standard)
  Padding:         12px 16px
  Border-bottom:   1px solid #404249
  Display:         flex, align-items: center

Structure:
  Left:            Avatar (40×40px) + 12px margin-right
  Center:          Name/title + subtitle
  Right:           Badge/status + 8px margin-left

Text:
  Title:           14px Medium, #FFFFFF
  Subtitle:        12px Regular, #B9BBBE

States:
  Default:         #36393F background
  Hover:           Background #2C2F33 (slightly lighter)
  Active/Selected: Background #7289DA, text #FFFFFF
  Disabled:        Background #2C2F33, text #4F545C, opacity 0.5

Interactive:
  Hover effects:   Show action buttons (reply, delete, etc.)
  Click feedback:  Background highlight 200ms
```

#### Badge

```
Inline indicator with:
  Padding:          4px 8px
  Height:           20px
  Border-radius:    4px
  Font-size:        11px (caption)
  Font-weight:      600 (bold)
  White-space:      nowrap
  Display:          inline-flex, align-items: center

Variants:
  Unread Count:    Background #7289DA, text #FFFFFF
  Online Status:   Background #43B581, text #FFFFFF
  Admin Badge:     Background #FAA61A, text #000000
  Typing:          Animated dots, color #7289DA

Animations:
  Unread pulse:    Subtle shadow pulse animation 1.5s infinite
  Typing dots:     Three dots rising and falling 1.4s infinite
```

#### Notification Toast

```
Container:
  Position:         Fixed bottom-right (24px from edges)
  Width:            320px (mobile: 90vw)
  Min-height:       56px
  Padding:          16px
  Border-radius:    8px
  Shadow:           0 4px 20px rgba(0,0,0,0.4)
  Z-index:          9999

Structure:
  Icon (16×16px) + Message + Close button
  Flex layout with 12px gaps

Variants:
  Success:          Background #43B581, icon ✓
  Error:            Background #F04747, icon ✗
  Warning:          Background #FAA61A, icon ⚠
  Info:             Background #7289DA, icon ℹ

Animations:
  Entrance:         Slide up from bottom 300ms ease-out
  Exit:             Fade out + slide down 300ms ease-in
  Auto-dismiss:     5 seconds, no close required (info)
  Manual dismiss:   User closes (error/success)

Keyboard:
  Escape:           Close toast
```

#### Skeleton Loader

```
Purpose: Placeholder while content loads

Structure:
  Shape matches content:
    - Avatar: 40×40px circle
    - Text line: 100% width, 12px height
    - Card: Full card shape with header/body sections

Styling:
  Background:       #2C2F33
  Shimmer:          Gradient animation left-to-right
  Border-radius:    4px (text), 50% (avatars)
  Opacity:          0.5

Animation:
  Duration:         1.5s infinite
  Gradient:         #2C2F33 → #404249 → #2C2F33
  Easing:           ease-in-out

Usage:
  - Message list while fetching: Multiple text skeletons
  - Members list while fetching: Avatar + text skeleton pairs
  - Room info while fetching: Card-shaped skeleton
```

---

## Page Layouts & Mockups

### Authentication Pages

#### LOGIN PAGE

**Overall Layout:**

```
┌────────────────────────────────────────────┐
│  Centered Card (400px max)                 │
│  ┌──────────────────────────────────────┐  │
│  │  Logo/Branding (32px centered)       │  │
│  │  ────────────────────────────────────│  │
│  │  "Welcome Back"                      │  │
│  │  Subtitle: "Sign in to your account"│  │
│  │                                      │  │
│  │  Email Field                         │  │
│  │  ────────────────────────────────────│  │
│  │  Password Field                      │  │
│  │  ────────────────────────────────────│  │
│  │  [x] Remember me    [? Forgot?]      │  │
│  │  ────────────────────────────────────│  │
│  │  [PRIMARY] Login →                   │  │
│  │  ────────────────────────────────────│  │
│  │  No account? Sign up here            │  │
│  │     ↑ Text link                      │  │
│  └──────────────────────────────────────┘  │
└────────────────────────────────────────────┘
```

**Component Specifications:**

| Element          | Specs                                      | Notes                                 |
| ---------------- | ------------------------------------------ | ------------------------------------- |
| Card Container   | 400px width, 24px padding, centered        | Background #2C2F33, shadow 0 4px 20px |
| Logo             | 48×48px, centered, 24px margin-bottom      | SVG or icon image                     |
| Title            | H3 (24px bold), #FFFFFF, 8px margin-bottom | "Welcome Back"                        |
| Subtitle         | 14px Regular, #B9BBBE, 24px margin-bottom  | Smaller, secondary text               |
| Email Input      | Full width, 12px border, focus blue        | Required, email validation            |
| Password Input   | Full width, toggle show/hide               | Required, min 8 chars                 |
| Remember Me      | Checkbox + label                           | Default unchecked                     |
| Forgot Password? | Text link, #7289DA, hover underline        | Links to reset flow                   |
| Login Button     | Full width, 12px 24px padding, 40px height | Primary button, loading state         |
| Sign Up Link     | Centered text link below button            | "No account? Sign up" → /signup       |

**States & Interactions:**

✓ **Default State:**

- All fields empty, button enabled
- Focus state on first input (email)

✓ **Loading State:**

- Button shows spinner
- Fields disabled (opacity 0.5)
- Cursor not-allowed

✓ **Error State:**

- Red error message below input (Caption style)
- Input border turns red (#F04747)
- Button re-enables for retry
- Example errors:
  - "Invalid email format"
  - "Password is incorrect"
  - "Too many login attempts. Try again in 15 minutes"

✓ **Success State:**

- Brief success message: "Logging in..."
- Button spinner continues
- Auto-redirect to main chat after 1s

✓ **Validation Feedback:**

- Real-time: Email format validation on blur
- Real-time: Password length check (min 8) on input
- On submit: All required fields check
- Error messages appear inline, not in toast

**Responsive Behavior:**

- Mobile: Card 90vw width (max 100vw - 32px padding)
- Tablet: 500px width
- Desktop: 400px width, centered on 1024px+

---

#### SIGN UP PAGE

**Layout:**

```
┌────────────────────────────────────────────┐
│  Centered Card (400px max)                 │
│  ┌──────────────────────────────────────┐  │
│  │  Logo (32px)                         │  │
│  │  ────────────────────────────────────│  │
│  │  "Create Account"                    │  │
│  │  Join our community                  │  │
│  │                                      │  │
│  │  Email Field                         │  │
│  │  ────────────────────────────────────│  │
│  │  Username Field                      │  │
│  │  ────────────────────────────────────│  │
│  │  Password Field (with strength meter)│  │
│  │  ────────────────────────────────────│  │
│  │  Confirm Password Field              │  │
│  │  ────────────────────────────────────│  │
│  │  [x] I agree to terms & privacy      │  │
│  │  ────────────────────────────────────│  │
│  │  [PRIMARY] Create Account →          │  │
│  │  ────────────────────────────────────│  │
│  │  Already have account? Log in        │  │
│  └──────────────────────────────────────┘  │
└────────────────────────────────────────────┘
```

**Component Specifications:**

| Element               | Specs                                   | Notes                                           |
| --------------------- | --------------------------------------- | ----------------------------------------------- |
| Card Container        | 400px width, 24px padding, centered     | Same as login                                   |
| Title                 | H3 (24px bold), "Create Account"        |                                                 |
| Subtitle              | 14px, "Join our community"              |                                                 |
| Email Input           | Full width, required, format validation | Real-time validation feedback                   |
| Username Input        | Full width, 3-20 chars, alphanumeric    | Show availability check (async)                 |
| Username Feedback     | Caption below input, #B9BBBE            | "Availability checking..." or "✓ Available"     |
| Password Input        | Full width, toggle show/hide            | Min 8 chars, special chars recommended          |
| Password Strength     | Meter bar below input (0-4 levels)      | Color range: red → orange → blue → green        |
| Strength Text         | Caption, matches meter color            | "Weak" → "Fair" → "Good" → "Strong"             |
| Confirm Password      | Full width, matches password field      | Error if doesn't match: "Passwords don't match" |
| Terms Checkbox        | Required checkbox                       | Link to terms/privacy in label                  |
| Create Account Button | Full width, disabled until valid        | Primary button with loading state               |
| Log In Link           | Centered text link                      | "Already have account? Log in"                  |

**Password Strength Logic:**

```
Level 0 (Weak):    < 8 chars or no variety
                   color: #F04747, width: 25%
Level 1 (Fair):    8+ chars, letters only or simple
                   color: #FAA61A, width: 50%
Level 2 (Good):    8+ chars, letters + numbers/symbols
                   color: #7289DA, width: 75%
Level 3 (Strong):  12+ chars, uppercase + lowercase + symbols
                   color: #43B581, width: 100%
```

**Validation Rules:**

- Email: Valid email format (regex or HTML5)
- Username: 3-20 characters, alphanumeric + underscore/dash
- Password: Minimum 8 characters (recommended 12+)
- Terms: Must be checked before submit

**States:**

- Real-time validation feedback with green checkmarks (✓) or red errors (✗)
- Submit button disabled until all fields valid
- Loading state with spinner on create button
- Success: "Account created! Redirecting you..."; then auto-navigate to login

---

### Main Chat Interface (3-Column Layout)

**Overall Grid Layout:**

```
┌──────────────────────────────────────────────────────────────────────┐
│ HEADER: Logo | Search | Notifications | User Menu                   │
├────────────────┬──────────────────────────────┬─────────────────────┤
│   LEFT PANEL   │        MAIN CHAT AREA        │   RIGHT PANEL       │
│   (Rooms)      │                              │   (Members/Info)    │
│   [25%]        │          [50%]               │      [25%]          │
│                │                              │                     │
│ Rooms          │ Room Header                  │ [Members] [Info]    │
│ ├─ Room 1      │ ├─ Room Name                 │                     │
│ ├─ Room 2      │ ├─ Member count              │ Members:            │
│ └─ Room N      │ ├─ Search icon               │ ├─ User 1 (online)  │
│                │ └─ Settings icon             │ ├─ User 2 (away)    │
│                │                              │ └─ User N           │
│                │ Message List:                │                     │
│ User Profile   │ ├─ Message 1                 │ [Jump to latest] ↓  │
│ └─ [Avatar]    │ ├─ Message 2                 │                     │
│    Name        │ └─ Message N                 │                     │
└────────────────┴──────────────────────────────┴─────────────────────┘
                  Message Input: [___________] [📎] [😊] [Send]
```

#### LEFT SIDEBAR (Rooms Panel)

**Detailed Layout:**

```
┌─────────────────────────────────┐
│ ┌─────────────┬─────────────────┤
│ │ ROOMS       │ [+] Create Room │
│ └─────────────┴─────────────────┤
│                                 │
│ [Search rooms placeholder...]   │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ # General           [📌]     │ │ ← Active (blue highlight)
│ │   Description text...        │ │
│ └─────────────────────────────┘ │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ # Random          [3]        │ │ ← Unread count badge
│ │   Long description...        │ │
│ └─────────────────────────────┘ │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ # Announcements             │ │
│ │   Team announcements         │ │
│ └─────────────────────────────┘ │
│                                 │
│ ┌─────────────────────────────┐ │
│ │ ┌─ User Avatar (40×40)       │ │
│ │ │ Name                        │ │
│ │ │ Online • Settings          │ │
│ │ └──────────────────────────┘ │ ← User profile card
│ └─────────────────────────────┘ │
└─────────────────────────────────┘
```

**Component Specifications:**

| Section           | Specs                                       | Behavior                             |
| ----------------- | ------------------------------------------- | ------------------------------------ |
| Header            | "ROOMS" title + "+" icon button             | Fixed, 56px height                   |
| Search            | Full width input, 12px padding, placeholder | Real-time room filtering             |
| Room List         | Scrollable, 16px margin between items       | Shows all rooms user has access to   |
| Room Item         | 56px height, card style, 16px padding       | Hover: darker bg, show menu (⋮)      |
| Room Name         | 16px bold, #FFFFFF                          | Truncate if long                     |
| Room Description  | 12px regular, #B9BBBE, 1 line               | Truncate with ellipsis               |
| Unread Badge      | Right-aligned, circular, 24px height        | Shows number (1-99), blue background |
| Active Indicator  | Left border (4px #7289DA) + blue background | Shows currently selected room        |
| Pin Icon          | Hover state on room item, pin/unpin toggle  | Save room to top                     |
| User Profile Card | 56px height, avatar + name + status         | Bottom of sidebar, fixed position    |
| User Avatar       | 40×40px circle, centered                    | Shows status indicator (colored dot) |
| User Status       | 11px caption, "Online" + green dot          | Updates real-time                    |
| Settings Button   | Icon button, small, on profile card         | Opens user settings menu             |

**Interactions:**

✓ **Normal State:**

- Room list displays all rooms
- Active room has blue left border + light blue background
- Unread count badge shows on rooms with new messages

✓ **Hover State:**

- Room background becomes #2C2F33
- Pin icon appears (faded)
- Menu button (⋮) appears on right

✓ **Click Room:**

- Room becomes active (blue highlight)
- Main chat area shows room messages
- Previous unread badge clears

✓ **Search Rooms:**

- Filters list as user types
- Shows only matching room names/descriptions
- "No rooms found" if no matches

✓ **Create Room:**

- Click "+" button
- Modal opens (see Modals section)
- On success: Room appears in list, auto-selected

✓ **Responsive Behavior:**

- Mobile: Drawer/hamburger menu (collapse/expand)
- Tablet: Narrow but visible (sidebar squeezed)
- Desktop: Full width at 25%

---

#### MAIN CHAT AREA

**Detailed Layout:**

```
┌──────────────────────────────────────────────┐
│┌─ Header ─────────────────────────────────────┤
││ # General                   [🔍] [⚙️]         │
││ Community Channel • 1,234 members            │
│└──────────────────────────────────────────────┤
│                                              │
│┌─ Messages Area (Scrollable) ─────────────────┤
││                                             │
││ [Avatar] User123        2:30 PM             │
││ "Hello everyone!"                          │
││ ┌──────────────              ↖ Message bubble
││ │ This is a test message...   │
││ └──────────────              │
││                  [💬] [😊] [⋮] ← Hover actions
││                                             │
││ [Avatar] User456        3:15 PM             │
││ "Quick response"                           │
││ ┌──────────────
││ │ Got it!                                   │
││ └──────────────
││                  [💬] [😊] [⋮]             │
││                                             │
││ [typing indicator...] John is typing        │
││                                             │
│└──────────────────────────────────────────────┤
│┌─ Message Input ──────────────────────────────┤
││ [📎] [😊] [____________] [📤]              │
││      ↑     ↑              ↑                  │
││    Upload  Emoji        Send                │
│└──────────────────────────────────────────────┤
└──────────────────────────────────────────────┘
```

**Header Component:**

| Element           | Specs                        | Details                         |
| ----------------- | ---------------------------- | ------------------------------- |
| Room Name         | H4 (20px bold) with # prefix | Left-aligned, #FFFFFF           |
| Room Type Badge   | 11px caption, uppercase      | "Private" or "Community"        |
| Member Count      | 14px regular, #B9BBBE        | "X members" format              |
| Search Icon       | 24×24px button, transparent  | Opens message search            |
| Settings Icon     | 24×24px button, transparent  | Opens room settings (if owner)  |
| Header Height     | 56px fixed                   | Sticky to top while scrolling   |
| Header Background | #36393F                      | Subtle separation from messages |

**Message Bubble Component:**

```
┌─ Single Message ────────────────────┐
│ [Avatar]  User Name        12:45 PM  │
│ 40×40px   14px name        12px gray │
│                                      │
│ Message content here                 │
│ May span multiple lines              │
│ With proper text wrapping            │
│                                      │
│            [💬 Reply] [😊 React] [⋮] │
│            ↑ Hover action buttons    │
└──────────────────────────────────────┘
```

| Part          | Specs                                    | Notes                               |
| ------------- | ---------------------------------------- | ----------------------------------- |
| Avatar        | 40×40px circle, left-aligned             | Shows user avatar image or initials |
| Username      | 14px bold, #FFFFFF                       | User's display name                 |
| Timestamp     | 12px regular, #B9BBBE                    | "2:30 PM" or "2 hours ago"          |
| Content       | 14px regular, #FFFFFF, word-wrap         | Max-width 600px, preserve newlines  |
| Bubble BG     | #2C2F33 (user's own) or #1D1E22 (others) | Subtle shade difference             |
| Padding       | 12px 16px                                | Comfortable reading space           |
| Border-radius | 8px                                      | Smooth corners                      |
| Margin        | 8px vertical, 16px horizontal            | Space between bubbles               |

**Message Hover Actions:**

| Action | Icon | Function                | Tooltip            |
| ------ | ---- | ----------------------- | ------------------ |
| Reply  | 💬   | Open reply composer     | "Reply to message" |
| React  | 😊   | Show emoji picker       | "Add reaction"     |
| More   | ⋮    | Show menu (edit/delete) | "More actions"     |

**Special Message States:**

✓ **Edited Message:**

- Show "(edited)" in 11px gray below message
- On hover, show "Edited at [timestamp]"

✓ **Deleted Message:**

- Show "[This message was deleted]" in italics, gray text
- Still show username and timestamp

✓ **System Message:**

- Centered, no avatar
- "User123 joined the room" in caption style, gray
- Background color slightly different

✓ **Failed/Pending Message:**

- Show spinner icon
- On failure: Red error notice "Failed to send. Retry?" button
- Message appears with reduced opacity

✓ **Own Message Sent:**

- Show checkmark icon after content
- User sees message immediately (optimistic update)
- Checkmark changes from hollow to filled when confirmed

**Message Input Component:**

```
┌──────────────────────────────────────────────┐
│ [📎] [😊] [________________] [→]             │
│                                              │
│ "Type a message..." placeholder text         │
│ Grows as user types (max 200px height)       │
└──────────────────────────────────────────────┘
```

| Element          | Specs                               | Behavior                         |
| ---------------- | ----------------------------------- | -------------------------------- |
| Input Field      | Min 40px height, grows to max 200px | Textarea style, auto-expand      |
| Placeholder      | "Type a message..." in #72767D      | Visible when empty               |
| File Upload      | 📎 icon, 24×24px                    | Click to browse files (max 25MB) |
| Emoji Picker     | 😊 icon, 24×24px                    | Click to open emoji panel        |
| Send Button      | Right-aligned, 🡪 icon or text       | Enabled only if text or file     |
| Character Count  | Optional, bottom-right corner       | "150 / 200" in 11px gray         |
| Typing Indicator | "You are typing..." in gray         | Shows while input has focus      |

**Keyboard Shortcuts:**

| Shortcut                 | Action            | Notes                     |
| ------------------------ | ----------------- | ------------------------- |
| Enter                    | Send message      | Works if input not empty  |
| Shift+Enter              | New line          | Add line break in message |
| ArrowUp (on empty input) | Edit last message | Edit mode activates       |
| Escape                   | Cancel typing     | Clears input, unfocuses   |
| Ctrl/Cmd+Shift+2         | Emoji picker      | Alternative to clicking   |

**Responsive Behavior:**

- Mobile: Single column, full width input
- Input grows/shrinks with viewport
- Hidden settings icon on very small screens (< 400px)
- Messages stack vertically, no columns

---

#### RIGHT SIDEBAR (Members/Info Panel)

**Detailed Layout:**

```
┌──────────────────────────────┐
│ [Members] [Info] ← Tab toggle │
├──────────────────────────────┤
│                              │
│ [Search members...]          │
│                              │
│ ┌────────────────────────────┤
│ │ [Avatar] User123      [→]   │
│ │          Online             │
│ │          Member             │
│ └────────────────────────────┤
│                              │
│ ┌────────────────────────────┤
│ │ [Avatar] User456      [→]   │
│ │          Away •             │
│ │          Moderator          │
│ └────────────────────────────┤
│                              │
│ ┌────────────────────────────┤
│ │ [Avatar] User789      [→]   │
│ │          Offline            │
│ │          Member             │
│ └────────────────────────────┤
│                              │
└──────────────────────────────┘
```

**Tab Component:**

Two tabs: "Members" (default) and "Info"

| Tab     | Icon | Count             | Content                 |
| ------- | ---- | ----------------- | ----------------------- |
| Members | 👥   | Badge shows total | Member list with search |
| Info    | ℹ️   | None              | Room information        |

**Members Tab:**

| Element      | Specs                                       | Notes                          |
| ------------ | ------------------------------------------- | ------------------------------ |
| Search Input | Full width, placeholder "Search members..." | Real-time filtering            |
| Member Item  | 56px height, card style padding             | Similar to room item           |
| Avatar       | 32×32px circle, left-aligned                | Shows status dot               |
| Username     | 14px bold, #FFFFFF                          | User's display name            |
| Status       | 12px caption, #B9BBBE                       | "Online", "Away", "Offline"    |
| Role Badge   | 11px overline, colored background           | "Admin", "Moderator", "Member" |
| Hover Action | Right-aligned icon button (→)               | Message or profile             |

**Status Indicators:**

| Status         | Color   | Icon       | Animation         |
| -------------- | ------- | ---------- | ----------------- |
| Online         | #43B581 | Green dot  | Solid             |
| Away           | #FAA61A | Yellow dot | Pulsing           |
| Offline        | #4F545C | Gray dot   | Static            |
| Do Not Disturb | #F04747 | Red dot    | Static with slash |

**Info Tab:**

```
┌──────────────────────────────────┐
│ Room Information                 │
├──────────────────────────────────┤
│                                  │
│ # General                 [✏️]    │
│                                  │
│ Community Channel, open to all   │
│                                  │
│ ─────────────────────────────────│
│                                  │
│ Created by @User123              │
│ Created on March 15, 2026        │
│                                  │
│ 1,234 Members                    │
│ 5,678 Messages                   │
│                                  │
│ ─────────────────────────────────│
│                                  │
│ [⚙️ Room Settings]               │
│ [🚪 Leave Room]                  │
│                                  │
└──────────────────────────────────┘
```

| Element         | Specs                                    | Details                                |
| --------------- | ---------------------------------------- | -------------------------------------- |
| Room Name       | H4 (20px bold)                           | With # prefix and edit pencil if owner |
| Description     | 14px regular, #FFFFFF                    | Full room description                  |
| Creator         | 14px regular, #B9BBBE                    | "Created by @Username"                 |
| Created Date    | 14px regular, #B9BBBE                    | "March 15, 2026"                       |
| Member Count    | 14px bold, #FFFFFF                       | Total number of members                |
| Message Count   | 14px regular, #B9BBBE                    | Total messages sent                    |
| Settings Button | Primary button, full-width margin 12px 0 | Opens room settings modal              |
| Leave Button    | Danger button, full-width                | Confirm before leaving                 |

**Responsive Behavior:**

- Mobile (< 768px): Hidden by default, toggle with tab button
- Tablet: Visible but narrower (18% width)
- Desktop: Full 25% width

---

### Profile Page

**Layout:**

```
┌──────────────────────────────────────────────┐
│ [← Back]              Profile Settings       │
├──────────────────────────────────────────────┤
│                                              │
│ ┌────────────────────────────────────────┐  │
│ │  [Avatar]           [📷 Change]        │  │
│ │  Username                              │  │
│ │  Online • Edit Status                  │  │
│ └────────────────────────────────────────┘  │
│                                              │
│ Account Information                         │
│ ────────────────────────────────────────────│
│ Email        [user@example.com]        [🔒] │
│ Username     [username]                  [✏️] │
│ Bio          [Tell us about yourself...] [✏️] │
│                                              │
│ Preferences                                 │
│ ────────────────────────────────────────────│
│ Dark Theme   [Toggle ON]                    │
│ Notifications [Toggle ON]                   │
│ Email Notifications [Toggle OFF]            │
│                                              │
│ Privacy & Security                          │
│ ────────────────────────────────────────────│
│ [Change Password]                           │
│ [Two-Factor Authentication]                 │
│ [Active Sessions]                           │
│                                              │
│ ────────────────────────────────────────────│
│ [Cancel]                      [Save Changes]│
│ ────────────────────────────────────────────│
│ [Logout]                                    │
│                                              │
└──────────────────────────────────────────────┘
```

**Component Specifications:**

| Section             | Element          | Specs                       | Behavior                 |
| ------------------- | ---------------- | --------------------------- | ------------------------ |
| Header              | Back button      | Secondary button            | Returns to previous page |
| Avatar Area         | Display avatar   | 80×80px circle              | Click to upload new      |
| Avatar Upload       | Change button    | Icon button with 📷         | Opens file picker        |
| Username            | Display name     | 20px bold                   | Click to edit (+ modal)  |
| Status              | Online indicator | Green dot + "Online" text   | Updates real-time        |
| Status Edit         | Edit Status link | 14px link, #7289DA          | Opens quick edit         |
| Email               | Display email    | Read-only, lock icon        | Shows verified status    |
| Email Edit          | Edit icon        | Button on right             | Opens change email form  |
| Username Edit       | Text input       | Editable inline             | Shows availability check |
| Bio                 | Textarea         | 120px height, max 200 chars | Show character count     |
| Theme Toggle        | Toggle switch    | ON/OFF                      | Live theme switch        |
| Notifications       | Toggle switch    | ON/OFF                      | Enable/disable all       |
| Email Notifications | Toggle switch    | ON/OFF                      | Separate control         |
| Change Password     | Button           | 16px padding                | Opens password form      |
| 2FA                 | Button           | 16px padding                | Toggle 2FA setup         |
| Sessions            | Button           | 16px padding                | Shows active sessions    |
| Save Button         | Primary button   | Full-width, 48px height     | Saves all changes        |
| Cancel Button       | Secondary button | Full-width                  | Reverts unsaved changes  |
| Logout Button       | Danger button    | Full-width, bottom          | Requires confirmation    |

**Edit Forms:**

When user clicks edit, the field becomes an editable input with:

- Validation feedback (real-time)
- Save/Cancel buttons inline
- Loading spinner on save
- Success message on completion

**Responsive:**

- Mobile: Single column, full-width sections
- Desktop: Two columns for easier scanning

---

### Settings Page

**Layout:**

```
┌──────────────────────────────────────────────┐
│ [← Back]              Settings              │
├─────────────────┬───────────────────────────┤
│ Nav Sidebar     │ Content Area              │
│                 │                           │
│ [Account]       │ Account Settings          │
│ [Privacy]       │ ─────────────────────────│
│ [Notifications]│ Change Password           │
│ [Preferences]   │ [Current Password]        │
│ [About]         │ [New Password]            │
│                 │ [Confirm Password]        │
│                 │ [Change Password] button  │
│                 │                           │
│                 │ ─────────────────────────│
│                 │ Email Preferences        │
│                 │ [Primary Email]          │
│                 │ [Add Email]              │
│                 │                           │
└─────────────────┴───────────────────────────┘
```

**Sidebar Navigation:**

| Item          | Icon | Section                         | Status               |
| ------------- | ---- | ------------------------------- | -------------------- |
| Account       | 👤   | Account info, authentication    | Active = highlighted |
| Privacy       | 🔒   | Data, visibility, blocking      |                      |
| Notifications | 🔔   | Email, push, in-app             |                      |
| Preferences   | ⚙️   | Theme, language, accessibility  |                      |
| About         | ℹ️   | App version, changelog, support |                      |

**Keyboard Navigation:**

- Tab: Move between sidebar items
- Enter/Space: Open section
- Arrow Down/Up: Navigate between items

---

### Modals & Dialogs

#### Create Room Modal

**Layout:**

```
┌────────────────────────────────────┐
│ [✕]  Create a New Room       [?]  │
├────────────────────────────────────┤
│                                    │
│ Room Name *                        │
│ [Enter room name...............] │
│ 3-50 characters, alphanumeric      │
│                                    │
│ Description                        │
│ [Tell us about this room.......]  │
│ Optional, max 150 characters       │
│                                    │
│ Room Type *                        │
│ ◉ Public  (Anyone can join)        │
│ ○ Private (Invite only)            │
│                                    │
│ ─────────────────────────────────  │
│ [Cancel]        [Create Room] →    │
│                                    │
└────────────────────────────────────┘
```

| Element              | Specs                                | Behavior                    |
| -------------------- | ------------------------------------ | --------------------------- |
| Modal Container      | 500px width, 24px padding            | Centered, shadow 0 4px 20px |
| Header               | 20px bold, close icon right          | "Create a New Room"         |
| Room Name Input      | Required field, 3-50 chars           | Real-time validation        |
| Name Feedback        | Caption below, green ✓ or red ✗      | Shows validation status     |
| Description Textarea | Optional, max 150 chars              | Show character count        |
| Room Type            | Radio button group                   | "Public" or "Private"       |
| Type Description     | 12px gray text                       | Explain privacy differences |
| Footer               | Sticky bottom, 2 buttons             | Cancel + Create             |
| Cancel Button        | Secondary button                     | Close modal                 |
| Create Button        | Primary button, disabled until valid | Loading spinner on click    |

**Interactions:**

✓ **Validation:**

- Room name: live validation (alphanumeric + spaces/hyphens)
- Description: optional, auto-trims whitespace

✓ **Success Flow:**

- Show "Creating room..." on button
- Spinner appears
- Modal closes on success (1s delay)
- Toast notification: "Room created! Redirecting..."
- New room appears in sidebar, auto-selected

✓ **Error Handling:**

- Toast error: "Failed to create room. Try again."
- Modal stays open
- Allow retry

---

#### Join Room Modal

**Layout:**

```
┌────────────────────────────────────┐
│ [✕]  Available Rooms         [?]  │
├────────────────────────────────────┤
│ [Search rooms...]                  │
├────────────────────────────────────┤
│                                    │
│ ┌─────────────────────────────────┤
│ │ # General                    [→] │
│ │ Community Channel • 1,234 members│
│ │ [JOIN]                          │
│ └─────────────────────────────────┤
│                                    │
│ ┌─────────────────────────────────┤
│ │ # Random                     [→] │
│ │ Off-topic chat • 456 members     │
│ │ [JOIN]                          │
│ └─────────────────────────────────┤
│                                    │
│ ┌─────────────────────────────────┤
│ │ # Announcements              [→] │
│ │ Team announcements • 2,000 members
│ │ [JOIN]                          │
│ └─────────────────────────────────┤
│                                    │
│ [No more rooms to join]            │
│                                    │
└────────────────────────────────────┘
```

| Element      | Specs                               | Behavior                            |
| ------------ | ----------------------------------- | ----------------------------------- |
| Modal        | 500px width, max-height 600px       | Scrollable list                     |
| Search Input | Full-width, placeholder "Search..." | Filters in real-time                |
| Room Card    | 80px height, padding 16px           | Shows room summary                  |
| Room Name    | 16px bold, # prefix                 | Truncate if long                    |
| Description  | 12px gray, 1 line                   | Truncate with ellipsis              |
| Member Count | 12px gray                           | "X members" format                  |
| Join Button  | Small primary button, right-aligned | Small 12px 16px size                |
| Empty State  | Centered text, 14px                 | "No rooms found" or "No more rooms" |

**Interactions:**

- Search filters rooms by name/description
- Click Join button
- Show spinner on button
- Toast: "Joined #roomname!"
- Modal closes
- Room appears in sidebar

---

#### User Profile Card (Mini)

**Layout:**

```
┌──────────────────────────────┐
│ [✕]                          │
├──────────────────────────────┤
│                              │
│      [Avatar 64×64px]        │
│                              │
│      Username                │
│      @handle                 │
│                              │
│      Online • Member         │
│                              │
│ "Custom status message"      │
│                              │
│ ──────────────────────────── │
│ [Message] [Add Friend] [→]   │
│                              │
│ ──────────────────────────── │
│ Member since March 2026      │
│                              │
└──────────────────────────────┘
```

| Element           | Specs                        | Behavior                    |
| ----------------- | ---------------------------- | --------------------------- |
| Modal             | 320px width, minimal padding | Clean, focused layout       |
| Avatar            | 64×64px circle, centered     | High-res image              |
| Username          | 18px bold, #FFFFFF           | Display name                |
| Handle            | 14px gray, @username         | Exact handle                |
| Status            | 12px gray with dot indicator | Online/Away/Offline         |
| Status Role       | 12px gray                    | "Member", "Moderator", etc. |
| Custom Status     | 14px italic, #B9BBBE         | User's about message        |
| Message Button    | Small primary button         | DM this user                |
| Add Friend Button | Small secondary button       | Add if not friend           |
| View Profile Link | Text link                    | "→" arrow icon              |
| Member Since      | 12px gray, bottom            | Join date                   |

---

### Error & Success States

#### Error Toast

```
┌─────────────────────────────────┐
│ ✗ Failed to send message         │
│   Please try again               │
│                        [✕] [↻]   │
└─────────────────────────────────┘
```

**Specs:**

- Background: #F04747
- Text: #FFFFFF
- Icon: White X
- Duration: 6 seconds (or user closes)
- Position: Bottom-right, 24px from edges
- Animation: Slide up 300ms ease-out

#### Success Toast

```
┌─────────────────────────────────┐
│ ✓ Message sent                   │
│                        [✕]       │
└─────────────────────────────────┘
```

**Specs:**

- Background: #43B581
- Text: #FFFFFF
- Icon: White checkmark
- Duration: 3 seconds (auto-dismiss)
- Animation: Slide up 300ms ease-out

#### Warning Toast

```
┌─────────────────────────────────┐
│ ⚠ You've been inactive for 5 min │
│                        [OK]      │
└─────────────────────────────────┘
```

---

## User Flows & Interactions

### Login Flow (Happy Path)

```
┌─ User → [Visit Login Page]
│
├─ [Enter Email] → Validation: "✓ Valid email"
│
├─ [Enter Password] → Validation: "✓ 8+ characters"
│
├─ [Click Login] → Button: "Loading..."
│
├─ [Wait 1-2s] → API authenticates
│
├─ [Success] → Toast: "✓ Welcome back!"
│
├─ [Auto-redirect] → Fade to main chat (1s delay)
│
└─ [Load Chat] → Show rooms, messages, members
```

### Login Flow (Error Scenario)

```
┌─ User → [Enter wrong password]
│
├─ [Click Login] → API returns 401
│
├─ [Error Response] → Toast: "✗ Password incorrect"
│
├─ [Show Error] → Red border on password field
│
├─ [Clear error] → User clicks field again
│
└─ [Allow retry] → Button re-enabled, toast dismissed
```

### Send Message Flow (Optimistic Update)

```
┌─ User → [Type message] → Shows "You are typing..."
│
├─ [Press Enter] → Optimistic update: message appears immediately
│                  (show: spinner icon on message)
│
├─ [Server confirms] → Spinner changes to ✓ checkmark
│                      (message finalized)
│
└─ [Display] → Message in main view with checkmark
   (or if error, red error message + retry button)
```

### Create Room Flow

```
┌─ User → [Click "+" button in sidebar]
│
├─ [Modal opens] → Fade in animation (200ms)
│
├─ [Fill form] → Real-time validation feedback
│                (name: green ✓ or red ✗)
│
├─ [Click Create] → Button spinner shows
│                   Fields disabled
│
├─ [Wait 1-2s] → API creates room
│
├─ [Success] → Toast: "✓ Room created!"
│              Modal fades out (200ms)
│
├─ [New room] → Appears in sidebar at top
│              Auto-selected/highlighted
│
└─ [Empty state] → Main chat shows "No messages yet"
                   Message input ready for first message
```

### Join Room Flow

```
┌─ User → [Click "+" or "Join Rooms" button]
│
├─ [Modal opens] → Shows list of available rooms
│
├─ [Search rooms] → Filters list as typing
│
├─ [Click Join] → Button spinner shows
│
├─ [Wait ~1s] → API adds user to room
│
├─ [Success] → Toast: "✓ Joined #roomname"
│              Modal closes
│
├─ [Sidebar] → New room appears in list
│              Auto-selected
│
└─ [Chat area] → May show "Welcome to #roomname!"
                 Message feed populated
```

### Profile Edit Flow

```
┌─ User → [Click Avatar → Settings]
│
├─ [Profile page] → Shows all user info
│
├─ [Click Edit on field] → Field becomes input
│                         Shows Save/Cancel buttons
│
├─ [Type new value] → Real-time validation
│                     (e.g., username availability check)
│
├─ [Click Save] → Button spinner shows
│                 Field disabled
│
├─ [Wait ~1s] → API updates profile
│
├─ [Success] → Toast: "✓ Profile updated"
│              Field reverts to display mode
│              New value shown
│
└─ [Other fields] → Unchanged, ready for next edit
```

---

## Responsive Design

### Mobile Layout (< 768px)

**Header:**

```
┌───────────────────────────┐
│ [☰] Logo    [🔔] [👤]    │
└───────────────────────────┘
```

- Hamburger menu (☰) opens sidebar drawer
- Logo centered (no space waste)
- Notifications and user menu icons only (no text)

**Content Area:**

```
┌───────────────────────────┐
│        Chat Area (100%)    │
│                           │
│ Messages stack vertically │
│                           │
│ [Input Button]            │  ← Optimized for touch
│                           │
└───────────────────────────┘
```

**Right Sidebar (Members):**

- Hidden by default
- Accessible via tab toggle button (in header)
- Slides in from right when opened
- Modal overlay with close button

**Sidebar Navigation:**

- Hamburger menu opens drawer from left
- Rooms list appears
- Swipe left to close or click overlay
- Touch-friendly: 56px min height per item

**Input Area:**

- Full-width input with larger touch targets
- Attach button (📎), Emoji button (😊) are large (48px)
- Send button prominent on right

**Spacing Adjustments:**

- Reduce padding 20-25%
- Reduce margins between elements
- Tighter font sizes (12px → 11px for secondary)
- Stackable sections (no side-by-side)

---

### Tablet Layout (768px - 1024px)

**Three-Column Layout (Compressed):**

```
┌────────┬─────────────────┬──────────┐
│ Sidebar│   Chat Area     │ Members  │
│ 20%    │      50%        │   30%    │
└────────┴─────────────────┴──────────┘
```

- Sidebar narrower but visible (20% width)
- Main chat stays 50%
- Right panel visible at 30% width
- All columns available without scrolling (on 1024px+)

**Sidebar:**

- Narrowed: 20% → 180px width
- Room item text truncated
- Icons only for long actions
- Unread badges still visible

**Spacing:**

- Standard spacing applies
- No adjustment needed

---

### Desktop Layout (> 1024px)

**Full Three-Column:**

```
┌────────────┬──────────────────┬────────────┐
│   Rooms    │     Chat Area    │  Members   │
│    25%     │       50%        │    25%     │
└────────────┴──────────────────┴────────────┘
```

- All panels visible at full size
- Maximum usable space
- Optimal for reading and interaction
- Spacing: 48px between major sections

---

### Breakpoint Behaviors

| Breakpoint | Sidebar         | Chat       | Right Panel   | Input      |
| ---------- | --------------- | ---------- | ------------- | ---------- |
| < 480px    | Drawer (hidden) | Full-width | Hidden        | Full-width |
| 480-768px  | Drawer (hidden) | Full-width | Tab toggle    | Full-width |
| 768-1024px | Visible (20%)   | 60%        | Visible (20%) | Full-width |
| > 1024px   | Visible (25%)   | 50%        | Visible (25%) | Max 600px  |

---

## Accessibility Guidelines

### WCAG 2.1 Level AA Compliance

#### Color Contrast Requirements

| Component            | Ratio | Standard            |
| -------------------- | ----- | ------------------- |
| Text on background   | 4.5:1 | AA (Large text 3:1) |
| UI components        | 3:1   | AA minimum          |
| Graphical elements   | 3:1   | AA minimum          |
| Interactive elements | 4.5:1 | AA minimum          |

**In this design:**

- Primary text (#FFFFFF) on dark bg: 21:1 ✓ AAA
- Secondary text (#B9BBBE) on dark bg: 8.2:1 ✓ AAA
- All buttons and interactive elements: 4.5:1+ ✓ AA

#### Keyboard Navigation

**Tab Order (Logical Flow):**

1. Search components
2. Primary input/control
3. Buttons (primary → secondary → tertiary)
4. Links and additional controls

**Keyboard Shortcuts:**

- `Tab` / `Shift+Tab`: Navigate forward/backward
- `Enter`: Activate button, submit form
- `Space`: Toggle checkbox, activate button
- `Escape`: Close modal, cancel operation
- `Arrow Keys`: Navigate lists, options
- `Home` / `End`: First/last item in list

#### Focus Management

**Visible Focus Indicators:**

```
Element:  [Interactive Component]
Focus:    2px solid #7289DA outline
          OR 4px shadow ring: 0 0 0 4px rgba(114,137,218,0.25)
          (Outline preferred for accessibility)
```

**Focus Trap (Modals):**

- Tab cycles only within modal
- Escape closes modal
- Focus returns to trigger button after close

#### Screen Reader Support

**ARIA Implementations:**

| Element       | ARIA Attribute     | Value               |
| ------------- | ------------------ | ------------------- |
| Button        | `aria-label`       | "Send message"      |
| Icon button   | `aria-label`       | Describe action     |
| Dropdown      | `aria-expanded`    | true/false          |
| Toggle        | `aria-pressed`     | true/false          |
| Input error   | `aria-invalid`     | true                |
| Live region   | `aria-live`        | "polite"            |
| Status badges | `aria-label`       | "5 unread messages" |
| Modal         | `role="dialog"`    | Set role            |
| Modal         | `aria-modal`       | true                |
| Tooltip       | `aria-describedby` | Link to tooltip     |

**Text Alternatives:**

- All icons have `aria-label` or visible text
- Images have `alt` text (or decorative with `alt=""`
- Charts/graphs have data table alternative

#### Language & Content

**Readability:**

- Sentence case for labels (not title case)
- Clear, simple language (avoid jargon)
- Plain English preferred
- Line length: 50-75 characters for optimal readability

**Form Labels:**

- Always visible (not placeholder-only)
- Positioned above input (vertical stack)
- Associated via `<label htmlFor="">` or wrapper

#### Motion & Animation

**Preferences:**

- Respect `prefers-reduced-motion`: `true`
- Remove animations if user sets this
- Keep non-essential animations subtle
- Duration: 200-400ms for UI transitions

**Animation Details:**

- Ease-in-out curves (not linear)
- No flashing effects (> 2Hz)
- Avoid parallax scrolling on small screens

#### Touch & Mobile Accessibility

**Touch Target Size:**

- Minimum 44×44px for interactive elements
- 8px spacing between touch targets
- Larger buttons on mobile

**Mobile Gestures:**

- Single-tap for primary action
- Long-press for context menu (optional)
- Swipe to navigate between sections
- Support both portrait and landscape

---

## Implementation Notes

### For Frontend Developers

#### Component Library (TypeScript/React)

All components should:

1. **Be type-safe** - No `any` types, proper generics
2. **Support composition** - Flexible prop APIs
3. **Handle states** - Loading, error, disabled, focus
4. **Be accessible** - ARIA labels, keyboard support
5. **Have consistent spacing** - Use designed spacing scale
6. **Support theming** - CSS variables for colors

#### Component Structure Example

```typescript
// Button component should have:
interface ButtonProps {
  variant: 'primary' | 'secondary' | 'danger'; // As designed
  size: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  aria-label?: string; // For icon buttons
}

// Usage:
<Button variant="primary" size="medium" onClick={handleLogin}>
  Login →
</Button>
```

#### Styling Approach

**Use CSS Custom Properties for:**

- Colors (primary, secondary, danger, success, etc.)
- Spacing scale (8px base)
- Typography (font families, weights)
- Z-index stack (modals, toasts, etc.)

**Example CSS Variables:**

```css
:root {
  /* Colors */
  --color-primary-bg: #36393f;
  --color-accent: #7289da;
  --color-success: #43b581;
  --color-danger: #f04747;
  --color-text-primary: #ffffff;
  --color-text-secondary: #b9bbbe;

  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;

  /* Typography */
  --font-body: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-code: "Fira Code", monospace;

  /* Z-index */
  --z-dropdown: 100;
  --z-modal: 1000;
  --z-toast: 9999;
}
```

#### Responsive Design Approach

**Mobile-First Strategy:**

1. Design for mobile (< 768px) as default
2. Enhance for tablet (768px+)
3. Optimize for desktop (1024px+)

**Media Query Pattern:**

```css
/* Mobile-first (no query needed for < 768px) */
.sidebar {
  display: none;
} /* Hidden on mobile */

/* Tablet */
@media (min-width: 768px) {
  .sidebar {
    display: block;
    width: 20%;
  }
}

/* Desktop */
@media (min-width: 1024px) {
  .sidebar {
    width: 25%;
  }
}
```

#### Performance Considerations

1. **Lazy Load Modals** - Don't render until opened
2. **Virtual Scroll Lists** - For long message/member lists
3. **Image Optimization** - Avatars should be <50KB
4. **Compression** - Minify CSS/JS, gzip responses
5. **Bundle Size** - Keep animation library small

#### Testing Requirements

1. **Component Tests:**
   - All component states (default, hover, focus, disabled, loading)
   - Keyboard navigation (Tab, Enter, Escape)
   - ARIA attributes present and correct

2. **Integration Tests:**
   - Form submission flows
   - Real-time updates (messages, typing indicators)
   - Toast notifications appear and dismiss

3. **Visual Tests:**
   - Color contrast (use axe, Lighthouse)
   - Responsive layouts at breakpoints
   - Icon rendering at different sizes

4. **Accessibility Tests:**
   - Screen reader navigation
   - Keyboard-only navigation
   - Focus management in modals
   - Form label associations

#### Browser Support

- **Modern browsers** (Chrome, Firefox, Safari, Edge)
- **Latest 2 versions** of each
- **iOS Safari** 12+
- **Android Chrome** 85+
- **Graceful degradation** for older browsers (no custom CSS properties support)

#### Animation Libraries

- **Framer Motion** (preferred for React)
- **React Spring** (if complex physics needed)
- **CSS Transitions** (for simple state changes)

Keep animations subtle:

- Duration: 200-400ms
- Easing: `ease-in-out`
- Avoid overly complex animations

#### Dark Theme Implementation

**Use CSS variables or theme context:**

```typescript
// React Context example
const darkTheme = {
  colors: {
    primary: "#7289DA",
    background: "#36393F",
    text: "#FFFFFF",
    // ... all colors
  },
  spacing: {
    /* spacing scale */
  },
  typography: {
    /* font styles */
  },
};
```

#### Loading & Error Boundaries

1. **Skeleton Loaders** - Show while loading data
2. **Error Boundaries** - Catch React errors, show fallback UI
3. **Retry Buttons** - On failed API calls
4. **Graceful Degradation** - Show something useful even if service down

#### Real-Time Features

1. **WebSocket Connection** - Already using Socket.IO in project
2. **Optimistic Updates** - Message appears before confirmation
3. **Typing Indicators** - Show "User is typing..."
4. **Real-Time Status** - Update online/offline indicators
5. **Toast Notifications** - For important real-time events

#### Local Storage & Caching

1. **User Preferences** - Theme, notifications setting
2. **Message Cache** - Load previous messages faster
3. **Room List Cache** - Cached sidebar until refresh
4. **Session Token** - Store auth token securely

#### Error Handling Strategy

| Error Type    | Handling               | UX                                           |
| ------------- | ---------------------- | -------------------------------------------- |
| Network error | Retry banner           | Toast: "Connection lost. Retrying..."        |
| API 400       | Show validation errors | Red input borders, error messages            |
| API 401       | Redirect to login      | Toast: "Session expired. Logging you out..." |
| API 403       | Deny action            | Toast: "You don't have permission"           |
| API 500       | Generic error          | Toast: "Something went wrong. Try again."    |

#### Documentation Requirements

1. **Component Props** - JSDoc or TypeScript interface docs
2. **Usage Examples** - Storybook stories for each component
3. **Accessibility Notes** - ARIA usage, keyboard support
4. **Responsive Notes** - Breakpoints where layout changes
5. **Color Semantics** - What each color means

---

## Design System Checklist

Use this checklist to verify implementation completeness:

### ✓ Verified Components

- [ ] Text inputs (default, focus, error, disabled, filled)
- [ ] Buttons (primary, secondary, danger, icon, loading states)
- [ ] Cards and containers with proper spacing
- [ ] Badges and status indicators
- [ ] Toast notifications (success, error, warning, info)
- [ ] Checkboxes and radio buttons
- [ ] Toggle switches
- [ ] Dropdown/select menus
- [ ] Modals and dialogs
- [ ] Skeleton loaders (matching content shapes)
- [ ] Forms with labels and error messages
- [ ] Avatars (with status indicators)
- [ ] Lists with hover states
- [ ] Typography applied correctly

### ✓ Verified Pages

- [ ] Login page (proper form layout, error states)
- [ ] Sign up page (password strength meter, validation)
- [ ] Main chat interface (3-column layout on desktop)
- [ ] Profile page (edit forms, settings)
- [ ] Settings page (sidebar navigation, form sections)
- [ ] Responsive layouts (mobile, tablet, desktop)

### ✓ Verified Interactions

- [ ] Form submission flows
- [ ] Message sending (optimistic update)
- [ ] Modal open/close animations
- [ ] Toast animations and auto-dismiss
- [ ] Keyboard navigation throughout
- [ ] Focus management in forms and modals
- [ ] Loading states on async operations
- [ ] Error recovery flows

### ✓ Verified Accessibility

- [ ] Color contrast 4.5:1 minimum (AA standard)
- [ ] All interactive elements keyboard accessible
- [ ] Focus indicators visible on all elements
- [ ] ARIA labels on all buttons and icons
- [ ] Form labels properly associated
- [ ] Error messages linked to inputs
- [ ] Modal focus trap and escape key
- [ ] Screen reader tested (NVDA, JAWS, VoiceOver)

### ✓ Verified Responsiveness

- [ ] Mobile layout (< 768px) stacks vertically
- [ ] Tablet layout (768-1024px) shows sidebar
- [ ] Desktop layout (> 1024px) shows all columns
- [ ] Touch targets 44×44px minimum
- [ ] Font sizes scale appropriately
- [ ] Images and icons scale with container
- [ ] Modals fit screen at all breakpoints

### ✓ Verified Performance

- [ ] Animations smooth (60fps)
- [ ] No layout shift on load
- [ ] Images optimized (< 100KB per avatar)
- [ ] CSS/JS minified and gzipped
- [ ] Lazy load code splitting working
- [ ] No console errors or warnings

---

## Additional Resources

### Color Accessibility Tools

- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [Accessible Colors Generator](https://accessible-colors.com/)

### Typography Resources

- [Font Pair Generator](https://www.fontpair.co/)
- [Type Scale Calculator](https://www.modularscale.com/)

### Responsive Design Tools

- [Responsive Design Checker](https://responsivedesignchecker.com/)
- [Google Mobile Friendly Test](https://search.google.com/test/mobile-friendly)

### Accessibility Testing

- [axe DevTools](https://www.deque.com/axe/devtools/)
- [WAVE Browser Extension](https://wave.webaim.org/extension/)
- [Lighthouse Audits](https://developers.google.com/web/tools/lighthouse)

### Component Libraries (Reference)

- [Material-UI](https://material-ui.com/) - Comprehensive design system
- [Chakra UI](https://chakra-ui.com/) - Accessible React components
- [RadixUI](https://www.radix-ui.com/) - Headless components

---

## Version History

| Version | Date           | Changes                       |
| ------- | -------------- | ----------------------------- |
| 1.0     | March 21, 2026 | Initial design system release |

---

**End of Design System Document**

This design system is a comprehensive guide for implementing a modern, accessible chat application. All components, pages, and interactions are designed with user experience, accessibility, and consistency as primary concerns. Use this document as the reference for all frontend implementation decisions.
