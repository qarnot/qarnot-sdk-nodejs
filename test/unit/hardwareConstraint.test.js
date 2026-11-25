const HardwareConstraint = require('../../lib/resources/HardwareConstraint');
const { createHttpClient } = require('./helpers');

const constraints = { data: [{ type: 'MinimumCoreHardware', coreCount: 16 }], total: 1 };

let httpClient;
let hardwareConstraints;

beforeEach(() => {
  httpClient = createHttpClient();
  hardwareConstraints = new HardwareConstraint(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('HardwareConstraint - constructor()', () => {
  it('targets /hardware-constraints with list as only operation', () => {
    expect.hasAssertions();

    expect(hardwareConstraints.baseURL).toBe('/hardware-constraints');
    expect(hardwareConstraints.operations).toStrictEqual(['list']);
  });
});

describe('HardwareConstraint - list()', () => {
  it('uses the default pagination', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'get').mockResolvedValue(constraints);

    await expect(hardwareConstraints.list()).resolves.toStrictEqual(constraints);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith('/hardware-constraints?offset=0&limit=50');
  });

  it('uses the given pagination', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'get').mockResolvedValue(constraints);

    await expect(hardwareConstraints.list({ offset: 100, limit: 10 })).resolves.toStrictEqual(constraints);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith('/hardware-constraints?offset=100&limit=10');
  });
});
