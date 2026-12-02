const QarnotSDK = require('../../index');
const config = require('./config_test');

const qarnot = new QarnotSDK(config);

const pageShape = {
  data: expect.any(Array),
  count: expect.any(Number),
  total: expect.any(Number),
  isTruncated: expect.any(Boolean),
};

describe('Scheduler', function () {
  test('Can list visible queues', async function () {
    const queues = await qarnot.scheduler.listQueues();
    expect(queues).toMatchObject({ ...pageShape, isTruncated: false });
    // the user scope always contains the flex and on demand queues
    const userQueueIds = queues.data.filter((q) => q.scope === 'user').map((q) => q.id);
    expect(userQueueIds).toEqual(expect.arrayContaining(['flex-default', 'ondemand-default']));
  });

  test('Can get the metadata of a queue', async function () {
    const queue = await qarnot.scheduler.getQueue('user', 'flex-default');
    expect(queue).toMatchObject({ scope: 'user', id: 'flex-default', schedulingClass: 'flex' });
  });

  test('Getting an unknown queue fails with 404', async function () {
    await expect(qarnot.scheduler.getQueue('user', 'unknown-queue')).rejects.toMatchObject({ status: 404 });
  });

  test('Can get the content of a queue', async function () {
    const content = await qarnot.scheduler.getQueueContent('user', 'flex-default', { limit: 1 });
    expect(content).toMatchObject(pageShape);
    expect(content.data.length).toBeLessThanOrEqual(1);
  });

  test('Getting the content of an unknown queue fails with 404', async function () {
    await expect(qarnot.scheduler.getQueueContent('user', 'unknown-queue')).rejects.toMatchObject({ status: 404 });
  });

  test('Scheduler resource exposes no generic operation', function () {
    expect(() => qarnot.scheduler.list()).toThrow('Method not allowed');
  });
});
