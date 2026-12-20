# GitHub OAuth Setup for Decap CMS

Quesillo Studios uses [Decap CMS](https://decapcms.org/) served from the isolated static route `/admin/` with `publish_mode: editorial_workflow`. When an authorized editor saves a draft or publishes an update, Decap CMS commits Markdown and media files to `quesillostudios/quesillo-website` and opens a GitHub Pull Request that triggers our CI pipeline before deployment.

## Security Guardrail

**Never commit `GITHUB_CLIENT_ID` or `GITHUB_CLIENT_SECRET` to this repository.** Credentials must live exclusively in your OAuth proxy's environment secrets.

## Setup Steps

1. **Create a GitHub OAuth App** under the `quesillostudios` GitHub organization:
   - **Application name**: `Quesillo Studios Website CMS`
   - **Homepage URL**: `https://quesillostudios.com`
   - **Authorization callback URL**: `https://auth.quesillostudios.com/api/callback` (replace with your deployed OAuth proxy URL)

2. **Deploy a lightweight Decap CMS GitHub OAuth Proxy** (for example, on Cloudflare Workers or Vercel) and configure the following environment secrets in that platform:
   - `GITHUB_CLIENT_ID`
   - `GITHUB_CLIENT_SECRET`
   - `ORIGIN=https://quesillostudios.com`

3. **Verify `public/admin/config.yml`**:
   - Ensure `backend.base_url` matches your deployed OAuth proxy URL.
   - Ensure `backend.repo` is `quesillostudios/quesillo-website` and `publish_mode` is `editorial_workflow`.

4. **Local Development Without OAuth**:
   - Run `npx decap-server` in one terminal and `npm run dev` in another.
   - Open `http://localhost:4321/admin/` to test creating and editing games, news posts, and press kit entries locally.
