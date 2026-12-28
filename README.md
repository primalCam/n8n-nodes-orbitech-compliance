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

## Usage

### Example: screen a company name with ClearScreen

1. Add the **Orbitech Compliance** node to your workflow and connect it after a trigger (for example, **Manual Trigger**).
2. Select your **Orbitech API** credential.
3. Set the node parameters:
   - **Resource**: `ClearScreen (Sanctions)` (the default)
   - **Operation**: `Screen` (the default)
   - **Entity or Individual Name**: `Davita`
   - **Additional Fields** (optional): click **Add Field** and set **Entity Type** to `Entity` (the default) and **Country (ISO-2)** to `US`.
4. Click **Execute step**. The node sends `POST https://api.orbitechllc.com/v1/clear-screen/screen` and returns the API response as one output item.

Sample output (a real response; `decision` is `clear`, `review`, or `match`, and each entry in `matches` describes one candidate hit with its list, score, and score breakdown):

```json
{
  "query": {
    "name": "Davita",
    "normalized_name": "DAVITA",
    "entity_type": "entity",
    "country": "US",
    "min_score": 0.8
  },
  "decision": "clear",
  "match_count": 0,
  "top_score": 0,
  "matches": [],
  "dataset_versions": {
    "ofac_cons": {
      "version_hash": "4fe4f7faf8c5c329",
      "record_count": 486,
      "last_synced_at": "2026-12-20T13:35:45.775Z"
    },
    "ofac_sdn": {
      "version_hash": "067395a42033cca8",
      "record_count": 19635,
      "last_synced_at": "2026-12-20T13:35:45.775Z"
    },
    "oig_leie": {
      "version_hash": "af5addad6153c81b10233b3b29bf7b4c9890a4a9010898a60a97e3aab17c8992",
      "record_count": 84316,
      "last_synced_at": "2026-12-21T01:13:48.107Z"
    },
    "sam_exclusions": {
      "version_hash": "653038a99e49ed97c0f98fd935dc6c7ad166612e2678e102af24544970369753",
      "record_count": 169833,
      "last_synced_at": "2026-12-21T01:13:48.107Z"
    },
    "uk_fcdo_ofsi": {
      "version_hash": "030c12f7c11056f9",
      "record_count": 6479,
      "last_synced_at": "2026-12-20T13:35:45.775Z"
    },
    "un_sc": {
      "version_hash": "0469c9fccb72ab53",
      "record_count": 1008,
      "last_synced_at": "2026-12-20T13:35:45.775Z"
    },
    "us_bis_csl": {
      "version_hash": "1d9d39a495d8b1d6",
      "record_count": 6265,
      "last_synced_at": "2026-12-20T13:35:45.775Z"
    }
  },
  "audit_receipt": {
    "receipt_id": "rcpt_8f6c356bad244b64afff3f4a",
    "issuer": "Orbitech LLC ClearScreen",
    "schema_version": "1.0",
    "screened_at_utc": "2026-12-21T18:47:00.330Z",
    "query_hash_sha256": "d48baafea1867203ed219a3772046788faa2bb7a9151c4e2d2dff080a850b846",
    "dataset_versions": {
      "ofac_cons": {
        "version_hash": "4fe4f7faf8c5c329",
        "record_count": 486,
        "last_synced_at": "2026-12-20T13:35:45.775Z"
      },
      "ofac_sdn": {
        "version_hash": "067395a42033cca8",
        "record_count": 19635,
        "last_synced_at": "2026-12-20T13:35:45.775Z"
      },
      "oig_leie": {
        "version_hash": "af5addad6153c81b10233b3b29bf7b4c9890a4a9010898a60a97e3aab17c8992",
        "record_count": 84316,
        "last_synced_at": "2026-12-21T01:13:48.107Z"
      },
      "sam_exclusions": {
        "version_hash": "653038a99e49ed97c0f98fd935dc6c7ad166612e2678e102af24544970369753",
        "record_count": 169833,
        "last_synced_at": "2026-12-21T01:13:48.107Z"
      },
      "uk_fcdo_ofsi": {
        "version_hash": "030c12f7c11056f9",
        "record_count": 6479,
        "last_synced_at": "2026-12-20T13:35:45.775Z"
      },
      "un_sc": {
        "version_hash": "0469c9fccb72ab53",
        "record_count": 1008,
        "last_synced_at": "2026-12-20T13:35:45.775Z"
      },
      "us_bis_csl": {
        "version_hash": "1d9d39a495d8b1d6",
        "record_count": 6265,
        "last_synced_at": "2026-12-20T13:35:45.775Z"
      }
    },
    "match_count": 0,
    "top_score": 0,
    "decision": "clear",
    "key_id": "orb-cs-ed25519-2026-12",
    "signature_ed25519_b64url": "3XYuHWhei3BnHhSCY5sfaPCrmlURmATf9UGH_mZmHLKiP6bECO07ToBksLlfTZe0pZp4E0tj9ZhvINi9NPisDA",
    "jwks_url": "https://api.orbitechllc.com/.well-known/clear-screen-jwks.json"
  }
}
```

The `audit_receipt` is an Ed25519-signed record of the screening. You can verify it with the public keys at `jwks_url`. Record counts, version hashes, timestamps, and signatures change as the official lists are updated.

## Compatibility

Requires n8n with community nodes enabled. No runtime dependencies.

## License

[MIT](LICENSE)

Orbitech LLC, 1250 Western Blvd, Ste L2 #423, Jacksonville, NC 28546, alphaglobalmedia@gmail.com
