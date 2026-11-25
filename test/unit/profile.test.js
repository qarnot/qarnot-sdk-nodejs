const Profile = require('../../lib/resources/Profile');
const { createHttpClient } = require('./helpers');

const profile = { name: 'docker-batch', constants: [] };

let httpClient;
let profiles;

beforeEach(() => {
  httpClient = createHttpClient();
  profiles = new Profile(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Profile - constructor()', () => {
  it('targets /profiles without generic operation', () => {
    expect.hasAssertions();

    expect(profiles.baseURL).toBe('/profiles');
    expect(profiles.operations).toStrictEqual([]);
  });
});

describe('Profile - list()', () => {
  it('gets the profile names', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'get').mockResolvedValue(['docker-batch']);

    await expect(profiles.list()).resolves.toStrictEqual(['docker-batch']);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith('/profiles');
  });
});

describe('Profile - get()', () => {
  it('gets the profile by name', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'get').mockResolvedValue(profile);

    await expect(profiles.get('docker-batch')).resolves.toStrictEqual(profile);
    expect(httpClient.get).toHaveBeenCalledTimes(1);
    expect(httpClient.get).toHaveBeenCalledWith('/profiles/docker-batch');
  });
});
