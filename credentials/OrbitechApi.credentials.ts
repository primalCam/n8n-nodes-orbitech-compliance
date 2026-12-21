import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class OrbitechApi implements ICredentialType {
	name = 'orbitechApi';

	displayName = 'Orbitech API';

	icon = { light: 'file:orbitech.svg', dark: 'file:orbitech.svg' } as const;

	documentationUrl = 'https://api.orbitechllc.com';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description:
				'Universal orb_live_ API key for all 8 Orbitech engines. Purchase prepaid packs ($19-$299) at https://api.orbitechllc.com.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://api.orbitechllc.com',
			url: '/v1/billing/balance',
			method: 'GET',
		},
	};
}
