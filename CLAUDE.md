# CLAUDE.md

RCF UNILAG website: Next.js 16 (App Router), React 19, Tailwind CSS v4, and shadcn-style primitives (`class-variance-authority`, Radix, `cn`). Animations use `motion/react`; icons use `lucide-react`. The path alias `@/` maps to `src/`.

Commands: `npm run dev`, `npm run build`, `npm run lint`.

---

## Theme Tokens & Colors

All colors live as CSS variables in `src/app/globals.css`. `:root` holds the values, and `@theme inline` exposes each one to Tailwind as `--color-*`. **Always use these tokens. Never hardcode hex, `rgb()` or `oklch()` values in components.**

- **In Tailwind classes:** `bg-primary`, `text-muted-foreground`, `border-border`, `stroke-primary`, `fill-secondary`, `from-brand-rose to-secondary`, and so on. Opacity modifiers work too, e.g. `bg-primary/85`.
- **In inline styles or SVG:** use `var(--primary)`. For transparency, use `color-mix(in oklch, var(--primary) 35%, transparent)`. Prefer `className="stroke-primary"` or `fill-primary` over `stroke`/`fill` attributes holding a literal color.
- **Dark mode is automatic.** It follows the OS/browser `prefers-color-scheme` setting. There is no `.dark` class, no toggle and no JS. `globals.css` redefines the tokens inside `@media (prefers-color-scheme: dark)`, and `dark:` utilities use the same media query (`@custom-variant dark`). `layout.tsx` sets `viewport.colorScheme = "light dark"`. Don't add a theme toggle, `next-themes` or class-based dark mode unless asked.
- **Use semantic surface and text tokens, never light-only colors.** Use `bg-background` for page backgrounds, `bg-card` for cards, `bg-muted` for soft section bands, `text-foreground` / `text-muted-foreground` for text, and `border-border` for borders. Do **not** use `bg-white`, `text-black`, `bg-gray-*`, `text-gray-*` or `border-gray-*` for content surfaces. If a light-mode value must stay exact and has no token, pair it with a `dark:` variant (e.g. `text-black dark:text-foreground`).
- **Fill vs accent.** Use `bg-primary-fill` / `bg-secondary-fill` for **solid backgrounds that carry white text** (buttons, badges, pills). Use `primary` / `secondary` for **text, strokes, rings, tints (`/10`, `/20`) and gradients**. In light mode the two are identical. In dark mode, `primary`/`secondary` are brighter so small text passes AA, while the `*-fill` tokens keep the exact brand color so white text stays AA.
- **The dark palette is one plum undertone (hue ≈345) with a brightness ladder for depth:** black nav/footer → `background` → `muted` band → `card` → `popover` → `accent`. Shadows don't show on dark, so give cards an edge with `dark:ring-1 dark:ring-border` (as `SermonCard` and `PillarCard` do).
- **Always-dark surfaces are fine as-is:** the black `Navigation` and `Footer`, photo heroes with `text-white`, image overlays (`bg-black/60`), and the dialog backdrop. Hovers on the black nav use `dark:hover:bg-white/15`, because `accent` is too dark to show there.
- **Inverse bands:** sections built with `bg-foreground` + `text-background` (`ScriptureBanner`, `TenureStorySection`) must also carry the `inverse-band` class. In dark mode it turns them into a rich plum stripe instead of a light panel.
- **`Button` variants in dark mode:**
  - `default` keeps the brand pink fill.
  - `black` becomes a warm off-white pill (`bg-foreground text-background`).
  - `white` becomes a soft off-white outline.
  - `outline` gets a `foreground/70` border, so it stays visible on photos and the black nav.
- **Test both schemes** with DevTools → Rendering → "Emulate CSS prefers-color-scheme".

### Color tokens (light values; dark values are in the `@media (prefers-color-scheme: dark)` block)

| Token (Tailwind name) | CSS variable | Light value | Dark value | Use for |
|---|---|---|---|---|
| `primary` | `--primary` | `oklch(0.57 0.21 358)` ≈ `#CF2677` | `oklch(0.66 0.19 358)` ≈ `#E85492` | Brand pink: text, swiggles, rings, tints |
| `primary-fill` | `--primary-fill` | = primary | `oklch(0.57 0.21 358)` (brand pink) | Solid pink backgrounds with white text |
| `primary-foreground` | `--primary-foreground` | `oklch(0.984 0.003 247.858)` | `oklch(0.985 0.005 345)` | Text on primary fills |
| `secondary` | `--secondary` | `oklch(0.53 0.18 319.29)` ≈ `#963FAC` | `oklch(0.66 0.15 319)` ≈ `#B971CC` | Brand purple: gradient end, text, tints |
| `secondary-fill` | `--secondary-fill` | = secondary | `oklch(0.53 0.18 319.29)` (brand purple) | Solid purple backgrounds with white text |
| `secondary-foreground` | `--secondary-foreground` | `oklch(0.984 0.003 247.858)` | `oklch(0.985 0.005 345)` | Text on secondary fills |

