# Deploying the MoraAsa member-auth Edge Function

The repository includes a GitHub Actions workflow at `.github/workflows/deploy-member-auth.yml`.

## One-time setup

1. Open the repository settings: https://github.com/mahasoa14/moraasa/settings/secrets/actions
2. Create a repository Actions secret named `SUPABASE_ACCESS_TOKEN`.
3. Use a Supabase personal access token from the Supabase account that owns project `uftsoodrguqcssjnvwuz`. Never put the token in source code, chat messages, or a committed file.
4. Open Actions > Deploy MoraAsa member authentication and choose Run workflow.

The workflow deploys only the `member-auth` Edge Function to the existing MoraAsa Supabase project. It does not run SQL migrations or change database tables, RLS policies, existing users, or Super Admin permissions.

The function is configured with `verify_jwt = false` because signup and login are public endpoints. The function itself validates each request and uses Supabase server environment variables; do not add the service-role key to GitHub or the browser.
