# n8n-nodes-orbitech-compliance

[n8n](https://n8n.io/) community node for **Orbitech Compliance & Data**: 8 deterministic B2B compliance and financial-data engines in one node, usable as an AI Agent tool.

| Resource | Operation | Endpoint |
|---|---|---|
| InvoiceVerify | Validate e-invoice XML (UBL 2.1, Peppol BIS 3.0, XRechnung 3.0, Factur-X) | `POST /v1/invoice-verify/validate` |
| RailParse | Parse payment rails / bank statements (NACHA ACH, BAI2, SWIFT MT940, ISO 20022) | `POST /v1/rail-parse/parse` |
| ClearScreen | Screen individuals, companies, vessels, aircraft and crypto wallets against 7 official lists (OFAC SDN/Consolidated, UN Security Council, UK FCDO/OFSI, US BIS/DDTC CSL, HHS OIG LEIE, SAM.gov federal exclusions) | `POST /v1/clear-screen/screen` |
| X12Forge | SNIP Levels 1-4 validation of ANSI X12 EDI | `POST /v1/x12-forge/validate` |
| EntityProof | KYB / VAT / LEI / IBAN verification | `POST /v1/entity-proof/verify-entity` |
| EdgarPulse | SEC EDGAR XBRL financials | `POST /v1/edgar-pulse/financials` |
| SbomShield | SBOM audit (NTIA, EU CRA, licenses, CVEs) | `POST /v1/sbom-shield/audit` |
| DomainPosture | Passive vendor domain security audit | `POST /v1/domain-posture/assess` |

## Installation

In n8n, go to **Settings > Community Nodes > Install** and enter `n8n-nodes-orbitech-compliance`.

## Credentials

Create an **Orbitech API** credential and paste your `orb_live_` API key. The credential is verified with `GET https://api.orbitechllc.com/v1/billing/balance`. One universal key works across all 8 engines.

- API, pricing and docs: https://api.orbitechllc.com
- API reference: https://api.orbitechllc.com/llms.txt
- Privacy: https://api.orbitechllc.com/privacy
- Terms: https://api.orbitechllc.com/terms

## Compatibility

Requires n8n with community nodes enabled. No runtime dependencies.

## License

[MIT](LICENSE)

Orbitech LLC, 1250 Western Blvd, Ste L2 #423, Jacksonville, NC 28546, alphaglobalmedia@gmail.com
