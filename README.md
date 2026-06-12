# Xeno Frontend Console: Developer Guide

Welcome to the frontend application documentation for the **Xeno Growth Intelligence Platform**. This is a React single-page application built on Next.js 15, TypeScript, and Tailwind CSS.

---

## 1. Application Overview

The Xeno Frontend is a marketer command console. It provides:
- Natural language campaign builders.
- Dynamic segment cohort previews.
- Real-time communication dispatch visualizers.
- Recharts-powered analytics dashboards.
- Visual opportunity-resolution interfaces.

---

## 2. User Experience Philosophy

Xeno is designed with a premium, focused user experience modeled after modern developer and productivity tools:
* **Rich Visual Design**: Uses dark mode layouts (`slate-950`) with vibrant indigo gradients, glassmorphism card surfaces, and subtle glows.
* **Responsive Layouts**: Designed for mobile, tablet, and desktop screens.
* **Micro-interactions**: Uses Framer Motion for state changes, typewriter animations for AI responses, and HTML5 canvas confetti celebrations on campaign launches.

---

## 3. Directory Layout

```
frontend/
├── public/             # Static assets (favicons, images)
├── src/
│   ├── app/            # Next.js App Router folders
│   │   ├── ai-advisor/     # AI parameter dashboard
│   │   ├── analytics/      # Metric summaries & charts
│   │   ├── campaigns/      # Campaign catalog
│   │   ├── command/        # Private AI Command Box page
│   │   ├── dashboard/      # Personalized metrics control center
│   │   ├── executive/      # Executive KPIs
│   │   ├── lifecycle/      # Webhook delivery visualizer
│   │   ├── login/          # Auth Sign-In
│   │   ├── opportunities/  # Actionable database alerts
│   │   ├── register/       # Onboarding form
│   │   └── segmentation/   # Cohort builder
│   ├── components/     # UI elements (Typewriter, Confetti, Layouts)
│   ├── services/       # Axios client utilities
│   └── tsconfig.json   # TypeScript configuration
```

---

## 4. Page Map & Workspaces

The application routes are structured as follows:

| Route Path | Workspace Name | Primary Function |
| :--- | :--- | :--- |
| `/` | Public Landing Page | Product overview, pricing CTAs, stats, and animated flywheel diagram. |
| `/login` | Authentication | Sign-in portal with sandbox bypass capabilities. |
| `/register` | Onboarding | Create account and save personalized roles locally. |
| `/dashboard` | Command Dashboard | Overview of business health, KPIs, and active opportunities. |
| `/command` | AI Command Box | Run conversational growth strategies. |
| `/ai-advisor` | AI Advisor Studio | Create campaigns, customize copy, and toggle hyper-personalization. |
| `/segmentation` | Segmentation Lab | Translate descriptions to MongoDB queries and preview cohorts. |
| `/campaigns` | Campaign Manager | Track campaign metrics and statuses. |
| `/lifecycle` | Lifecycle Visualizer | Watch real-time delivery funnels and incoming webhook tables. |
| `/analytics` | Analytics | Graph revenue growth and engagement curves over time. |
| `/executive` | Executive Reports | Review executive KPIs, benchmark matrices, and next-best actions. |
| `/opportunities` | Opportunities | Resolve database alerts in 1-click. |

---

## 5. State Management & API Sync

Xeno maintains states using three tools:

### TanStack React Query
Used for server state management. Keeps charts and tables synchronized with the database by polling endpoints (e.g. `/campaigns/:id/communications` runs on a 1.5s interval during active launches).
```typescript
const { data, isLoading } = useQuery({
  queryKey: ['campaignComms', campaignId],
  queryFn: () => api.get(`/campaigns/${campaignId}/communications`),
  refetchInterval: 1500
});
```

### React Context (`AuthProvider.tsx`)
Manages auth tokens, active profile states, and reviewer sandbox logins.

### Axios Interceptors
Automatically appends `Bearer <token>` headers to outgoing requests and redirects to `/login` on authentication failures.

---

## 6. Design System & Visual Tokens

The user interface uses custom Tailwind CSS classes and tokens:

* **Color Palette**:
  * Dark Background: `bg-slate-950` (`#030712`)
  * Border Lines: `border-slate-800` (`#1e293b`)
  * Focus Accents: `text-indigo-400` (`#818cf8`), `bg-indigo-600` (`#4f46e5`)
  * Positive Growth: `text-emerald-400` (`#34d399`)
* **Glassmorphic Cards**:
  Styled using `.glass-card` to provide semi-transparent layouts with blur filters:
  ```css
  .glass-card {
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(12px);
    border: 1px solid rgba(255, 255, 255, 0.05);
  }
  ```
* **Animations**:
  * Pulsing Health Indicators: Ripple animation loops (`system-node-pulse`) on active database nodes.
  * Connector Flow Lines: Dotted SVG flow animations (`connector-flow-line`) that stream in the direction of webhook callbacks.

---

## 7. Major Interventions & Workspaces

### AI Command Center
Allows marketers to describe campaign goals in natural language. The backend uses Google Gemini to translate the text into structured campaign previews, complete with channel recommendations, predicted conversion rates, and custom copywriting.

### Lifecycle Visualizer
Renders an interactive delivery funnel (Sent $\rightarrow$ Delivered $\rightarrow$ Opened $\rightarrow$ Clicked $\rightarrow$ Converted). Uses React Query to poll the server for logs and animate nodes dynamically on state transitions.

### Analytics Dashboard
Renders line and area graphs using Recharts. Includes customized tooltip elements, color gradients, and automated analytics summaries.

---

## 8. Development & Build Verification

To run developer compilation checks:

```bash
# Build production bundle
npm run build
```

This compiles TypeScript, optimizes static assets, and builds static page routes under the Next.js framework.
