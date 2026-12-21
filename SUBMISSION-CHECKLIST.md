# n8n Verified Community Node Submission Checklist — n8n-nodes-orbitech-compliance

> **Priority Note:** n8n Verified Community Node review queue can take **up to 4 weeks**, so publishing to npm and submitting to the n8n Creator Portal immediately gets us in the queue early!

## Package & Verification Standards Checked
- **Package Name:** `n8n-nodes-orbitech-compliance`
- **Keyword:** `n8n-community-node-package`
- **Runtime Dependencies:** **0** (strictly compliant with n8n Verified Community Node zero-dependency policy)
- **AI Agent Tool Ready:** `usableAsTool: true`
- **Credential Test:** `GET https://api.orbitechllc.com/v1/billing/balance` with `Authorization: Bearer {{$credentials.apiKey}}`
- **Icon:** `nodes/OrbitechCompliance/orbitech.svg` (bundled into `dist/`)
- **Vendor Contact:** Orbitech LLC, 1250 Western Blvd, Ste L2 #423, Jacksonville, NC 28546 | +1 (910) 787-1121 | alphaglobalmedia@gmail.com
- **Pricing / Upgrade CTA:** https://api.orbitechllc.com (Stripe prepaid packs $19–$299, 0% marketplace cut -> Stripe -> Mercury)

## Exact Steps to Publish & Enter the 4-Week Verification Queue
1. Create / log in to npmjs.com (or verify `npm whoami` under Orbitech LLC / `alphaglobalmedia@gmail.com`).
2. Push the package repo to GitHub (`https://github.com/primalCam/n8n-nodes-orbitech-compliance`).
3. From `/workspace/apibot-syndication/n8n-nodes-orbitech-compliance/`:
   ```bash
   npm login
   npm publish --access public
   ```
4. Submit `n8n-nodes-orbitech-compliance` for **Verified Community Node** status via the **n8n Creator Portal** (https://creators.n8n.io):
   - Provide the published npm package name, GitHub repository URL, and a live `orb_live_` test API key for n8n reviewers.
