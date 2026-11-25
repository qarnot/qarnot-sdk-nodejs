const Task = require('../../lib/resources/Task');
const { createHttpClient } = require('./helpers');

const uuid = '00181edb-f156-4a06-a5af-54d503b5a7a0';
const task = { uuid, name: 'helloworld', state: 'Success' };
const page = { data: [task], count: 1, total: 1, isTruncated: false, nextToken: null };
const filter = { operator: 'Equal', field: 'State', value: 'Success' };
const defaultPageBody = { Token: null, Filter: null, MaximumResults: 20, OrderBy: null, OrderType: null };
const pageBody = { Token: 'next-token', Filter: filter, MaximumResults: 50, OrderBy: 'CreationDate', OrderType: 'DESC' };

let httpClient;
let tasks;

beforeEach(() => {
  httpClient = createHttpClient();
  tasks = new Task(httpClient);
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Task - constructor()', () => {
  it('targets /tasks with list, get, delete, update_resources and clone as generic operations', () => {
    expect.hasAssertions();

    expect(tasks.baseURL).toBe('/tasks');
    expect(tasks.operations).toStrictEqual(['list', 'get', 'delete', 'update_resources', 'clone']);
  });
});

describe('Task - submit()', () => {
  it('posts the task and returns its uuid', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'post').mockResolvedValue({ uuid });

    await expect(tasks.submit({ name: 'helloworld' })).resolves.toStrictEqual({ uuid });
    expect(httpClient.post).toHaveBeenCalledTimes(1);
    expect(httpClient.post).toHaveBeenCalledWith('/tasks', { name: 'helloworld' });
  });
});

describe('Task - run()', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(httpClient, 'post').mockResolvedValue({ uuid });
    jest.spyOn(process.stdout, 'write').mockImplementation(() => true);
    jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('prints the outputs every 10s until the task ends, then returns it', async () => {
    expect.hasAssertions();

    jest
      .spyOn(httpClient, 'executeHttp')
      .mockResolvedValueOnce('hello\n')
      .mockResolvedValueOnce('')
      .mockResolvedValueOnce({ uuid, state: 'FullyExecuting' })
      .mockResolvedValueOnce('')
      .mockResolvedValueOnce('oops\n')
      .mockResolvedValueOnce(task);

    const running = tasks.run({ name: 'helloworld' });
    await jest.advanceTimersByTimeAsync(10000);
    await jest.advanceTimersByTimeAsync(10000);

    await expect(running).resolves.toStrictEqual(task);
    expect(httpClient.post).toHaveBeenCalledTimes(1);
    expect(httpClient.post).toHaveBeenCalledWith('/tasks', { name: 'helloworld' });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(6);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(1, 'POST', `/tasks/${uuid}/stdout`, null);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(2, 'POST', `/tasks/${uuid}/stderr`, null);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(3, 'GET', `/tasks/${uuid}`, null);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(4, 'POST', `/tasks/${uuid}/stdout`, null);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(5, 'POST', `/tasks/${uuid}/stderr`, null);
    expect(httpClient.executeHttp).toHaveBeenNthCalledWith(6, 'GET', `/tasks/${uuid}`, null);
    expect(process.stdout.write).toHaveBeenCalledTimes(1);
    expect(process.stdout.write).toHaveBeenCalledWith('hello\n');
    expect(process.stderr.write).toHaveBeenCalledTimes(1);
    expect(process.stderr.write).toHaveBeenCalledWith('oops\n');
  });

  it('stops when the task is cancelled', async () => {
    expect.hasAssertions();

    const cancelledTask = { uuid, state: 'Cancelled' };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValueOnce('').mockResolvedValueOnce('').mockResolvedValueOnce(cancelledTask);

    const running = tasks.run({ name: 'helloworld' });
    await jest.advanceTimersByTimeAsync(10000);

    await expect(running).resolves.toStrictEqual(cancelledTask);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(3);
    expect(process.stdout.write).toHaveBeenCalledTimes(0);
    expect(process.stderr.write).toHaveBeenCalledTimes(0);
  });

  it('stops when the task fails', async () => {
    expect.hasAssertions();

    const failedTask = { uuid, state: 'Failure' };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValueOnce('').mockResolvedValueOnce('').mockResolvedValueOnce(failedTask);

    const running = tasks.run({ name: 'helloworld' });
    await jest.advanceTimersByTimeAsync(10000);

    await expect(running).resolves.toStrictEqual(failedTask);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(3);
  });
});

describe('Task - summaries()', () => {
  it('gets the task summaries', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue([task]);

    await expect(tasks.summaries()).resolves.toStrictEqual([task]);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/tasks/summaries', null);
  });
});

describe('Task - lastStderr()', () => {
  it('posts to get the stderr since last access', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('error line');

    await expect(tasks.lastStderr(uuid)).resolves.toBe('error line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/stderr`, null);
  });
});

describe('Task - lastStdout()', () => {
  it('posts to get the stdout since last access', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('output line');

    await expect(tasks.lastStdout(uuid)).resolves.toBe('output line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/stdout`, null);
  });
});

describe('Task - stderr()', () => {
  it('gets the whole stderr', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('error line');

    await expect(tasks.stderr(uuid)).resolves.toBe('error line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/tasks/${uuid}/stderr`);
  });
});

