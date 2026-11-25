const Resource = require('../../lib/resources/Resource');
const { createHttpClient } = require('./helpers');

class Thing extends Resource {
  constructor(httpClient, operations) {
    super(httpClient);
    this.baseURL = '/things';
    this.operations = operations;
  }
}

const allOperations = ['get', 'create', 'list', 'delete', 'update', 'update_resources', 'clone'];
const thing = { uuid: 'abc', name: 'thing' };

describe('Resource - constructor()', () => {
  it('has no base URL and no operation by default', () => {
    expect.hasAssertions();

    const resource = new Resource(createHttpClient());

    expect(resource.baseURL).toBe('');
    expect(resource.operations).toStrictEqual([]);
  });
});

describe('Resource - isMethodAvailable()', () => {
  it('is true for a listed operation and false otherwise', () => {
    expect.hasAssertions();

    const resource = new Thing(createHttpClient(), ['list']);

    expect(resource.isMethodAvailable('list')).toBe(true);
    expect(resource.isMethodAvailable('get')).toBe(false);
  });
});

describe('Resource - refused operations', () => {
  let httpClient;
  let resource;

  beforeEach(() => {
    httpClient = createHttpClient();
    resource = new Thing(httpClient, []);
    jest.spyOn(httpClient, 'executeHttp');
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('get() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.get('abc')).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('create() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.create(thing)).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('list() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.list()).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('delete() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.delete('abc')).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('update() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.update('abc', thing)).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('update_resources() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.update_resources('abc')).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });

  it('clone() throws without request', () => {
    expect.hasAssertions();

    expect(() => resource.clone('abc', thing)).toThrow('Method not allowed');
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(0);
  });
});

describe('Resource - allowed operations', () => {
  let httpClient;
  let resource;

  beforeEach(() => {
    httpClient = createHttpClient();
    resource = new Thing(httpClient, allOperations);
    jest.spyOn(httpClient, 'executeHttp').mockResolvedValue(thing);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  it('get() gets the item by uuid', async () => {
    expect.hasAssertions();

    await expect(resource.get('abc')).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/things/abc', null);
  });

  it('create() posts the item', async () => {
    expect.hasAssertions();

    await expect(resource.create({ name: 'thing' })).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/things', { name: 'thing' });
  });

  it('list() gets all items', async () => {
    expect.hasAssertions();

    await expect(resource.list()).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('GET', '/things', null);
  });

  it('delete() deletes the item by uuid', async () => {
    expect.hasAssertions();

    await expect(resource.delete('abc')).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('DELETE', '/things/abc', null);
  });

  it('update() puts the item', async () => {
    expect.hasAssertions();

    await expect(resource.update('abc', { name: 'renamed' })).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('PUT', '/things/abc', { name: 'renamed' });
  });

  it('update_resources() patches the item', async () => {
    expect.hasAssertions();

    await expect(resource.update_resources('abc')).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('PATCH', '/things/abc', null);
  });

  it('clone() posts the clone of the item', async () => {
    expect.hasAssertions();

    await expect(resource.clone('abc', { name: 'copy' })).resolves.toStrictEqual(thing);
    expect(httpClient.executeHttp).toHaveBeenCalledTimes(1);
    expect(httpClient.executeHttp).toHaveBeenCalledWith('POST', '/things/abc/clone', { name: 'copy' });
  });
});
