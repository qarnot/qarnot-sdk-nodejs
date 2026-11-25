const User = require('../../lib/resources/User');
const { createHttpClient } = require('./helpers');

let httpClient;
let user;

beforeEach(() => {
  httpClient = createHttpClient();
  user = new User(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('User - constructor()', () => {
  it('targets /info without generic operation', () => {
    expect.hasAssertions();

    expect(user.baseURL).toBe('/info');
    expect(user.operations).toStrictEqual([]);
  });
});

describe('User - get()', () => {
  it('gets the current user info', async () => {
    expect.hasAssertions();

    const userInfo = { email: 'user@example.com', maxTask: 100 };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(userInfo);

    await expect(user.get()).resolves.toStrictEqual(userInfo);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/info', null);
  });
});

describe('User - getComputingQuotas()', () => {
  it('gets the current user computing quotas', async () => {
    expect.hasAssertions();

    const computingQuotas = { flex: { maxInstances: 64 }, onDemand: { maxInstances: 32 }, reserved: [] };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(computingQuotas);

    await expect(user.getComputingQuotas()).resolves.toStrictEqual(computingQuotas);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/quotas/computing-quotas/user', null);
  });
});
