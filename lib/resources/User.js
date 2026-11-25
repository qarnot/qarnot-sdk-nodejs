const Resource = require('./Resource');

/** @namespace user */
class User extends Resource {
  constructor(httpClient) {
    super(httpClient);
    this.baseURL = '/info';
  }

  /** Information and quotas about the current user<br>
   * `computingQuotas` holds the computing quotas of the user and of its organization: see
   * {@link user.getComputingQuotas} and {@link organization.getComputingQuotas} for their detail.
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Users/paths/~1v%7Bversion%7D~1info/get}
   * @memberof user
   * @name get
   * @function
   * @example <caption>Usage</caption>
   * const user = await Qarnot.user.get();
   * console.log(user);
   * @example <caption>Output</caption>
   * {
   *   email: 'cool.user@example.com',
   *   organizationName: 'my-organization',
   *   maxBucket: 100,
   *   maxTask: 100,
   *   taskCount: 6,
   *   maxJob: 100,
   *   jobCount: 2,
   *   activeJobCount: 1,
   *   maxPool: 50,
   *   poolCount: 0,
   *   maxRunningTask: 10,
   *   maxRunningPool: 50,
   *   runningTaskCount: 1,
   *   runningPoolCount: 0,
   *   maxInstances: 64,
   *   maxCores: 512,
   *   maxFlexInstances: 64,
   *   maxFlexCores: 512,
   *   maxOnDemandInstances: 32,
   *   maxOnDemandCores: 256,
   *   runningInstanceCount: 1,
   *   runningCoreCount: 8,
   *   defaultScheduling: 'flex',
   *   quotaBytes: 0,
   *   quotaBytesBucket: 10737412742,
   *   usedQuotaBytesBucket: 12288,
   *   usedQuotaBytes: 0,
   *   computingQuotas: {
   *     user: { flex: {...}, onDemand: {...}, reserved: [...] },
   *     organization: { flex: {...}, onDemand: {...}, reserved: [...] }
   *   }
   * }
   * @returns {Promise<Object>}
   */
  get() {
    return this.httpClient.executeHttp('GET', `${this.baseURL}`, null);
  }

  /** Computing quotas of the current user, per scheduling type (flex, on demand, reserved)
   * @memberof user
   * @name getComputingQuotas
   * @function
   * @example <caption>Usage</caption>
   * const computingQuotas = await Qarnot.user.getComputingQuotas();
   * console.log(computingQuotas);
   * @example <caption>Output</caption>
   * {
   *   "flex": {
   *     "maxInstances": 64,
   *     "maxCores": 512,
   *     "runningInstancesCount": 1,
   *     "runningCoresCount": 8
   *   },
   *   "onDemand": {
   *     "maxInstances": 32,
   *     "maxCores": 256,
   *     "runningInstancesCount": 0,
   *     "runningCoresCount": 0
   *   },
   *   "reserved": [
   *     {
   *       "machineKey": "my-reserved-machine",
   *       "reservationName": "my-reservation",
   *       "maxInstances": 8,
   *       "maxCores": 64,
   *       "runningInstancesCount": 2,
   *       "runningCoresCount": 16
   *     }
   *   ]
   * }
   * @returns {Promise<Object>}
   */
  getComputingQuotas() {
    return this.httpClient.executeHttp('GET', '/quotas/computing-quotas/user', null);
  }
}

module.exports = User;
