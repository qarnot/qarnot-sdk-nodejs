const Organization = require('../../lib/resources/Organization');
const { createHttpClient } = require('./helpers');

let httpClient;
let organization;

beforeEach(() => {
  httpClient = createHttpClient();
  organization = new Organization(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Organization - constructor()', () => {
  it('targets the organization computing quotas without generic operation', () => {
    expect.hasAssertions();

    expect(organization.baseURL).toBe('/quotas/computing-quotas/organization');
    expect(organization.operations).toStrictEqual([]);
  });
});

describe('Organization - getComputingQuotas()', () => {
  it('gets the organization computing quotas', async () => {
    expect.hasAssertions();

    const computingQuotas = {
      flex: { runningCountsPerUser: null, maxInstances: 64 },
      onDemand: { runningCountsPerUser: {}, maxInstances: 32 },
      reserved: [],
    };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(computingQuotas);

    await expect(organization.getComputingQuotas()).resolves.toStrictEqual(computingQuotas);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/quotas/computing-quotas/organization', null);
  });
});
