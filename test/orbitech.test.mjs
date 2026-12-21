import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { OrbitechApi } = require("../dist/credentials/OrbitechApi.credentials.js");
const { OrbitechCompliance } = require("../dist/nodes/OrbitechCompliance/OrbitechCompliance.node.js");

function makeMockContext(params, mockResponse, continueOnFail = false) {
  const calls = [];
  return {
    calls,
    ctx: {
      getInputData: () => [{ json: {} }],
      getNodeParameter: (name, _idx, fallback) => (name in params ? params[name] : fallback),
      getNode: () => ({ name: "Orbitech Compliance" }),
      continueOnFail: () => continueOnFail,
      helpers: {
        httpRequestWithAuthentication: async function (credName, opts) {
          calls.push({ credName, opts });
          if (mockResponse instanceof Error) throw mockResponse;
          return mockResponse;
        }
      }
    }
  };
}

describe("n8n-nodes-orbitech-compliance", () => {
  it("configures OrbitechApi credentials with Bearer auth and balance test", () => {
    const cred = new OrbitechApi();
    assert.equal(cred.name, "orbitechApi");
    assert.equal(cred.authenticate.properties.headers.Authorization, "=Bearer {{$credentials.apiKey}}");
    assert.equal(cred.test.request.baseURL, "https://api.orbitechllc.com");
    assert.equal(cred.test.request.url, "/v1/billing/balance");
  });

  const cases = [
    ["invoiceVerify", { resource: "invoiceVerify", xml: "<Invoice/>", profile: "PEPPOL_BIS_3_0" }, "/v1/invoice-verify/validate", { valid: true }],
    ["railParse", { resource: "railParse", content: ":20:MT940" }, "/v1/rail-parse/parse", { format: "MT940" }],
    ["clearScreen", { resource: "clearScreen", name: "Jane Doe", entityType: "individual", country: "US" }, "/v1/clear-screen/screen", { decision: "CLEAR" }],
    ["x12Forge", { resource: "x12Forge", edi: "ISA*00*..." }, "/v1/x12-forge/validate", { valid: true }],
    ["entityProof", { resource: "entityProof", vatNumber: "IE6388047V", country: "IE" }, "/v1/entity-proof/verify-entity", { verified: true }],
    ["edgarPulse", { resource: "edgarPulse", identifier: "AAPL", period: "annual", limit: 3 }, "/v1/edgar-pulse/financials", { ticker: "AAPL" }],
    ["sbomShield", { resource: "sbomShield", sbom: "{}", format: "cyclonedx", skipCveLookup: true }, "/v1/sbom-shield/audit", { ntia_score: 95 }],
    ["domainPosture", { resource: "domainPosture", domain: "cloudflare.com", includeSecurityTxt: true }, "/v1/domain-posture/assess", { grade: "A" }]
  ];

  for (const [label, params, expectedPath, mockResp] of cases) {
    it(`executes ${label} -> POST ${expectedPath}`, async () => {
      const node = new OrbitechCompliance();
      const { calls, ctx } = makeMockContext(params, mockResp);
      const out = await node.execute.call(ctx);
      assert.equal(calls.length, 1);
      assert.equal(calls[0].credName, "orbitechApi");
      assert.equal(calls[0].opts.url, `https://api.orbitechllc.com${expectedPath}`);
      assert.deepEqual(out[0][0].json, mockResp);
    });
  }

  it("supports continueOnFail gracefully", async () => {
    const node = new OrbitechCompliance();
    const { ctx } = makeMockContext({ resource: "domainPosture", domain: "example.com" }, new Error("402 Payment Required"), true);
    const out = await node.execute.call(ctx);
    assert.match(out[0][0].json.error, /402 Payment Required/);
  });
});
