# MoraAsa

MoraAsa is a Malagasy-first online task platform (Malagasy, French, English).

## Current frontend features
- Email sign-up, sign-in and password reset through Supabase Auth.
- Member dashboard: assigned tasks, proof submission, verified reward history and withdrawal requests.
- Withdrawal methods: MVola and Airtel Money; the member's preferred method and phone number are remembered locally on that device.
- Advertiser application and advertiser campaign submission.
- Super Admin dashboard: member list, advertiser review, campaign review, task assignment, proof review, reward ledger and withdrawal review.
- Responsive static frontend intended for Cloudflare Pages.

## Deployment
- Repository: `mahasoa14/moraasa`
- Production branch: `main`
- Cloudflare Pages project: `moraasa`
- Build command: none (static HTML/CSS/JS)
- Output directory: repository root (`/`)

## Supabase configuration
The browser uses `supabase-config.js` with the public publishable key only. Never add a service-role key or other secret to frontend files.
The frontend expects the existing Supabase schema, policies and RPCs. Do not change the database schema or RLS policies as part of routine frontend deployment.

## Important operational notes
- A Super Admin must verify campaign funding outside the platform before activating a campaign.
- A withdrawal must only be marked paid after the transfer is actually completed. Enter its payment reference when marking it paid.
- No member should be asked to pay an upfront fee to access tasks.
- Before opening the platform publicly, complete an end-to-end test using test accounts and small controlled amounts. Confirm that Supabase permissions allow every intended action and that withdrawal balance checks are enforced by the existing server-side RPC.