| `banner` | `--banner` | `#EAD9EE` (lavender-pink) | `oklch(0.25 0.05 322)` ≈ `#2D1930` (raised lavender-plum) | Feature banner surfaces that must stand out from the page and `muted` bands: the `/sermons` `PageHeroSimple` header and the home "Join us this Sunday" block. Use `bg-banner text-banner-foreground`. |
| `banner-foreground` | `--banner-foreground` | = foreground | = foreground | Text on `banner` (AA: 14.2:1 dark) |

Dark values for the rows below are in the `@media (prefers-color-scheme: dark)` block of `globals.css`. All dark neutrals share the plum hue. Surfaces get lighter in steps, so each layer separates from the one below it:

| Surface | Dark value |
|---|---|
| `background` | ≈ `#0F080C` |
| `muted` | ≈ `#21111A` (1.10:1 above page) |
| `banner` | ≈ `#2D1930` (1.22:1 above page) |
| `card` | ≈ `#31232B` (1.32:1 above page, 1.20:1 above muted) |
| `popover` | ≈ `#372730` |
| `accent` | ≈ `#45313C` |

Text tokens in dark mode: `foreground` ≈ `#F5EEF2`, `muted-foreground` ≈ `#B8A4B0`. The pink-tinted `border` is 16% and `input` is 22%. All text pairs stay at AA or above on every surface up to `popover`. If you lighten a surface, re-check `primary`/`secondary` text on it (≥ 4.5:1).

| Token (Tailwind name) | CSS variable | Light value | Use for |
|---|---|---|---|
| `brand-rose` | `--brand-rose` | `#E71A57` | Start of the brand heading gradient |
| `muted` | `--muted` | `oklch(0.9685 0.01 345.41)` = `#FAF2F6` | Soft pink page and section backgrounds |
| `muted-foreground` | `--muted-foreground` | `oklch(0.554 0.046 257.417)` | Secondary text |
| `background` / `foreground` | `--background` / `--foreground` | white / `oklch(0.129 0.042 264.695)` | Page base and body text |
| `card` / `card-foreground` | `--card` / `--card-foreground` | white / foreground | Cards |
| `popover` / `popover-foreground` | `--popover` / `--popover-foreground` | white / foreground | Popovers, menus |
| `accent` / `accent-foreground` | `--accent` / `--accent-foreground` | `oklch(0.968 0.007 247.896)` / `oklch(0.208 0.042 265.755)` | Hover backgrounds (ghost buttons) |
| `destructive` | `--destructive` | `oklch(0.577 0.245 27.325)` | Errors, destructive actions |
| `border` / `input` | `--border` / `--input` | `oklch(0.929 0.013 255.508)` | Borders, input outlines |
| `ring` | `--ring` | `oklch(0.704 0.04 256.788)` | Focus rings |
| `chart-1` … `chart-5` | `--chart-1` … `--chart-5` | various | Data visualisation |
| `sidebar*` | `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, … | shadcn defaults | Unused today |

**Brand heading gradient:** `bg-linear-to-r from-brand-rose to-secondary bg-clip-text text-transparent`. `PageHeroSimple` already applies it.

### Other theme tokens

- **Fonts:** `font-sans` (Geist Sans), `font-display` (Syne, used for headings), `font-mono` (Geist Mono).
- **Radius:** `--radius: 0.625rem`, which drives `rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-xl`.
- **Layout:** the `.section` class (max-width 7xl, centred, `6rem 1rem` padding).

### Remaining hardcoded colors (intentional, no matching token)

- `src/app/page.tsx`: the hero photo overlay `rgba(116,58,86,…)` → `rgba(26,0,12,…)` gradient.
- `src/components/navigation.tsx`: `rgba(0,0,0,0)` → `rgba(0,0,0,1)`. Motion interpolates between these strings, so they must stay literal values, not `var()`.
- `src/components/footer.tsx`: `#EEE` border on the Substack iframe.
- `src/components/fundraising-progress.tsx`: the `SonarProgress` dark panel `oklch(0.12 0.03 265)`.

If one of these needs reusing, promote it to a token in `globals.css` first: add it to `:root`, and add a `--color-*` entry under `@theme inline`.

---

## Custom UI Primitives & Reuse Rules

### Strict rules