describe('Task - stdout()', () => {
  it('gets the whole stdout', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('output line');

    await expect(tasks.stdout(uuid)).resolves.toBe('output line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/tasks/${uuid}/stdout`);
  });
});

describe('Task - instanceStderr()', () => {
  it('gets the stderr of the instance', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('error line');

    await expect(tasks.instanceStderr(uuid, 2)).resolves.toBe('error line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/tasks/${uuid}/stderr/2`);
  });
});

describe('Task - instanceStdout()', () => {
  it('gets the stdout of the instance', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue('output line');

    await expect(tasks.instanceStdout(uuid, 2)).resolves.toBe('output line');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/tasks/${uuid}/stdout/2`);
  });
});

describe('Task - triggerSnapshot()', () => {
  it('posts the snapshot config', async () => {
    expect.hasAssertions();

    const snapshotConfig = { whitelist: '.*white.*', bucket: 'my-bucket' };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(tasks.triggerSnapshot(uuid, snapshotConfig)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/snapshot`, snapshotConfig);
  });
});

describe('Task - triggerPeriodicSnapshot()', () => {
  it('posts the periodic snapshot config', async () => {
    expect.hasAssertions();

    const snapshotConfig = { interval: 30, bucket: 'my-bucket' };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(tasks.triggerPeriodicSnapshot(uuid, snapshotConfig)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/snapshot/periodic`, snapshotConfig);
  });
});

describe('Task - abort()', () => {
  it('sends no payload without cancellation parameters', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(tasks.abort(uuid)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/abort`, null);
  });

  it('forwards the cancellation parameters as is', async () => {
    expect.hasAssertions();

    const cancellation = { cancellationMode: 'soft', globalCancellationCommand: 'save.sh', uploadResults: true };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(undefined);

    await expect(tasks.abort(uuid, cancellation)).resolves.toBeUndefined();
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/abort`, cancellation);
  });
});

describe('Task - getCancellationRequests()', () => {
  it('gets the cancellation requests of the task', async () => {
    expect.hasAssertions();

    const cancellationRequests = [{ taskUuid: uuid, cancellationMode: 'soft', cancellationState: 'success' }];
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(cancellationRequests);

    await expect(tasks.getCancellationRequests(uuid)).resolves.toStrictEqual(cancellationRequests);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/tasks/${uuid}/cancellations`);
  });
});

describe('Task - paginate()', () => {
  it('posts the default page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(tasks.paginate()).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/tasks/paginate', defaultPageBody);
  });

  it('posts the given page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(tasks.paginate(50, 'next-token', filter, 'CreationDate', 'DESC')).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/tasks/paginate', pageBody);
  });
});

describe('Task - summaries_paginate()', () => {
  it('posts the default page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(tasks.summaries_paginate()).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/tasks/summaries/paginate', defaultPageBody);
  });

  it('posts the given page request', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(page);

    await expect(tasks.summaries_paginate(50, 'next-token', filter, 'CreationDate', 'DESC')).resolves.toStrictEqual(page);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/tasks/summaries/paginate', pageBody);
  });
});

describe('Task - resume()', () => {
  it('posts the task data to resume the task', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ uuid: 'resumed-uuid' });

    await expect(tasks.resume(uuid, { name: 'resumed' })).resolves.toStrictEqual({ uuid: 'resumed-uuid' });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/resume`, { name: 'resumed' });
  });
});

describe('Task - recover()', () => {
  it('posts the task data to recover the task', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ uuid: 'recovered-uuid' });

    await expect(tasks.recover(uuid, { name: 'recovered' })).resolves.toStrictEqual({ uuid: 'recovered-uuid' });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/recover`, { name: 'recovered' });
  });
});

describe('Task - retry()', () => {
  it('posts the task data to retry the task', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ uuid: 'retried-uuid' });

    await expect(tasks.retry(uuid, { name: 'retried' })).resolves.toStrictEqual({ uuid: 'retried-uuid' });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', `/tasks/${uuid}/retry`, { name: 'retried' });
  });
});

describe('Task - getCarbonFacts()', () => {
  it('gets the carbon facts without parameters', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ PUE: 1.001 });

    await expect(tasks.getCarbonFacts(uuid)).resolves.toStrictEqual({ PUE: 1.001 });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/carbon/v1/tasks/${uuid}/carbon-facts?`);
  });

  it('forwards the parameters as query string', async () => {
    expect.hasAssertions();

    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue({ PUE: 1.001 });

    await expect(tasks.getCarbonFacts(uuid, { comparisonDatacenter: 'my-dc' })).resolves.toStrictEqual({ PUE: 1.001 });
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/carbon/v1/tasks/${uuid}/carbon-facts?comparisonDatacenter=my-dc`);
  });
});

describe('Task - getPortForwarding()', () => {
  it('gets the port forwarding of the task', async () => {
    expect.hasAssertions();

    const portForwarding = { 0: { vdi: { port: 8000 } } };
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(portForwarding);

    await expect(tasks.getPortForwarding(uuid)).resolves.toStrictEqual(portForwarding);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', `/v1/network/tasks/${uuid}/port-forward`);
  });
});
