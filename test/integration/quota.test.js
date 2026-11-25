const QarnotSDK = require('../../index');
const config = require('./config_test');

const qarnot = new QarnotSDK(config);

const schedulingQuotasShape = {
  maxInstances: expect.any(Number),
  maxCores: expect.any(Number),
  runningInstancesCount: expect.any(Number),
  runningCoresCount: expect.any(Number),
};

describe('Computing quotas', function () {
  test('Can get user computing quotas', async function () {
    const computingQuotas = await qarnot.user.getComputingQuotas();
    expect(computingQuotas.flex).toMatchObject(schedulingQuotasShape);
    expect(computingQuotas.onDemand).toMatchObject(schedulingQuotasShape);
    expect(computingQuotas.reserved === null || Array.isArray(computingQuotas.reserved)).toBe(true);
  });

  test('Can get organization computing quotas', async function () {
    const computingQuotas = await qarnot.organization.getComputingQuotas();
    expect(computingQuotas.flex).toMatchObject(schedulingQuotasShape);
    expect(computingQuotas.onDemand).toMatchObject(schedulingQuotasShape);
    expect(computingQuotas.reserved === null || Array.isArray(computingQuotas.reserved)).toBe(true);
    // null when the test account is not allowed to read the per-user breakdown
    const { runningCountsPerUser } = computingQuotas.flex;
    expect(runningCountsPerUser === null || typeof runningCountsPerUser === 'object').toBe(true);
  });

  test('Organization resource exposes no generic operation', function () {
    expect(() => qarnot.organization.list()).toThrow('Method not allowed');
  });
});
