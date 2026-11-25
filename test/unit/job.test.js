const Job = require('../../lib/resources/Job');
const { createHttpClient } = require('./helpers');

const uuid = 'bb43b1cb-c03f-4417-9210-a265de8995e9';
const job = { uuid, name: 'my-job', state: 'Active' };
const page = { data: [job], count: 1, total: 1, isTruncated: false, nextToken: null };
const filter = { operator: 'Equal', field: 'State', value: 'Active' };

let httpClient;
let jobs;

beforeEach(() => {
  httpClient = createHttpClient();
  jobs = new Job(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Job - constructor()', () => {
  it('targets /jobs with list, get, create, delete and terminate as operations', () => {
    expect.hasAssertions();

    expect(jobs.baseURL).toBe('/jobs');
    expect(jobs.operations).toStrictEqual(['list', 'get', 'create', 'delete', 'terminate']);
  });
});

describe('Job - getTasks()', () => {
  it('gets the tasks of the job', async () => {
    expect.hasAssertions();

    const tasks = [{ uuid: 'task-uuid', name: 'my-task' }];
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(tasks);

    await expect(jobs.getTasks(uuid)).resolves.toStrictEqual(tasks);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/jobs/${uuid}/tasks`, null);
  });
});

describe('Job - delete()', () => {
  it('deletes the job without forcing by default', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(jobs.delete(uuid)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('DELETE', `/jobs/${uuid}`, null);
  });

  it('deletes the job without forcing when force is disabled', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(jobs.delete(uuid, { force: false })).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('DELETE', `/jobs/${uuid}`, null);
  });

  it('forces the deletion when force is enabled', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(jobs.delete(uuid, { force: true })).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('DELETE', `/jobs/${uuid}?force=true`, null);
  });
});

describe('Job - terminate()', () => {
  it('posts to terminate the job', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(jobs.terminate(uuid)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/jobs/${uuid}/terminate`, null);
  });
});

describe('Job - paginate()', () => {
  it('posts the default page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(jobs.paginate()).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/jobs/paginate', {
      Token: null,
      Filter: null,
      MaximumResults: 20,
      OrderBy: null,
      OrderType: null,
    });
  });

  it('posts the given page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(jobs.paginate(5, 'next-token', filter, 'CreationDate', 'DESC')).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/jobs/paginate', {
      Token: 'next-token',
      Filter: filter,
      MaximumResults: 5,
      OrderBy: 'CreationDate',
      OrderType: 'DESC',
    });
  });
});
