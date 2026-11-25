const Pool = require('../../lib/resources/Pool');
const { createHttpClient } = require('./helpers');

const uuid = 'f7cc95a3-7161-485d-ab2b-b13da6c9c0ea';
const pool = { uuid, name: 'my-pool', state: 'FullyExecuting' };
const page = { data: [pool], count: 1, total: 1, isTruncated: false, nextToken: null };
const policies = { policies: [{ type: 'Fixed', slotsCount: 2, name: 'default-policy' }] };
const filter = { operator: 'In', field: 'State', values: ['Closed', 'Closing'] };
const defaultPageBody = { Token: null, Filter: null, MaximumResults: 20, OrderBy: null, OrderType: null };
const pageBody = { Token: 'next-token', Filter: filter, MaximumResults: 10, OrderBy: 'Name', OrderType: 'ASC' };

let httpClient;
let pools;

beforeEach(() => {
  httpClient = createHttpClient();
  pools = new Pool(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Pool - constructor()', () => {
  it('targets /pools with every generic operation', () => {
    expect.hasAssertions();

    expect(pools.baseURL).toBe('/pools');
    expect(pools.operations).toStrictEqual(['list', 'get', 'create', 'delete', 'update', 'update_resources', 'clone']);
  });
});

describe('Pool - close()', () => {
  it('posts to close the pool', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(pools.close(uuid)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/pools/${uuid}/close`, null);
  });
});

describe('Pool - update_scaling_policies()', () => {
  it('puts the scaling policies', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(pools.update_scaling_policies(uuid, policies)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('PUT', `/pools/${uuid}/scaling`, policies);
  });
});

describe('Pool - check_scaling_policies_sanity()', () => {
  it('posts the scaling policies to the sanity check', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(pools.check_scaling_policies_sanity(policies)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/sanity-checks/pools/scaling', policies);
  });
});

describe('Pool - summaries()', () => {
  it('gets the pool summaries', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue([pool]);

    await expect(pools.summaries()).resolves.toStrictEqual([pool]);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/pools/summaries', null);
  });
});

describe('Pool - paginate()', () => {
  it('posts the default page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(pools.paginate()).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/pools/paginate', defaultPageBody);
  });

  it('posts the given page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(pools.paginate(10, 'next-token', filter, 'Name', 'ASC')).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/pools/paginate', pageBody);
  });
});

describe('Pool - summaries_paginate()', () => {
  it('posts the default page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(pools.summaries_paginate()).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/pools/summaries/paginate', defaultPageBody);
  });

  it('posts the given page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(pools.summaries_paginate(10, 'next-token', filter, 'Name', 'ASC')).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/pools/summaries/paginate', pageBody);
  });
});

describe('Pool - lastStderr()', () => {
  it('posts to get the stderr since last access', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('error line');

    await expect(pools.lastStderr(uuid)).resolves.toBe('error line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/pools/${uuid}/stderr`, null);
  });
});

describe('Pool - lastStdout()', () => {
  it('posts to get the stdout since last access', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('output line');

    await expect(pools.lastStdout(uuid)).resolves.toBe('output line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/pools/${uuid}/stdout`, null);
  });
});

describe('Pool - stderr()', () => {
  it('gets the whole stderr', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('error line');

    await expect(pools.stderr(uuid)).resolves.toBe('error line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/pools/${uuid}/stderr`);
  });
});

describe('Pool - stdout()', () => {
  it('gets the whole stdout', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('output line');

    await expect(pools.stdout(uuid)).resolves.toBe('output line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/pools/${uuid}/stdout`);
  });
});

describe('Pool - getCarbonFacts()', () => {
  it('gets the carbon facts without parameters', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ PUE: 1.001 });

    await expect(pools.getCarbonFacts(uuid)).resolves.toStrictEqual({ PUE: 1.001 });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/carbon/v1/pools/${uuid}/carbon-facts?`);
  });

  it('forwards the parameters as query string', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ PUE: 1.001 });

    await expect(pools.getCarbonFacts(uuid, { comparisonDatacenter: 'my-dc' })).resolves.toStrictEqual({ PUE: 1.001 });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/carbon/v1/pools/${uuid}/carbon-facts?comparisonDatacenter=my-dc`);
  });
});
