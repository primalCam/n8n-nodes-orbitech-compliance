import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

const BASE_URL = 'https://api.orbitechllc.com';

export class OrbitechCompliance implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Orbitech Compliance',
		name: 'orbitechCompliance',
		icon: { light: 'file:orbitech.svg', dark: 'file:orbitech.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Run deterministic B2B compliance, e-invoice, bank rail, sanctions, X12 EDI, KYB, SEC EDGAR, SBOM, and domain security audits',
		defaults: {
			name: 'Orbitech Compliance',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'orbitechApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'ClearScreen (Sanctions)', value: 'clearScreen' },
					{ name: 'DomainPosture (Vendor Security)', value: 'domainPosture' },
					{ name: 'EdgarPulse (SEC Financials)', value: 'edgarPulse' },
					{ name: 'EntityProof (KYB & VAT)', value: 'entityProof' },
					{ name: 'InvoiceVerify (E-Invoice)', value: 'invoiceVerify' },
					{ name: 'RailParse (Bank File)', value: 'railParse' },
					{ name: 'SbomShield (SBOM & CVE)', value: 'sbomShield' },
					{ name: 'X12Forge (ANSI X12 EDI)', value: 'x12Forge' },
				],
				default: 'clearScreen',
			},

			// Operations per resource
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['invoiceVerify'] } },
				options: [
					{
						name: 'Validate',
						value: 'validate',
						action: 'Validate an e invoice',
						description: 'Validate UBL 2.1, Peppol BIS 3.0, XRechnung 3.0, or Factur-X e-invoice XML',
					},
				],
				default: 'validate',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['railParse'] } },
				options: [
					{
						name: 'Parse',
						value: 'parse',
						action: 'Parse a bank rail file',
						description: 'Parse ISO 20022, NACHA ACH, BAI2, or SWIFT MT940 into structured JSON',
					},
				],
				default: 'parse',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['clearScreen'] } },
				options: [
					{
						name: 'Screen',
						value: 'screen',
						action: 'Screen an entity against sanctions',
						description: 'Screen an individual, company, vessel, aircraft, or crypto wallet address against 7 official lists (OFAC SDN/Consolidated, UN Security Council, UK FCDO/OFSI, US BIS/DDTC CSL, HHS OIG LEIE, and SAM.gov federal exclusions), including OFAC SDN crypto wallet screening for BTC, ETH, ERC-20, TRC-20, USDC, USDT, Base and Solana addresses',
					},
				],
				default: 'screen',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['x12Forge'] } },
				options: [
					{
						name: 'Validate',
						value: 'validate',
						action: 'Validate ANSI X12 EDI',
						description: 'Run deterministic SNIP Levels 1-4 validation on ANSI X12 EDI',
					},
				],
				default: 'validate',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['entityProof'] } },
				options: [
					{
						name: 'Verify Entity',
						value: 'verifyEntity',
						action: 'Verify a business entity',
						description: 'Verify EU VAT, LEI, SIREN, and global business tax IDs',
					},
				],
				default: 'verifyEntity',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['edgarPulse'] } },
				options: [
					{
						name: 'Get Financials',
						value: 'financials',
						action: 'Get SEC EDGAR financials',
						description: 'Extract normalized US-GAAP financial statements from SEC EDGAR XBRL filings',
					},
				],
				default: 'financials',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['sbomShield'] } },
				options: [
					{
						name: 'Audit',
						value: 'audit',
						action: 'Audit an SBOM',
						description: 'Audit CycloneDX or SPDX SBOM for NTIA, EU CRA, licenses, and OSV CVEs',
					},
				],
				default: 'audit',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['domainPosture'] } },
				options: [
					{
						name: 'Assess',
						value: 'assess',
						action: 'Assess vendor domain security',
						description: 'Run passive 5-pillar vendor domain security audit (SPF/DKIM/DMARC, DNSSEC, TLS, headers)',
					},
				],
				default: 'assess',
			},

			// 1. InvoiceVerify fields
			{
				displayName: 'Invoice XML',
				name: 'xml',
				type: 'string',
				typeOptions: { rows: 5 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['invoiceVerify'] } },
				description: 'Raw UBL 2.1 / CII XML string or base64-encoded Factur-X PDF',
			},

			// 2. RailParse fields
			{
				displayName: 'Bank File Content',
				name: 'content',
				type: 'string',
				typeOptions: { rows: 5 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['railParse'] } },
				description: 'Raw ISO 20022 XML, NACHA ACH, BAI2, or SWIFT MT940 file content',
			},

			// 3. ClearScreen fields
			{
				displayName: 'Entity or Individual Name',
				name: 'name',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['clearScreen'] } },
				description: 'Full name of the person, company, vessel, or aircraft to screen',
			},

			// 4. X12Forge fields
			{
				displayName: 'ANSI X12 EDI Content',
				name: 'edi',
				type: 'string',
				typeOptions: { rows: 5 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['x12Forge'] } },
				description: 'Raw ANSI X12 EDI interchange starting with ISA segment',
			},

			// 5. EntityProof fields

			// 6. EdgarPulse fields
			{
				displayName: 'Ticker or SEC CIK',
				name: 'identifier',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['edgarPulse'] } },
				description: 'Stock ticker (e.g. AAPL) or 10-digit SEC CIK',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 50,
				displayOptions: { show: { resource: ['edgarPulse'] } },
				description: 'Max number of results to return',
			},

			// 7. SbomShield fields
			{
				displayName: 'SBOM JSON Content',
				name: 'sbom',
				type: 'string',
				typeOptions: { rows: 5 },
				required: true,
				default: '',
				displayOptions: { show: { resource: ['sbomShield'] } },
				description: 'Raw CycloneDX (1.4-1.6) or SPDX (2.2-2.3) JSON string',
			},

			// 8. DomainPosture fields
			{
				displayName: 'Vendor Domain',
				name: 'domain',
				type: 'string',
				required: true,
				default: '',
				displayOptions: { show: { resource: ['domainPosture'] } },
				description: 'Bare domain to audit (e.g. cloudflare.com)',
			},
			{
				displayName: 'Additional Fields',
				name: 'invoiceAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['invoiceVerify'] } },
				options: [
				{
					displayName: 'Profile',
					name: 'profile',
					type: 'options',
					default: '',
					options: [
						{ name: 'Auto-Detect', value: '' },
						{ name: 'EN 16931 Generic', value: 'EN_16931_GENERIC' },
						{ name: 'Factur-X EN 16931', value: 'FACTUR_X_EN16931' },
						{ name: 'Peppol BIS 3.0', value: 'PEPPOL_BIS_3_0' },
						{ name: 'XRechnung 3.0', value: 'XRECHNUNG_3_0' },
					],
					description: 'Optional target e-invoice compliance profile',
				},
				],
			},

			{
				displayName: 'Additional Fields',
				name: 'clearScreenAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['clearScreen'] } },
				options: [
				{
					displayName: 'Entity Type',
					name: 'entityType',
					type: 'options',
					default: 'entity',
					options: [
						{ name: 'Aircraft', value: 'aircraft' },
						{ name: 'Crypto Address', value: 'crypto' },
						{ name: 'Entity', value: 'entity' },
						{ name: 'Individual', value: 'individual' },
						{ name: 'Vessel', value: 'vessel' },
					],
				},
				{
					displayName: 'Country (ISO-2)',
					name: 'country',
					type: 'string',
					default: '',
					description: 'Optional 2-letter ISO country code (e.g. US, DE, IE)',
				},
				],
			},

			{
				displayName: 'Additional Fields',
				name: 'entityProofAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['entityProof'] } },
				options: [
				{
					displayName: 'Entity Name Query',
					name: 'query',
					type: 'string',
					default: '',
					description: 'Legal business name to verify across registries',
				},
				{
					displayName: 'EU VAT Number',
					name: 'vatNumber',
					type: 'string',
					default: '',
					description: 'EU VAT number with 2-letter country prefix (e.g. IE6388047V)',
				},
				{
					displayName: 'LEI',
					name: 'lei',
					type: 'string',
					default: '',
					description: '20-character ISO 17442 Legal Entity Identifier',
				},
				{
					displayName: 'Country (ISO-2)',
					name: 'country',
					type: 'string',
					default: '',
					description: 'Optional 2-letter ISO country code (e.g. US, DE, IE)',
				},
				],
			},

			{
				displayName: 'Additional Fields',
				name: 'edgarAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['edgarPulse'] } },
				options: [
				{
					displayName: 'Period',
					name: 'period',
					type: 'options',
					default: 'annual',
					options: [
						{ name: 'Annual (10-K)', value: 'annual' },
						{ name: 'Quarterly (10-Q)', value: 'quarterly' },
					],
				},
				],
			},

			{
				displayName: 'Additional Fields',
				name: 'sbomAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['sbomShield'] } },
				options: [
				{
					displayName: 'SBOM Format',
					name: 'format',
					type: 'options',
					default: 'auto',
					options: [
						{ name: 'Auto-Detect', value: 'auto' },
						{ name: 'CycloneDX', value: 'cyclonedx' },
						{ name: 'SPDX', value: 'spdx' },
					],
				},
				{
					displayName: 'Skip OSV CVE Lookup',
					name: 'skipCveLookup',
					type: 'boolean',
					default: false,
					description: 'Whether to skip live OSV.dev vulnerability scanning',
				},
				],
			},

			{
				displayName: 'Additional Fields',
				name: 'domainAdditionalFields',
				type: 'collection',
				placeholder: 'Add Field',
				default: {},
				displayOptions: { show: { resource: ['domainPosture'] } },
				options: [
				{
					displayName: 'Include Security.txt Check',
					name: 'includeSecurityTxt',
					type: 'boolean',
					default: true,
					description: 'Whether to check RFC 9116 security.txt',
				},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		// Optional fields live in per-resource "Additional Fields" collections.
		// Fall back to legacy top-level parameters so workflows saved with 1.0.x keep working.
		const optional = (collection: string, name: string, i: number, fallback: string | boolean) => {
			const extra = this.getNodeParameter(collection, i, {}) as IDataObject;
			if (extra && Object.prototype.hasOwnProperty.call(extra, name)) {
				return extra[name];
			}
			return this.getNodeParameter(name, i, fallback);
		};

		for (let i = 0; i < items.length; i++) {
			try {
				const resource = this.getNodeParameter('resource', i) as string;
				let endpoint = '';
				const body: IDataObject = {};

				if (resource === 'invoiceVerify') {
					endpoint = '/v1/invoice-verify/validate';
					body.xml = this.getNodeParameter('xml', i) as string;
					const profile = optional('invoiceAdditionalFields', 'profile', i, '') as string;
					if (profile) body.profile = profile;
				} else if (resource === 'railParse') {
					endpoint = '/v1/rail-parse/parse';
					body.content = this.getNodeParameter('content', i) as string;
				} else if (resource === 'clearScreen') {
					endpoint = '/v1/clear-screen/screen';
					body.name = this.getNodeParameter('name', i) as string;
					body.entity_type = optional('clearScreenAdditionalFields', 'entityType', i, 'entity') as string;
					const country = optional('clearScreenAdditionalFields', 'country', i, '') as string;
					if (country) body.country = country;
				} else if (resource === 'x12Forge') {
					endpoint = '/v1/x12-forge/validate';
					body.edi = this.getNodeParameter('edi', i) as string;
				} else if (resource === 'entityProof') {
					endpoint = '/v1/entity-proof/verify-entity';
					const query = optional('entityProofAdditionalFields', 'query', i, '') as string;
					const vatNumber = optional('entityProofAdditionalFields', 'vatNumber', i, '') as string;
					const lei = optional('entityProofAdditionalFields', 'lei', i, '') as string;
					const country = optional('entityProofAdditionalFields', 'country', i, '') as string;
					if (query) body.query = query;
					if (vatNumber) body.vat_number = vatNumber;
					if (lei) body.lei = lei;
					if (country) body.country = country;
				} else if (resource === 'edgarPulse') {
					endpoint = '/v1/edgar-pulse/financials';
					body.identifier = this.getNodeParameter('identifier', i) as string;
					body.period = optional('edgarAdditionalFields', 'period', i, 'annual') as string;
					body.limit = this.getNodeParameter('limit', i, 5) as number;
				} else if (resource === 'sbomShield') {
					endpoint = '/v1/sbom-shield/audit';
					body.sbom = this.getNodeParameter('sbom', i) as string;
					body.format = optional('sbomAdditionalFields', 'format', i, 'auto') as string;
					body.skipCveLookup = optional('sbomAdditionalFields', 'skipCveLookup', i, false) as boolean;
				} else if (resource === 'domainPosture') {
					endpoint = '/v1/domain-posture/assess';
					body.domain = this.getNodeParameter('domain', i) as string;
					body.includeSecurityTxt = optional('domainAdditionalFields', 'includeSecurityTxt', i, true) as boolean;
				} else {
					throw new NodeOperationError(this.getNode(), `Unsupported resource: ${resource}`, {
						itemIndex: i,
					});
				}

				const options: IHttpRequestOptions = {
					method: 'POST',
					url: `${BASE_URL}${endpoint}`,
					body,
					json: true,
				};

				const responseData = (await this.helpers.httpRequestWithAuthentication.call(
					this,
					'orbitechApi',
					options,
				)) as IDataObject;

				returnData.push({
					json: responseData,
					pairedItem: { item: i },
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error instanceof Error ? error.message : String(error) },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
