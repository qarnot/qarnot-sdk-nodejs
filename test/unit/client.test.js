const axios = require('axios');
const RestClient = require('../../lib/client');
const HttpError = require('../../lib/httpError');

const config = { clusterUrl: 'https://api.test', auth: 'my-token', retryIntervalMs: 10, retryMaxNumber: 2 };

const response = (status, data = {}) => ({ status, statusText: `status ${status}`, data });

describe('RestClient - constructor()', () => {
  it('throws without config', () => {
    expect.hasAssertions();

    expect(() => new RestClient()).toThrow('Empty config');
  });

  it('applies the retry defaults', () => {
    expect.hasAssertions();

    const client = new RestClient({ clusterUrl: 'https://api.test' });

    expect(client.config).toStrictEqual({ clusterUrl: 'https://api.test', retryIntervalMs: 1000, retryMaxNumber: 5 });
    expect(client.transientStatusCodes).toStrictEqual([429, 500, 502, 503, 504]);
  });

  it('does not mutate the given config', () => {
    expect.hasAssertions();

    const givenConfig = { clusterUrl: 'https://api.test' };
    new RestClient(givenConfig);

    expect(givenConfig).toStrictEqual({ clusterUrl: 'https://api.test' });
  });
});

describe('RestClient - executeHttp()', () => {
  let client;

  beforeEach(() => {
    client = new RestClient(config);
    jest.spyOn(RestClient, 'wait').mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('sends the request and returns the response data', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(200, { uuid: 'abc' }));

    const result = await client.executeHttp('POST', '/tasks/abc/abort', { cancellationMode: 'soft' }, { 'x-id': '1' });

    expect(result).toStrictEqual({ uuid: 'abc' });
    expect(axios.request).toHaveBeenCalledTimes(1);
    const { httpsAgent, ...options } = axios.request.mock.calls[0][0];
    expect(options).toStrictEqual({
      method: 'POST',
      url: 'https://api.test/tasks/abc/abort',
      headers: { 'authorization': 'my-token', 'x-id': '1' },
      timeout: 30000,
      data: { cancellationMode: 'soft' },
      validateStatus: null,
    });
    expect(httpsAgent.options.rejectUnauthorized).toBe(true);
    expect(RestClient.wait).toHaveBeenCalledTimes(0);
  });

  it('uses the configured timeout and accepts an unsafe cluster', async () => {
    expect.hasAssertions();

    const unsafeClient = new RestClient({ ...config, timeout: 1000, clusterUnsafe: true });
    jest.spyOn(axios, 'request').mockResolvedValue(response(200));

    await unsafeClient.executeHttp('GET', '/tasks');

    expect(axios.request).toHaveBeenCalledTimes(1);
    const { httpsAgent, timeout } = axios.request.mock.calls[0][0];
    expect(timeout).toBe(1000);
    expect(httpsAgent.options.rejectUnauthorized).toBe(false);
  });

  it('returns the whole response on redirection', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(302, 'moved'));

    const result = await client.executeHttp('GET', '/tasks');

    expect(result).toStrictEqual({ status: 302, statusText: 'status 302', data: 'moved' });
    expect(axios.request).toHaveBeenCalledTimes(1);
  });

  it('throws an HttpError with the message from data.message', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(404, { message: 'Task not found' }));

    const error = await client.executeHttp('GET', '/tasks/abc').catch((err) => err);

    expect(error).toBeInstanceOf(HttpError);
    expect(error.message).toBe('Task not found');
    expect(error.status).toBe(404);
    expect(error.statusText).toBe('status 404');
    expect(error.data).toStrictEqual({ message: 'Task not found' });
    expect(axios.request).toHaveBeenCalledTimes(1);
  });

  it('throws an HttpError with the message from data.error.message', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(400, { error: { message: 'Invalid body' } }));

    const error = await client.executeHttp('POST', '/tasks').catch((err) => err);

    expect(error).toBeInstanceOf(HttpError);
    expect(error.message).toBe('Invalid body');
    expect(error.status).toBe(400);
    expect(error.data).toStrictEqual({ error: { message: 'Invalid body' } });
  });

  it('throws an HttpError with a default message when the response has none', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(403));

    const error = await client.executeHttp('GET', '/tasks').catch((err) => err);

    expect(error).toBeInstanceOf(HttpError);
    expect(error.message).toBe('unknown error');
    expect(error.status).toBe(403);
    expect(error.data).toStrictEqual({});
  });

  it('does not retry on a non transient error', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(400));

    await expect(client.executeHttp('GET', '/tasks')).rejects.toThrow(HttpError);

    expect(axios.request).toHaveBeenCalledTimes(1);
    expect(RestClient.wait).toHaveBeenCalledTimes(0);
  });

  it('retries on a transient error and returns the data once it succeeds', async () => {
    expect.hasAssertions();

    jest
      .spyOn(axios, 'request')
      .mockResolvedValueOnce(response(429))
      .mockResolvedValueOnce(response(502))
      .mockResolvedValueOnce(response(200, 'ok'));

    const result = await client.executeHttp('GET', '/tasks');

    expect(result).toBe('ok');
    expect(axios.request).toHaveBeenCalledTimes(3);
    expect(RestClient.wait).toHaveBeenCalledTimes(2);
    expect(RestClient.wait).toHaveBeenNthCalledWith(1, 10);
    expect(RestClient.wait).toHaveBeenNthCalledWith(2, 20);
  });

  it('gives up after retryMaxNumber retries', async () => {
    expect.hasAssertions();

    jest.spyOn(axios, 'request').mockResolvedValue(response(503));

    const error = await client.executeHttp('GET', '/tasks').catch((err) => err);

    expect(error).toBeInstanceOf(HttpError);
    expect(error.status).toBe(503);
    expect(axios.request).toHaveBeenCalledTimes(3);
    expect(RestClient.wait).toHaveBeenCalledTimes(2);
    expect(RestClient.wait).toHaveBeenNthCalledWith(1, 10);
    expect(RestClient.wait).toHaveBeenNthCalledWith(2, 20);
  });
});