1. **Check this list before writing any UI.** If an existing component fits, use it. If it almost fits, add a `cva` variant or a prop to it. Do not copy it into a new component or rebuild it from raw HTML and hand-written classes.
2. **Never write raw HTML elements where a primitive exists:**
   - Buttons and CTAs: use `Button`, never a plain `<button>`. For navigation, use `<Button asChild><Link href="…">…</Link></Button>`, not `<Link><Button/></Link>`.
   - Text fields: use `Input`, never a plain `<input>`.
   - Pills, tags and labels: use `Badge`.
   - Dividers: use `Separator`, not `<hr>` or a bordered `<div>`.
   - Loading states: use `Spinner`.
   - Modals: use the `Dialog*` components.
   - Sliders and carousels: use the `Carousel*` components (embla).
3. **Page top banners:** use `PageHeroSimple`, or build one from `PageHero`, `PageHeroContent`, `PageHeroHeading` and `PageHeroDescription`.
4. **Section containers:** use the `.section` class from `src/app/globals.css` (max-width 7xl, centred, `6rem 1rem` padding). Do not create new wrapper components for this.
5. **Decoration:** for a pink wavy underline, use `SwiggleLine`. For a hand-drawn circle, use `HandwrittenCircle`. Do not paste in new SVG paths for either.
6. **Styling:** always merge classes with `cn()` from `@/lib/utils`. Use the theme tokens listed under "Theme Tokens & Colors" above, never hex, `rgb()` or `oklch()` literals.
7. **New components:** create one only when nothing below fits. If it will be reused, put generic primitives in `src/components/ui/` and app-specific pieces in `src/components/`, then **add it to this list.**

### Generic primitives: `src/components/ui/`

