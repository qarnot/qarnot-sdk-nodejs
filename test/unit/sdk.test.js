const QarnotSDK = require('../../index');
const RestClient = require('../../lib/client');
const Bucket = require('../../lib/resources/Bucket');
const HardwareConstraint = require('../../lib/resources/HardwareConstraint');
const Job = require('../../lib/resources/Job');
const Organization = require('../../lib/resources/Organization');
const Pool = require('../../lib/resources/Pool');
const Profile = require('../../lib/resources/Profile');
const Scheduler = require('../../lib/resources/Scheduler');
const Task = require('../../lib/resources/Task');
const User = require('../../lib/resources/User');

const defaultConfig = {
  clusterUrl: 'https://api.qarnot.com',
  clusterUnsafe: false,
  storageUrl: 'https://storage.qarnot.com/',
  s3ForcePathStyle: false,
};

describe('QarnotSDK - constructor()', () => {
  it('applies the default config', () => {
    expect.hasAssertions();

    const sdk = new QarnotSDK({ auth: 'my-token' });

    expect(sdk.config).toStrictEqual({ ...defaultConfig, auth: 'my-token' });
  });

  it('lets the given config override the defaults', () => {
    expect.hasAssertions();

    const sdk = new QarnotSDK({ auth: 'my-token', clusterUrl: 'https://api.test', clusterUnsafe: true });

    expect(sdk.config).toStrictEqual({
      ...defaultConfig,
      clusterUrl: 'https://api.test',
      clusterUnsafe: true,
      auth: 'my-token',
    });
  });

  it('creates an http client from the config', () => {
    expect.hasAssertions();

    const sdk = new QarnotSDK({ auth: 'my-token' });

    expect(sdk.httpClient).toBeInstanceOf(RestClient);
    expect(sdk.httpClient.config).toStrictEqual({
      ...defaultConfig,
      auth: 'my-token',
      retryIntervalMs: 1000,
      retryMaxNumber: 5,
    });
  });

  it('exposes every API resource on the shared http client', () => {
    expect.hasAssertions();

    const sdk = new QarnotSDK({ auth: 'my-token' });

    expect(sdk.profiles).toBeInstanceOf(Profile);
    expect(sdk.tasks).toBeInstanceOf(Task);
    expect(sdk.user).toBeInstanceOf(User);
    expect(sdk.pools).toBeInstanceOf(Pool);
    expect(sdk.jobs).toBeInstanceOf(Job);
    expect(sdk.hardwareConstraints).toBeInstanceOf(HardwareConstraint);
    expect(sdk.organization).toBeInstanceOf(Organization);
    expect(sdk.scheduler).toBeInstanceOf(Scheduler);
    expect(sdk.profiles.httpClient).toBe(sdk.httpClient);
    expect(sdk.tasks.httpClient).toBe(sdk.httpClient);
    expect(sdk.user.httpClient).toBe(sdk.httpClient);
    expect(sdk.pools.httpClient).toBe(sdk.httpClient);
    expect(sdk.jobs.httpClient).toBe(sdk.httpClient);
    expect(sdk.hardwareConstraints.httpClient).toBe(sdk.httpClient);
    expect(sdk.organization.httpClient).toBe(sdk.httpClient);
    expect(sdk.scheduler.httpClient).toBe(sdk.httpClient);
  });

  it('exposes the buckets on the user and the config', () => {
    expect.hasAssertions();

    const sdk = new QarnotSDK({ auth: 'my-token' });

    expect(sdk.buckets).toBeInstanceOf(Bucket);
    expect(sdk.buckets._userClass).toBe(sdk.user);
    expect(sdk.buckets._config).toBe(sdk.config);
  });
});