describe('RestClient - verb helpers', () => {
  let client;

  beforeEach(() => {
    client = new RestClient(config);
    jest.spyOn(client, 'executeHttp').mockResolvedValue({ uuid: 'abc' });
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('get() sends a GET request', async () => {
    expect.hasAssertions();

    await expect(client.get('/tasks')).resolves.toStrictEqual({ uuid: 'abc' });
    expect(client.executeHttp).toHaveBeenCalledTimes(1);
    expect(client.executeHttp).toHaveBeenCalledWith('GET', '/tasks');
  });

  it('post() sends a POST request with its body', async () => {
    expect.hasAssertions();

    await expect(client.post('/tasks', { name: 'a' })).resolves.toStrictEqual({ uuid: 'abc' });
    expect(client.executeHttp).toHaveBeenCalledTimes(1);
    expect(client.executeHttp).toHaveBeenCalledWith('POST', '/tasks', { name: 'a' });
  });

  it('put() sends a PUT request with its body', async () => {
    expect.hasAssertions();

    await expect(client.put('/tasks/abc', { name: 'b' })).resolves.toStrictEqual({ uuid: 'abc' });
    expect(client.executeHttp).toHaveBeenCalledTimes(1);
    expect(client.executeHttp).toHaveBeenCalledWith('PUT', '/tasks/abc', { name: 'b' });
  });

  it('delete() sends a DELETE request', async () => {
    expect.hasAssertions();

    await expect(client.delete('/tasks/abc')).resolves.toStrictEqual({ uuid: 'abc' });
    expect(client.executeHttp).toHaveBeenCalledTimes(1);
    expect(client.executeHttp).toHaveBeenCalledWith('DELETE', '/tasks/abc');
  });
});

describe('RestClient - wait()', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('resolves after the given duration', async () => {
    expect.hasAssertions();

    jest.useFakeTimers();
    let resolved = false;
    const waiting = RestClient.wait(500).then(() => {
      resolved = true;
    });

    await jest.advanceTimersByTimeAsync(499);
    expect(resolved).toBe(false);

    await jest.advanceTimersByTimeAsync(1);
    await waiting;
    expect(resolved).toBe(true);
  });
});
