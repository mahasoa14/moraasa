# MoraAsa

MoraAsa is a Malagasy-first online task platform (Malagasy, French, English).

## Current frontend features
- Email sign-up, sign-in and password reset through Supabase Auth.
- Member dashboard: assigned tasks, proof submission, verified reward history and withdrawal requests.
- Withdrawal methods: MVola and Airtel Money; the member's preferred method and phone number are remembered locally on that device.
- Advertiser application and advertiser campaign submission with private 15-second video uploads.
- Member video tasks: watch a 15-second advertisement, choose one of four reactions, and receive one automatic reward per campaign video; maximum five completed videos per member per Madagascar calendar day.
- Super Admin video preview, full-payment verification, and campaign activation checks.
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
The frontend uses the existing Supabase schema plus the video-campaign migration in `supabase/video-campaigns.sql`. Apply that SQL once in the Supabase SQL Editor before using the video workflow. It adds a private Storage bucket, narrowly scoped Storage policies, video reaction/watch-session tables, and server-side RPCs. It does not modify `profiles`, the existing Super Admin account, or existing RLS policies.

## Important operational notes
- A Super Admin must verify campaign funding outside the platform before activating a campaign.
- A withdrawal must only be marked paid after the transfer is actually completed. Enter its payment reference when marking it paid.
- No member should be asked to pay an upfront fee to access tasks.
- The video-campaign workflow is not ready until `supabase/video-campaigns.sql` has been applied successfully and the Cloudflare Pages deployment has completed.
- Video duration is checked in the browser before upload; the server also requires at least 15 seconds between starting a watch session and submitting a reaction. This cannot prove a person paid visual attention to every frame.
- Before opening the platform publicly, complete an end-to-end test using test accounts and small controlled amounts. Confirm that Supabase permissions allow every intended action and that withdrawal balance checks are enforced by the existing server-side RPC.


## Optional VIP membership
- VIP is an optional membership workflow and does not gate the existing free member tasks.
- Apply `supabase/vip-membership.sql` once in the MoraAsa Supabase SQL Editor before enabling VIP payments. This is an additive migration; it creates separate VIP tables and a private proof bucket and does not change existing profiles, campaign payments, rewards, withdrawals, or Super Admin records.
- The Super Admin configures each existing VIP offer and its known price in the VIP management section. All offers use the existing 90-day duration; no price is invented or preloaded.
- Members submit the payment reference and proof. A VIP starts only after the Super Admin approves the pending payment. MVola and Airtel Money receiving details are displayed in the member form.
- Test the upload, proof review, approval, renewal, expiry display, and RLS behavior with test accounts before public launch.


## VIP task limits
- STAGIER is the five-day free starter period; it cannot withdraw funds during that period.
- Free members retain the existing five-video daily limit.
- VIP offers last 90 days: V1 20,000 Ar / 5 videos per day; V2 30,000 Ar / 7; V3 40,000 Ar / 10; V4 50,000 Ar / 15; V5 60,000 Ar / 20.
- The reward remains 340 Ar per completed video; VIP changes only the daily video quota.
- Apply `supabase/vip-tier-limits.sql` after `supabase/vip-membership.sql` and the existing video-campaign migration. The migration seeds only missing tier names and does not overwrite configured plans.
