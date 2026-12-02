const Scheduler = require('../../lib/resources/Scheduler');
const { createHttpClient } = require('./helpers');

let httpClient;
let scheduler;

beforeEach(() => {
  httpClient = createHttpClient();
  scheduler = new Scheduler(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Scheduler - constructor()', () => {
  it('targets the queues without generic operation', () => {
    expect.hasAssertions();

    expect(scheduler.queuesURL).toBe('/queues');
    expect(scheduler.operations).toStrictEqual([]);
  });

  it('does not expose the generic operations', () => {
    expect.hasAssertions();

    expect(() => scheduler.list()).toThrow('Method not allowed');
    expect(() => scheduler.get('flex-default')).toThrow('Method not allowed');
    expect(() => scheduler.create({})).toThrow('Method not allowed');
    expect(() => scheduler.delete('flex-default')).toThrow('Method not allowed');
  });
});

describe('Scheduler - listQueues()', () => {
  it('lists the visible queues', async () => {
    expect.hasAssertions();

    const queues = {
      data: [{ scope: 'user', id: 'flex-default', schedulingClass: 'flex', reservationName: null }],
      count: 1,
      total: 1,
      isTruncated: false,
      nextToken: null,
    };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(queues);

    await expect(scheduler.listQueues()).resolves.toStrictEqual(queues);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues', null);
  });
});

describe('Scheduler - getQueue()', () => {
  it('gets the metadata of a queue', async () => {
    expect.hasAssertions();

    const queue = {
      scope: 'organization',
      id: 'reserved-My-Xeons',
      schedulingClass: 'reserved',
      reservationName: 'My-Xeons',
    };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(queue);

    await expect(scheduler.getQueue('organization', 'reserved-My-Xeons')).resolves.toStrictEqual(queue);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues/organization/reserved-My-Xeons', null);
  });

  it('encodes the scope and id path segments', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({});

    await scheduler.getQueue('organization', 'reserved-My Xeons/2');

    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues/organization/reserved-My%20Xeons%2F2', null);
  });
});

describe('Scheduler - getQueueContent()', () => {
  it('gets the first page of a queue without query parameters', async () => {
    expect.hasAssertions();

    const content = { data: [], count: 0, total: 0, isTruncated: false, nextToken: null };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(content);

    await expect(scheduler.getQueueContent('user', 'flex-default')).resolves.toStrictEqual(content);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues/user/flex-default/content', null);
  });

  it('passes the page token and limit as query parameters', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({});

    await scheduler.getQueueContent('organization', 'ondemand-default', { token: 'eyJS+a/b=', limit: 50 });

    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith(
      'GET',
      '/queues/organization/ondemand-default/content?token=eyJS%2Ba%2Fb%3D&limit=50',
      null
    );
  });

  it('omits null options', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({});

    await scheduler.getQueueContent('user', 'flex-default', { token: null, limit: 10 });

    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues/user/flex-default/content?limit=10', null);
  });

  it('encodes the scope and id path segments', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({});

    await scheduler.getQueueContent('organization', 'reserved-My Xeons/2');

    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/queues/organization/reserved-My%20Xeons%2F2/content', null);
  });
});
