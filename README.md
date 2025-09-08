# Style Weaver

**Instantly capture and apply web styles to your designs.**

A browser extension and design tool plugin that extracts font styles from any webpage and applies them to design elements, ensuring visual consistency and improving workflow efficiency for designers.

## 🚀 Features

### Core Features

- **Instant Style Extraction**: Highlight text on any webpage to automatically detect and extract key font properties including font family, size, weight, style, color, line-height, letter-spacing, and paragraph spacing.

- **Figma/Sketch/XD Plugin Integration**: Plugin for popular design tools that allows users to paste or directly apply extracted styles to selected text layers within their design projects.

- **One-Click Style Application**: Apply captured styles to selected text layers in design tools with a single click or keyboard shortcut.

- **Style Management & Presets**: Save, organize, and recall frequently used or custom style profiles. Includes team sync for shared style libraries.

## 🏗️ Architecture

### Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS
- **State Management**: Zustand with persistence
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **Payments**: Stripe
- **Browser Extension**: Chrome Extension Manifest V3
- **Design Plugins**: Figma Plugin API

### Project Structure

```
style-weaver/
├── src/                          # Web app source
│   ├── components/              # React components
│   │   ├── StyleCaptureButton.jsx
│   │   ├── StylePreviewCard.jsx
│   │   └── UserMenu.jsx
│   ├── lib/                     # Core libraries
│   │   ├── supabase.js         # Database & auth
│   │   └── stripe.js           # Payment processing
│   ├── store/                   # State management
│   │   └── useStore.js
│   └── utils/                   # Utilities
│       └── styleExtractor.js
├── extension/                   # Browser extension
│   ├── manifest.json           # Extension config
│   ├── background.js           # Service worker
│   ├── content.js              # Content script
│   ├── popup.html              # Extension popup
│   └── popup.js                # Popup logic
├── figma-plugin/               # Figma plugin
│   ├── manifest.json           # Plugin config
│   ├── code.js                 # Main plugin code
│   └── ui.html                 # Plugin UI
└── docs/                       # Documentation
```

## 🛠️ Installation & Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- Stripe account

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/style-weaver.git
   cd style-weaver
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new Supabase project
   - Run the database migrations (see `docs/database-schema.sql`)
   - Configure authentication providers

4. **Set up Stripe**
   - Create Stripe products for subscription tiers
   - Configure webhooks for subscription events

5. **Start development server**
   ```bash
   npm run dev
   ```

## 🔧 Development

### Web App Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Browser Extension Development

1. **Load extension in Chrome**
   - Open Chrome Extensions page (`chrome://extensions/`)
   - Enable Developer mode
   - Click "Load unpacked" and select the `extension/` folder

2. **Test extension**
   - Click the extension icon in the toolbar
   - Navigate to any webpage and test style capture

### Figma Plugin Development

1. **Load plugin in Figma**
   - Open Figma Desktop app
   - Go to Plugins → Development → Import plugin from manifest
   - Select `figma-plugin/manifest.json`

2. **Test plugin**
   - Create a new Figma file
   - Run the Style Weaver plugin
   - Test style application to text layers

## 📊 Database Schema

### Core Tables

- **users**: User accounts and subscription info
- **extracted_styles**: Captured font styles
- **style_presets**: Saved style presets
- **teams**: Team organizations
- **team_members**: Team membership
- **team_style_presets**: Shared team presets

See `docs/database-schema.sql` for complete schema.

## 🎨 Design System

### Colors
- **Background**: `hsl(230, 15%, 10%)`
- **Text**: `hsl(230, 15%, 85%)`
- **Accent**: `hsl(230, 15%, 60%)`
- **Border**: `hsl(230, 15%, 25%)`
- **Primary**: `hsl(230, 15%, 35%)`
- **Surface**: `hsl(230, 15%, 15%)`

### Typography
- **Display**: `text-5xl font-bold leading-tight`
- **Heading**: `text-3xl font-semibold leading-tight`
- **Subheading**: `text-lg font-medium leading-snug`
- **Body**: `text-base leading-7`
- **Caption**: `text-sm font-normal leading-tight`

### Components
- AppShell (default, compact)
- StyleCaptureButton (active, inactive)
- StylePreviewCard (default)
- PresetList (default, team)
- UserMenu (default)
- NotificationBanner (info, success, warning)

## 💰 Business Model

### Subscription Tiers

- **Free**: 10 extractions/month
- **Pro**: $5/month - Unlimited extractions, Figma plugin
- **Team**: $20/month - Team sync, design token export

### Payment Flow

1. User selects subscription tier
2. Stripe Checkout session created
3. Payment processed
4. Webhook updates user subscription
5. Features unlocked based on tier

## 🔌 API Integration

### Supabase Integration

```javascript
// Authentication
const { user, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password'
});

// Style storage
const { data, error } = await supabase
  .from('extracted_styles')
  .insert([styleData]);
```

### Stripe Integration

```javascript
// Create checkout session
const { sessionId } = await stripe.createCheckoutSession({
  priceId: 'price_pro_monthly',
  customerId: user.stripeCustomerId
});

// Redirect to checkout
await stripe.redirectToCheckout({ sessionId });
```

## 🧪 Testing

### Unit Tests
```bash
npm run test
```

### E2E Tests
```bash
npm run test:e2e
```

### Extension Testing
- Load extension in Chrome
- Test on various websites
- Verify style extraction accuracy

### Plugin Testing
- Test in Figma with different text layers
- Verify font loading and application
- Test style preset creation

## 🚀 Deployment

### Web App Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Deploy to hosting platform**
   - Vercel, Netlify, or similar
   - Configure environment variables
   - Set up custom domain

### Extension Publishing

1. **Prepare extension package**
   ```bash
   cd extension/
   zip -r style-weaver-extension.zip .
   ```

2. **Submit to Chrome Web Store**
   - Create developer account
   - Upload extension package
   - Complete store listing

### Plugin Publishing

1. **Prepare plugin package**
   ```bash
   cd figma-plugin/
   zip -r style-weaver-plugin.zip .
   ```

2. **Submit to Figma Community**
   - Prepare plugin assets
   - Submit for review
   - Publish to community

## 📚 User Flows

### Style Extraction & Application

1. User encounters desirable typography on webpage
2. User activates browser extension
3. User selects text element on webpage
4. Extension captures font properties
5. User opens design tool (Figma/Sketch/XD)
6. User opens Style Weaver plugin
7. User selects text layer in design
8. User applies captured style

### Saving Style Presets

1. User captures or defines style
2. User clicks 'Save as Preset'
3. User names preset and adds description
4. User saves to personal or team library

### Team Collaboration

1. Team admin invites members
2. Members accept invitations
3. Team creates shared style library
4. Members access shared presets
5. Consistent styles across team projects

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: [docs.styleweaver.app](https://docs.styleweaver.app)
- **Email**: support@styleweaver.app
- **Discord**: [Join our community](https://discord.gg/styleweaver)

## 🗺️ Roadmap

### Phase 1 (Current)
- ✅ Core style extraction
- ✅ Browser extension
- ✅ Figma plugin
- ✅ Basic web app

### Phase 2
- [ ] Sketch plugin
- [ ] Adobe XD plugin
- [ ] Advanced style management
- [ ] Team collaboration features

### Phase 3
- [ ] Design token export
- [ ] API for third-party integrations
- [ ] Advanced analytics
- [ ] Enterprise features

---

**Style Weaver** - Making design workflows more efficient, one style at a time. ✨
