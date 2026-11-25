const Resource = require('./Resource');

/**
 * Computing information about the current user's organization.
 * The organization itself is managed by IAM: this resource only covers what the computing API exposes.
 * @namespace organization
 */
class Organization extends Resource {
  constructor(httpClient) {
    super(httpClient);
    this.baseURL = '/quotas/computing-quotas/organization';
    this.operations = []; // no generic operation (get, list...) is available on the organization
  }

  /** Computing quotas of the current user's organization, per scheduling type (flex, on demand, reserved)<br>
   * Each entry includes a per-user breakdown of the running counts (`runningCountsPerUser`) only when the
   * current user is allowed to read the organization quota details: it is `null` otherwise, while an empty
   * object means nothing is running.
   * @memberof organization
   * @name getComputingQuotas
   * @function
   * @example <caption>Usage</caption>
   * const computingQuotas = await Qarnot.organization.getComputingQuotas();
   * console.log(computingQuotas);
   * @example <caption>Output</caption>
   * {
   *   "flex": {
   *     "runningCountsPerUser": {
   *       "alice@example.com": {
   *         "runningInstancesCount": 1,
   *         "runningCoresCount": 8
   *       },
   *       "bob@example.com": {
   *         "runningInstancesCount": 2,
   *         "runningCoresCount": 16
   *       }
   *     },
   *     "maxInstances": 64,
   *     "maxCores": 512,
   *     "runningInstancesCount": 3,
   *     "runningCoresCount": 24
   *   },
   *   "onDemand": {
   *     "runningCountsPerUser": {},
   *     "maxInstances": 32,
   *     "maxCores": 256,
   *     "runningInstancesCount": 0,
   *     "runningCoresCount": 0
   *   },
   *   "reserved": [
   *     {
   *       "runningCountsPerUser": null,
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
    return this.httpClient.executeHttp('GET', this.baseURL, null);
  }
}

module.exports = Organization;
