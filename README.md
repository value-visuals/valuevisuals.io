<div align="center">

# VALUE VISUALS

### Official Website | Financial Market Intelligence & Portfolio Visualization

*Noise -> Signal -> Value*

[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)

[![Cloudflare](https://img.shields.io/badge/Cloudflare-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://www.cloudflare.com/)

[![Turnstile](https://img.shields.io/badge/Cloudflare-Turnstile-F38020?logo=cloudflare&logoColor=white)](https://www.cloudflare.com/application-services/products/turnstile/)
[![GitHub](https://img.shields.io/badge/GitHub-Value_Visuals-181717?logo=github&logoColor=white)](https://github.com/value-visuals)
[![Security](https://img.shields.io/badge/Security-Responsible_Disclosure-2ea44f?logo=shield)](https://valuevisuals.io/.well-known/security.txt)

---

**[Website](https://valuevisuals.io)** ·
**[Launch Application](https://app.valuevisuals.io)** ·
**[API Repository](https://github.com/value-visuals/api.valuevisuals.io)** ·
**[X](https://x.com/value_visuals)**

</div>

---

## Overview

Value Visuals is a real-time financial market intelligence
and portfolio visualization platform for cryptocurrencies,
precious metals, commodities, currencies and global assets.

This repository contains the official public-facing website
for Value Visuals. Built with Next.js and TypeScript, the
website introduces the platform, presents its market coverage
and provides access to the financial market application.

The website also provides a dedicated subscription interface
for platform news, technology updates and financial alerts.
It is developed independently from the authenticated application,
back-end API and market data processing infrastructure.

## Navigation

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Local Development](#local-development)
- [Subscription Integration](#subscription-integration)
- [Deployment](#deployment)
- [Security](#security)
- [Related Repositories](#related-repositories)

## Features

### Platform Overview

- Official public entry point for the Value Visuals platform.
- Overview of supported markets and asset coverage.
- Direct access to the financial market application.
- Consistent branding across the website and application.
- Canonical website metadata for search engine indexing.

### Subscriptions

- Email subscription interface with selectable interests.
- Technology updates, newsletters and financial alerts.
- Cloudflare Turnstile integration for automated abuse prevention.
- Server-side request and subscription preference validation.
- Secure forwarding to an authorized subscription service.

### Website Experience

- Responsive desktop and mobile interfaces.
- Light and dark theme support.
- System theme detection and theme preference persistence.
- Shared design tokens, asset marks and visual components.
- Independent public website without account authentication.

## Technology Stack

| Component | Technology |
|-----------|------------|
| Framework | Next.js |
| Language | TypeScript |
| UI | React |
| Routing | Next.js App Router |
| Styling | CSS, shared Value Visuals theme |
| Server-side Processing | Next.js Route Handlers |
| Subscription Integration | HTTPS webhook |
| Form Protection | Cloudflare Turnstile |
| Package Management | npm |

## Architecture

Value Visuals maintains independently developed services for
public website delivery, financial market visualization,
API processing and market data ingestion.

```text
Value Visuals Website
          |
          +-- Value Visuals Application
          |              |
          |        Value Visuals API
          |              |
          |        Cloud Firestore
          |              |
          |       Market Data Engine
          |
          +-- Subscription Route
                     |
               Subscription Service
```

- **Website:** Public platform information, market coverage,
  application access and subscription preferences.
- **Application:** User interface, authentication flows,
  market visualization and portfolio management.
- **API:** Application services, market data retrieval,
  authentication and protected data operations.
- **Market Data Engine:** Market data collection, processing
  and persistence.
- **Subscription Service:** Subscriber persistence, consent,
  mailing delivery and unsubscribe management.

The public website does not require access to authenticated
portfolio data or direct administrative access to Cloud Firestore.
Subscription processing is handled separately from authenticated
application preferences.

### Service Endpoints

| Service | URL |
|---------|-----|
| Website | https://valuevisuals.io |
| Application | https://app.valuevisuals.io |
| Production API | https://api.valuevisuals.io |

## Project Structure

```text
.
├── public/            # Static website assets and asset icons
├── src/
│   └── app/           # App Router pages and API routes
│       ├── globals.css # Website-specific styles
│       └── theme.css   # Shared enterprise design tokens
├── .env.example       # Example environment configuration
├── package.json
├── package-lock.json
└── README.md
```

The website shares the application design system, including
asset marks, typography, neutral color palettes and theme
management, while maintaining independent page layouts.

## Local Development

### Prerequisites

- Node.js compatible with the project dependencies
- npm
- Cloudflare Turnstile configuration for subscription testing
- Access to an authorized test subscription service

### Installation

From the repository root:

```bash
npm ci
```

### Environment Configuration

Copy `.env.example` to `.env.local` in the project root.

```bash
cp .env.example .env.local
```

Configure the following environment variables for the included
subscription adapter:

```env
SITE_ORIGIN=http://localhost:3000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
SUBSCRIPTION_WEBHOOK_URL=
SUBSCRIPTION_WEBHOOK_TOKEN=
```

| Variable | Purpose |
|----------|---------|
| `SITE_ORIGIN` | Exact permitted browser origin; defaults to `https://valuevisuals.io` in production |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public site key authorized for the website hostname; required at build time |
| `TURNSTILE_SECRET_KEY` | Server-side Turnstile verification credential |
| `SUBSCRIPTION_WEBHOOK_URL` | HTTPS endpoint for the authorized subscription service |
| `SUBSCRIPTION_WEBHOOK_TOKEN` | Server-side bearer credential for the subscription service |

Variables prefixed with `NEXT_PUBLIC_` are exposed to the
browser and must not contain private credentials.

Private credentials must remain within authorized server-side
environments and must never be committed to the repository.
The webhook must not target the website itself.

### Development Server

```bash
npm run dev
```

Open http://localhost:3000 to access the local website.

### Production Build

```bash
npm run typecheck
npm run build
npm start
```

The website uses the standard Next.js production server.

### Dependency Security Audit

```bash
npm audit --omit=dev
```

Dependency updates should be reviewed for relevance,
compatibility and security impact before deployment.

## Subscription Integration

The included subscription adapter accepts anonymous requests
through a same-origin `POST /api/subscribe` route.

The route validates the browser origin, request body, selected
interests and Turnstile token before forwarding the request
through HTTPS to the configured subscription service.

### Request Contract

```json
{
  "email": "subscriber@example.com",
  "interests": ["technology", "newsletter", "financial_alerts"]
}
```

The upstream service is responsible for:

- Subscriber persistence and deduplication.
- Mapping subscription interests to the existing data schema.
- Consent or double opt-in processing.
- Mailing delivery and unsubscribe management.
- Returning a successful HTTP response only when a request
  has been accepted.

The route fails closed when required configuration is missing,
verification fails or the upstream service rejects a request.
Upstream responses and private credentials are not exposed to
website visitors.

The adapter is not a subscriber database. An existing authorized
subscription handler may be reused with a compatible request
contract. Do not duplicate or overwrite subscriber storage.
The authenticated application endpoint `PUT /api/user/interests`
is not a public mailing-list subscription endpoint.

### Local Testing

Use Cloudflare's documented Turnstile testing credentials and a
test HTTPS receiver rather than production subscriber data.
The adapter's dummy-hostname exception is restricted to the
always-pass test secret on loopback.

## Deployment

The public website is maintained separately from the financial
market application and API. Production deployment should preserve
this separation and use the standard Next.js production build.

### Production Configuration

- Configure the canonical website origin as `https://valuevisuals.io`.
- Provide the hostname-authorized Turnstile site key during the build.
- Supply server-side subscription credentials at runtime.
- Connect the existing authorized subscription service.
- Configure scoped Cloudflare rate limiting for `/api/subscribe`.
- Verify the public privacy notice, consent and unsubscribe flow.
- Review canonical metadata and existing search engine indexing.

### Release Validation

Before deploying a production release, verify:

- Successful TypeScript checks and production build.
- Responsive layouts and light/dark theme behavior.
- Navigation to the Value Visuals application.
- Turnstile verification and invalid request rejection.
- Successful subscription persistence in the authorized service.
- Duplicate subscription handling and upstream failure behavior.
- Correct production metadata and favicon assets.

The included subscription adapter requires a configured upstream
service. Production build and subscriber persistence must be
validated against the deployment environment before release.

## Security

Value Visuals implements layered security controls across
application services and production infrastructure.

Website security controls include:

- Same-origin subscription request validation.
- Cloudflare Turnstile server-side verification.
- Validated request bodies and permitted subscription interests.
- HTTPS-encrypted communication with the subscription service.
- Fail-closed handling of invalid or unsuccessful requests.
- Server-side management of private credentials.
- Restricted disclosure of upstream service responses.
- Separation of public and authenticated application operations.

Production hardening should include Cloudflare web application
firewall protection, scoped subscription rate limiting and
ongoing dependency vulnerability monitoring.

Security improvements are implemented incrementally to
preserve application reliability and minimize disruption.

### Responsible Disclosure

Security vulnerabilities should be reported privately through
the designated security reporting channel.

Please refer to:

https://valuevisuals.io/.well-known/security.txt

Do not disclose sensitive security findings through public
GitHub issues.

## Related Repositories

| Repository | Description |
|------------|-------------|
| [app.valuevisuals.io](https://github.com/value-visuals/app.valuevisuals.io) | Web application and visualization layer |
| [api.valuevisuals.io](https://github.com/value-visuals/api.valuevisuals.io) | Back-end API and application services |
| [market-data-engine](https://github.com/value-visuals/market-data-engine) | Market data collection and processing |

## Resources

- [Website](https://valuevisuals.io)
- [Application](https://app.valuevisuals.io)
- [GitHub](https://github.com/value-visuals)
- [X](https://x.com/value_visuals)

---

**Value Visuals — Financial Market Intelligence and Portfolio Visualization.**