| Component | File | Props / variants | Notes |
|---|---|---|---|
| `Button`, `buttonVariants` | `ui/button.tsx` | All `<button>` props, plus `variant`: `default` \| `destructive` \| `outline` \| `secondary` \| `ghost` \| `link` \| `black` \| `white`; `size`: `default` \| `sm` \| `lg` \| `xl` \| `icon` \| `icon-sm` \| `icon-lg`; `asChild?: boolean` | Rounded-full by default. `black`/`white` are the main site CTAs. |
| `Badge`, `badgeVariants` | `ui/badge.tsx` | All `<span>` props, plus `variant`: `default` \| `secondary` \| `destructive` \| `outline` \| `ghost` \| `link`; `asChild?` | |
| `Input` | `ui/input.tsx` | All `<input>` props | |
| `Separator` | `ui/separator.tsx` | Radix Separator props; `orientation` (default `horizontal`), `decorative` (default `true`) | |
| `Spinner` | `ui/spinner.tsx` | All `<svg>` props | Loader2 icon with `role="status"` |
| `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogOverlay`, `DialogPortal` | `ui/dialog.tsx` | Radix Dialog props. `DialogContent` takes `showCloseButton?` (default `true`); `DialogFooter` takes `showCloseButton?` (default `false`) | |
| `Carousel`, `CarouselContent`, `CarouselItem`, `CarouselPrevious`, `CarouselNext`, `type CarouselApi` | `ui/carousel.tsx` | `Carousel`: `opts?`, `plugins?`, `orientation?` (`horizontal` \| `vertical`), `setApi?`. Prev/Next take `Button` props (default `variant="outline" size="icon"`) | Embla-based; arrow keys work |
| `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `NavigationMenuIndicator`, `NavigationMenuViewport`, `navigationMenuTriggerStyle` | `ui/navigation-menu.tsx` | Radix NavigationMenu props; `NavigationMenu` takes `viewport?` (default `true`) | |
| `PageHero`, `pageHeroVariants` | `ui/page-hero.tsx` | `<div>` props, plus `variant`: `default` \| `primary` \| `secondary` \| `transparent`; `size`: `default` \| `sm` \| `lg` \| `compact` | Outer banner |
| `PageHeroContent` | `ui/page-hero.tsx` | `<div>` props, plus `align`: `center` \| `left` \| `right`; `maxWidth`: `sm` \| `md` \| `lg` \| `xl` | |
| `PageHeroHeading` | `ui/page-hero.tsx` | `<h1>` props, plus `size`: `default` \| `sm` \| `lg` \| `xl` | Uppercase display font |
| `PageHeroDescription` | `ui/page-hero.tsx` | `<p>` props | |
| `PageHeroSimple` | `ui/page-hero.tsx` | `heading: ReactNode`, `description?`, `headingSize?`, `actions?` (for CTA buttons), plus `align`, `maxWidth`, `variant`, `size` | All-in-one banner with the brand pink-to-purple gradient heading |
| `SwiggleLine` (**default export**) | `ui/swiggle.tsx` | `className?` | Pink wavy underline that draws itself when scrolled into view |

### Decorative and animation components

| Component | File | Props | Notes |
|---|---|---|---|
| `HandwrittenCircle` | `src/app/animated-circle.tsx` | `SVGMotionProps<SVGSVGElement>` | Hand-drawn circle that draws itself on view (`stroke-primary`) |
| `Flower`, `FlowerDrawn` | `src/components/icons.tsx` | `React.SVGProps<SVGSVGElement>` | Brand flower icons |
| `ShortSwiggleUnderline`, `LongSwiggleUnderline` | `src/components/icons.tsx` | `React.SVGProps<SVGSVGElement>` | Static underlines. Prefer the animated `SwiggleLine`. |
| `RadialRingProgress`, `LiquidFillProgress`, `DotGridProgress`, `SonarProgress` | `src/components/fundraising-progress.tsx` | `current?`, `donors?`, `goal?` (numbers) | Fundraising visuals with ₦ formatting and spring-animated counters |
| `TenureTimeline` | `src/components/tenure-timeline.tsx` | `data: { title: string; content: ReactNode }[]` | Timeline whose line fills as the page scrolls |

### App-level composites: `src/components/`

| Component | File | Props | Notes |
|---|---|---|---|
| `PillarCard` | `pillar-card.tsx` | `title`, `description`, `image`, `eyebrow?` (default "We are a people of"), `imageAlt?`, `ctaLabel?`, `ctaHref?`, `orientation?`: `image-left` \| `image-right` | Image plus overlapping card, with `SwiggleLine` under the title |
| `SermonCard` | `sermon-card.tsx` | `sermon: Sermon` | |
| `SermonThumbnail` | `sermon-thumbnail.tsx` | `youtubeUrl`, `title` | YouTube thumbnail with fallbacks. Uses `fill`, so the parent must be `relative`. |
| `SermonBrowser` | **`src/app/sermons/sermon-browser.tsx`** (client) | `initialSermons: Sermon[]` | The `/sermons` search + grid. Filters by title, speaker or description, then shows the results in "Load more" batches. It mounts the first 6 (`INITIAL_BATCH`) and adds 6 more (`BATCH_SIZE`) per click by slicing the list, so later `SermonCard` thumbnails aren't loaded until they're revealed. Any search or filter change resets it to 6 inside the change handler (not a `useEffect`). Shows a "Showing X of Y sermons" count, and a `Button variant="black" size="lg"` that hides once everything is visible. Add new filters to this component instead of building a second grid. |
| `QuickLinkCard` | `quick-link-card.tsx` | `link: QuickLink` | |
| `SocialLinks` | `social-links.tsx` | `content: SiteContent`, `className?` | |
| `CopyButton` | `copy-button.tsx` | `value: string`, `className?` | Copy-to-clipboard button with "Copied!" state |
| `RelativeTime` | `relative-time.tsx` | `dateStr: string`, `className?` | Renders `<time>` with a relative label |
| `NavLink` | `navlink.tsx` | Anchor props, plus `href`, `children`, `exact?`, `activeClassName?` | Active-aware link; sets `data-active` |
| `Navigation`, `useNavBackground`, `NAV_SCROLL_CONFIG` | `navigation.tsx` | — | Site header, rendered in the layout. Don't duplicate it. |
| `Footer` | `footer.tsx` | — | Site footer, rendered in the layout. Don't duplicate it. |

**About and tenure sections.** Import these from the barrel `@/components/about`:

| Component | Props |
|---|---|
| `StorySection`, `ScriptureBanner`, `MissionVisionSection`, `PillarsSection` | none |
| `TenureStorySection` | `tenure: Tenure`, `className?` |
| `TenureTeamSection` | `tenure: Tenure`, `isCurrent?` |
| `TenureGallerySection` | `images: string[]` |
| `TenureCarousel` | `slides: { type: "badged-image" \| "banner-image"; photoUrl?; name?; role?; imageUrl? }[]` |

### Hooks and utilities

- `cn(...inputs)` and `slugify(value)`: `src/lib/utils.ts`
- `useCopy({ timeout? })` returns `{ copied, copy }`: `src/hooks/use-copy.ts`
- `useIsMobile()` returns `true` below 768px: `src/hooks/use-mobile.ts`
- `useRelativeTime(dateStr)`: `src/hooks/use-relative-time.ts`
- `parseSpeechBlocks(speech)` and `renderSpeechInline(text, keyPrefix)`: `src/lib/speech-markdown.tsx`

### Known gaps and exceptions

- **There is no shared section-heading or eyebrow component.** Section headings in `src/app/page.tsx` and `src/components/about/*` are styled inline (`font-display font-bold tracking-tighter …`). Match that style. If you need it again, propose extracting a `SectionHeading` component instead of adding another copy.
- **Some existing raw `<button>`s are exceptions, not patterns to copy:** `CopyButton`, the dot indicators in `about/tenure-carousel.tsx`, and the thumbnail triggers in `about/tenure-gallery-section.tsx`.
