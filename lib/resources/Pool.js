const Resource = require('./Resource');

/** @namespace pools */
class Pool extends Resource {
  constructor(httpClient) {
    super(httpClient);
    this.baseURL = '/pools';
    this.operations = ['list', 'get', 'create', 'delete', 'update', 'update_resources', 'clone'];
  }

  /** List pools<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools/get}
   * @function
   * @name list
   * @memberof pools
   * @example <caption>Usage</caption>
   * const pools = await Qarnot.pools.list();
   * console.log(pools);
   * @example <caption>Output</caption>
   * [
   *   {
   *      "name": "my-pool",
   *      "shortname": "62e80aae-d20a-4608-b873-ec8bff991733",
   *      "creationDate": "2017-11-24T08:52:58Z",
   *      "constants": [
   *        {
   *          "key": "BLEND_FILE",
   *          "value": "qarnot.blend"
   *        }
   *      ],
   *      "labels": {
   *        "label": "value"
   *      },
   *      "tags": [],
   *      "uuid": "62e80aae-d20a-4608-b873-ec8bff991733",
   *      "instanceCount": 2,
   *      "profile": "blender",
   *      "resourceBuckets": [],
   *      "status": {
   *      "downloadProgress": 100.0,
   *      "executionProgress": 0.0,
   *      "uploadProgress": 0.0,
   *      "instanceCount": 2,
   *      "downloadTime": "00:00:00",
   *      "downloadTimeSec": 0.0,
   *      "environmentTime": "00:00:00",
   *      "environmentTimeSec": 0.0,
   *      "executionTime": "00:37:20",
   *      "executionTimeSec": 2240.0,
   *      "uploadTime": "00:00:00",
   *      "uploadTimeSec": 0.0,
   *      "wallTime": "00:19:05",
   *      "wallTimeSec": 1145.0,
   *      "succeededRange": "",
   *      "executedRange": "",
   *      "failedRange": "",
   *      "startedOnceRange": "0-1",
   *      "runningInstancesInfo": {
   *          "perRunningInstanceInfo": [
   *             {
   *                "phase": "execution",
   *                "instanceId": 0,
   *                "maxFrequencyGHz": 4.0,
   *                "currentFrequencyGHz": 3900.0,
   *                "cpuUsage": 0.0,
   *                "maxMemoryMB": 16384,
   *                "currentMemoryMB": 0,
   *                "networkInKbps": 0.0,
   *                "networkOutKbps": 0.0,
   *                "progress": 0.0,
   *                "executionTimeSec": 1132.7,
   *                "executionTimeGHz": 4368.437,
   *                "cpuModel": "",
   *                "activeForwards": [],
   *                "memoryUsage": 0.0
   *             },
   *             {
   *                "phase": "execution",
   *                "instanceId": 1,
   *                "maxFrequencyGHz": 4.0,
   *                "currentFrequencyGHz": 3900.0,
   *                "cpuUsage": 0.0,
   *                "maxMemoryMB": 16384,
   *                "currentMemoryMB": 0,
   *                "networkInKbps": 0.0,
   *                "networkOutKbps": 0.0,
   *                "progress": 0.0,
   *                "executionTimeSec": 1132.7,
   *                "executionTimeGHz": 4368.439,
   *                "cpuModel": "",
   *                "activeForwards": [],
   *                "memoryUsage": 0.0
   *             }
   *          ],
   *          "timestamp": "0001-01-01T00:00:00",
   *          "averageFrequencyGHz": 3900.0,
   *          "maxFrequencyGHz": 3900.0,
   *          "minFrequencyGHz": 3900.0,
   *          "averageMaxFrequencyGHz": 4.0,
   *          "averageCpuUsage": 0.0,
   *          "clusterPowerIndicator": 975.0,
   *          "averageMemoryUsage": 0.0,
   *          "averageNetworkInKbps": 0.0,
   *          "averageNetworkOutKbps": 0.0,
   *          "totalNetworkInKbps": 0.0,
   *          "totalNetworkOutKbps": 0.0,
   *       }
   *     },
   *     "state": "FullyExecuting"
   *   }
   * ]
   * @returns {Promise<Object[]>}
   */

  /** Get information of the specified pool<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D/get}
   * @function
   * @name get
   * @memberof pools
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * const pool = await Qarnot.pools.get('62e80aae-d20a-4608-b873-ec8bff991733');
   * console.log(pool);
   * @example <caption>Output</caption>
   * {
   *    "name": "my-pool",
   *    "shortname": "62e80aae-d20a-4608-b873-ec8bff991733",
   *    "creationDate": "2017-11-24T08:52:58Z",
   *    "constants": [
   *      {
   *        "key": "BLEND_FILE",
   *        "value": "qarnot.blend"
   *      }
   *    ],
   *    "labels": {
   *      "label1": "value"
   *     },
   *    "tags": [],
   *    "uuid": "62e80aae-d20a-4608-b873-ec8bff991733",
   *    "instanceCount": 2,
   *    "profile": "blender",
   *    "resourceBuckets": [],
   *    "status": {
   *    "downloadProgress": 100.0,
   *    "executionProgress": 0.0,
   *    "uploadProgress": 0.0,
   *    "instanceCount": 2,
   *    "downloadTime": "00:00:00",
   *    "downloadTimeSec": 0.0,
   *    "environmentTime": "00:00:00",
   *    "environmentTimeSec": 0.0,
   *    "executionTime": "00:37:20",
   *    "executionTimeSec": 2240.0,
   *    "uploadTime": "00:00:00",
   *    "uploadTimeSec": 0.0,
   *    "wallTime": "00:19:05",
   *    "wallTimeSec": 1145.0,
   *    "succeededRange": "",
   *    "executedRange": "",
   *    "failedRange": "",
   *    "startedOnceRange": "0-1",
   *    "runningInstancesInfo": {
   *        "perRunningInstanceInfo": [
   *           {
   *              "phase": "execution",
   *              "instanceId": 0,
   *              "maxFrequencyGHz": 4.0,
   *              "currentFrequencyGHz": 3900.0,
   *              "cpuUsage": 0.0,
   *              "maxMemoryMB": 16384,
   *              "currentMemoryMB": 0,
   *              "networkInKbps": 0.0,
   *              "networkOutKbps": 0.0,
   *              "progress": 0.0,
   *              "executionTimeSec": 1132.7,
   *              "executionTimeGHz": 4368.437,
   *              "cpuModel": "",
   *              "activeForwards": [],
   *              "memoryUsage": 0.0
   *           },
   *           {
   *              "phase": "execution",
   *              "instanceId": 1,
   *              "maxFrequencyGHz": 4.0,
   *              "currentFrequencyGHz": 3900.0,
   *              "cpuUsage": 0.0,
   *              "maxMemoryMB": 16384,
   *              "currentMemoryMB": 0,
   *              "networkInKbps": 0.0,
   *              "networkOutKbps": 0.0,
   *              "progress": 0.0,
   *              "executionTimeSec": 1132.7,
   *              "executionTimeGHz": 4368.439,
   *              "cpuModel": "",
   *              "activeForwards": [],
   *              "memoryUsage": 0.0
   *           }
   *        ],
   *        "timestamp": "0001-01-01T00:00:00",
   *        "averageFrequencyGHz": 3900.0,
   *        "maxFrequencyGHz": 3900.0,
   *        "minFrequencyGHz": 3900.0,
   *        "averageMaxFrequencyGHz": 4.0,
   *        "averageCpuUsage": 0.0,
   *        "clusterPowerIndicator": 975.0,
   *        "averageMemoryUsage": 0.0,
   *        "averageNetworkInKbps": 0.0,
   *        "averageNetworkOutKbps": 0.0,
   *        "totalNetworkInKbps": 0.0,
   *        "totalNetworkOutKbps": 0.0,
   *     }
   *   },
   *   "state": "FullyExecuting"
   * }
   * @returns {Promise<Object>}
   */

  /** Create a new pool<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools/post}
   * @function
   * @name create
   * @memberof pools
   * @example <caption>Usage</caption>
   * const pool = await Qarnot.pools.create({
   *   name: 'my blend',
   *   profile: 'blender',
   *   instanceCount: 4,
   *   constants : [
   *     {
   *       key : 'BLEND_FILE',
   *       value :  'final.blend'
   *     }
   *   ],
   *   labels: {
   *     label1: "value"
   *   },
   *   elasticProperty: {
   *     isElastic: false,
   *     minTotalSlots: 0,
   *     maxTotalSlots: 0,
   *     minIdleSlots: 0,
   *     resizePeriod: 90,
   *     rampResizeFactor: 0.2,
   *     minIdleTimeSeconds: 100
   *   },
   * });
   * console.log(pool)
   * @example <caption>Output</caption>
   * { uuid: 'f7cc95a3-7161-485d-ab2b-b13da6c9c0ea' }
   * @returns {Promise<Object>}
   */

  /** Update a pool<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D/put}
   * @function
   * @name update
   * @memberof pools
   * @example <caption>Usage</caption>
   * const pool = await Qarnot.pools.get('f7cc95a3-7161-485d-ab2b-b13da6c9c0ea')
   * pool.elasticProperty.maxTotalSlots = 100;
   * await Qarnot.pools.update('f7cc95a3-7161-485d-ab2b-b13da6c9c0ea', pool);
   * @returns {Promise}
   */

  /** Delete a pool<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D/delete}
   * @function
   * @name delete
   * @memberof pools
   * @example <caption>Usage</caption>
   * await Qarnot.pools.delete('25b48b2e-b43b-4963-bec3-d7d112e58c81');
   * @returns {Promise}
   */

  /** Trigger pool's resources update on compute nodes: add new files, update existing files. <br />
   * NOTE: does NOT delete any files from the compute nodes, even if they were removed from resource buckets. <br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D/patch}
   * @memberof pools
   * @function
   * @name update_resources
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * await Qarnot.pools.update_resources('00181edb-f156-4a06-a5af-54d503b5a7a0')
   * @returns {undefined}
   */

  /** Close a pool<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D~1close/post}
   * @function
   * @name close
   * @memberof pools
   * @example <caption>Usage</caption>
   * await Qarnot.pools.close('25b48b2e-b43b-4963-bec3-d7d112e58c81');
   * @returns {Promise}
   */
  close(uuid) {
    return this.httpClient.executeHttp('POST', `${this.baseURL}/${uuid}/close`, null);
  }
  /** Update pool's scaling policies<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7BpoolUuid%7D~1scaling/put}
   * @function
   * @name update_scaling_policies
   * @memberof pools
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * const pool = await Qarnot.pools.get('f7cc95a3-7161-485d-ab2b-b13da6c9c0ea')
   * const policies = {
   *   "policies": [
   *     {
   *       "type": "ManagedTasksQueue",
   *       "minTotalSlots": 0,
   *       "maxTotalSlots": 10,
   *       "minIdleSlots": 1,
   *       "minIdleTimeSeconds": 90,
   *       "scalingFactor": 0.5,
   *       "name": "the-active-policy",
   *       "enabledPeriods": [
   *         {
   *           "type": "Weekly",
   *           "days": [
   *             "thursday"
   *           ],
   *           "startTimeUtc": "19:30:00",
   *           "endTimeUtc": "23:59:59",
   *           "name": "thursday-evening"
   *         },
   *         {
   *           "type": "Weekly",
   *           "days": [
   *             "friday"
   *           ],
   *           "startTimeUtc": "00:00:00",
   *           "endTimeUtc": "10:00:00",
   *           "name": "friday-morning"
   *         }
   *       ]
   *     },
   *     {
   *       "type": "Fixed",
   *       "slotsCount": 19,
   *       "name": "default-policy",
   *       "enabledPeriods": [
   *         {
   *           "type": "Always",
   *           "name": "always"
   *         }
   *       ]
   *     }
   *   ]
   * }
   * await Qarnot.pools.update_scaling_policies('f7cc95a3-7161-485d-ab2b-b13da6c9c0ea', policies);
   * @returns {Promise}
   */
  update_scaling_policies(uuid, policies) {
    return this.httpClient.executeHttp('PUT', `${this.baseURL}/${uuid}/scaling`, policies);
  }

  /** Check pool's scaling policies sanity<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/PoolScalingSanityChecks/paths/~1v%7Bversion%7D~1sanity-checks~1pools~1scaling/post}
   * @function
   * @name check_scaling_policies_sanity
   * @memberof pools
   * @example <caption>Usage</caption>
   * const pool = await Qarnot.pools.get('f7cc95a3-7161-485d-ab2b-b13da6c9c0ea')
   * const policies = {
   *   "policies": [
   *     {
   *       "type": "ManagedTasksQueue",
   *       "minTotalSlots": 0,
   *       "maxTotalSlots": 10,
   *       "minIdleSlots": 1,
   *       "minIdleTimeSeconds": 90,
   *       "scalingFactor": 0.5,
   *       "name": "the-active-policy",
   *       "enabledPeriods": [
   *         {
   *           "type": "Weekly",
   *           "days": [
   *             "thursday"
   *           ],
   *           "startTimeUtc": "19:30:00",
   *           "endTimeUtc": "23:59:59",
   *           "name": "thursday-evening"
   *         },
   *         {
   *           "type": "Weekly",
   *           "days": [
   *             "friday"
   *           ],
   *           "startTimeUtc": "00:00:00",
   *           "endTimeUtc": "10:00:00",
   *           "name": "friday-morning"
   *         }
   *       ]
   *     },
   *     {
   *       "type": "Fixed",
   *       "slotsCount": 19,
   *       "name": "default-policy",
   *       "enabledPeriods": [
   *         {
   *           "type": "Always",
   *           "name": "always"
   *         }
   *       ]
   *     }
   *   ]
   * }
   * await Qarnot.pools.check_scaling_policies_sanity(policies);
   * @returns {Promise}
   */
  check_scaling_policies_sanity(policies) {
    return this.httpClient.executeHttp('POST', `/sanity-checks/pools/scaling`, policies);
  }

  /** List user's pool summaries<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1summaries/get}
   * @function
   * @name summaries
   * @memberof pools
   * @example <caption>Usage</caption>
   * const summaries = await Qarnot.pools.summaries();
   * console.log(summaries);
   * @example <caption>Output</caption>
   * [
   *    {
   *       "name": "my-pool",
   *       "shortname": "62e80aae-d20a-4608-b873-ec8bff991733",
   *       "creationDate": "2017-11-24T08:52:58Z",
   *       "uuid": "62e80aae-d20a-4608-b873-ec8bff991733",
   *       "instanceCount": 2,
   *       "profile": "blender",
   *       "state": "FullyExecuting"
   *   }
   * ]
   * @returns {Promise<Object[]>}
   */
  summaries() {
    return this.httpClient.executeHttp('GET', `${this.baseURL}/summaries`, null);
  }

  /** Get a paginate number of user's pool list<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1paginate/post}
   * @function
   * @name paginate
   * @memberof pools
   * @param [maximumResults=20] {Number} maximum number of pools per page
   * @param [nextToken=null] {String} token of the page to fetch (nextToken of the previous response)
   * @param [filter=null] {Object} filter tree: a leaf { operator, field, value } (operators: Equal, NotEqual,
   * LessThanOrEqual, LessThan, GreaterThanOrEqual, GreaterThan, Like), a leaf { operator, field, values }
   * (operators: In, NotIn) or a node { operator, filters } (operators: And, Or)
   * @param [orderBy=null] {String} field to sort on
   * @param [orderType=null] {String} 'ASC' or 'DESC'
   * @example <caption>Usage</caption>
   * const paginate = await Qarnot.pools.paginate();
   * console.log(paginate);
   * @example <caption>Usage with filter</caption>
   * const nextPage = await Qarnot.pools.paginate(
   *   50,
   *   paginate.nextToken,
   *   { operator: 'In', field: 'State', values: ['FullyExecuting', 'PartiallyExecuting'] },
   *   'CreationDate',
   *   'DESC'
   * );
   * @example <caption>Output</caption>
   * {
   *   data: [
   *     {
   *       previousState: 'Submitted',
   *       stateTransitionTime: '2020-06-02T16:18:08Z',
   *       previousStateTransitionTime: '2020-06-02T16:17:42Z',
   *       lastModified: '2020-06-02T17:39:06Z',
   *       elasticProperty: [Object],
   *       preparationTask: null,
   *       constants: [],
   *       labels: {},
   *       tags: [],
   *       errors: [],
   *       resourceBuckets: [],
   *       status: null,
   *       uuid: 'c6f24494-6068-460d-bb3c-c75b08f94e4e',
   *       name: 'sample17-pool-docker-init-command',
   *       shortname: 'c6f24494-6068-460d-bb3c-c75b08f94e4e',
   *       profile: 'docker-batch',
   *       state: 'PendingDelete',
   *       instanceCount: 1,
   *       creationDate: '2020-06-02T16:17:41Z',
   *       endDate: '0001-01-01T00:00:00Z',
   *       runningInstanceCount: null,
   *       runningCoreCount: null,
   *       executionTime: null,
   *       wallTime: null
   *     }
   *   ],
   *   count: 1,
   *   total: 12,
   *   isTruncated: true,
   *   nextToken: '5ed67ba6d1f1b90d3aff497b'
   * }
   * @returns {Promise<Object>}
   */
  paginate(maximumResults = 20, nextToken = null, filter = null, orderBy = null, orderType = null) {
    const pageBody = {
      Token: nextToken,
      Filter: filter,
      MaximumResults: maximumResults,
      OrderBy: orderBy,
      OrderType: orderType,
    };
    return this.httpClient.executeHttp('POST', `${this.baseURL}/paginate`, pageBody);
  }

  /** Get a paginate number of user's pool summaries list<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1summaries~1paginate/post}
   * @function
   * @name summaries_paginate
   * @memberof pools
   * @param [maximumResults=20] {Number} maximum number of pool summaries per page
   * @param [nextToken=null] {String} token of the page to fetch (nextToken of the previous response)
   * @param [filter=null] {Object} filter tree: a leaf { operator, field, value } (operators: Equal, NotEqual,
   * LessThanOrEqual, LessThan, GreaterThanOrEqual, GreaterThan, Like), a leaf { operator, field, values }
   * (operators: In, NotIn) or a node { operator, filters } (operators: And, Or)
   * @param [orderBy=null] {String} field to sort on
   * @param [orderType=null] {String} 'ASC' or 'DESC'
   * @example <caption>Usage</caption>
   * const summaries_paginate = await Qarnot.pools.summaries_paginate();
   * console.log(summaries_paginate);
   * @example <caption>Usage with filter</caption>
   * const nextPage = await Qarnot.pools.summaries_paginate(
   *   50,
   *   summaries_paginate.nextToken,
   *   { operator: 'Like', field: 'Name', value: 'blender' },
   *   'Name',
   *   'ASC'
   * );
   * @example <caption>Output</caption>
   * {
   *   data: [
   *     {
   *       previousState: 'Submitted',
   *       stateTransitionTime: '2020-06-02T16:18:08Z',
   *       previousStateTransitionTime: '2020-06-02T16:17:42Z',
   *       lastModified: '2020-06-02T17:39:06Z',
   *       elasticProperty: [Object],
   *       preparationTask: null,
   *       constants: [],
   *       tags: [],
   *       errors: [],
   *       resourceBuckets: [],
   *       status: null,
   *       uuid: 'c6f24494-6068-460d-bb3c-c75b08f94e4e',
   *       name: 'sample17-pool-docker-init-command',
   *       shortname: 'c6f24494-6068-460d-bb3c-c75b08f94e4e',
   *       profile: 'docker-batch',
   *       state: 'PendingDelete',
   *       instanceCount: 1,
   *       creationDate: '2020-06-02T16:17:41Z',
   *       endDate: '0001-01-01T00:00:00Z',
   *       runningInstanceCount: null,
   *       runningCoreCount: null,
   *       executionTime: null,
   *       wallTime: null
   *     }
   *   ],
   *   count: 1,
   *   total: 12,
   *   isTruncated: true,
   *   nextToken: '5ed67ba6d1f1b90d3aff497b'
   * }
   * @returns {Promise<Object>}
   */
  summaries_paginate(maximumResults = 20, nextToken = null, filter = null, orderBy = null, orderType = null) {
    const pageBody = {
      Token: nextToken,
      Filter: filter,
      MaximumResults: maximumResults,
      OrderBy: orderBy,
      OrderType: orderType,
    };
    return this.httpClient.executeHttp('POST', `${this.baseURL}/summaries/paginate`, pageBody);
  }

  /** Error output of the pool (can be rotated) since last access<br><br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7BpoolUuid%7D~1stderr/post}
   * @memberof pools
   * @function
   * @name lastStderr
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * let stderr = await Qarnot.pools.lastStderr('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stderr);
   * console.log('===')
   * //sleep 30
   * stderr = await Qarnot.pools.lastStderr('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stderr);
   * @example <caption>Output</caption>
   * 3> stderr from node 3!
   * ===
   * 2> stderr from node 2!
   * 1> stderr from node 1!
   * 0> stderr from node 0!
   * @returns {Promise<String>}
   */
  lastStderr(uuid) {
    return this.httpClient.executeHttp('POST', `${this.baseURL}/${uuid}/stderr`, null);
  }

  /** Standard output of the pool (can be rotated) since last access.<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7BpoolUuid%7D~1stdout/post}
   * @memberof pools
   * @function
   * @name lastStdout
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * let stdout = await Qarnot.pools.lastStdout('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stdout);
   * console.log('===')
   * //sleep 30
   * stdout = await Qarnot.pools.lastStdout('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stdout);
   * @example <caption>Output</caption>
   * 3> hello world from node 3!
   * ===
   * 2> hello world from node 2!
   * 1> hello world from node 1!
   * 0> hello world from node 0!
   * @returns {Promise<String>}
   */
  lastStdout(uuid) {
    return this.httpClient.executeHttp('POST', `${this.baseURL}/${uuid}/stdout`, null);
  }

  /** Error output of the pool (can be rotated).<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7BpoolUuid%7D~1stderr/get}
   * @memberof pools
   * @function
   * @name stderr
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * const stderr = await Qarnot.pools.stderr('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stderr);
   * @example <caption>Output</caption>
   * 3> stderr from node 3!
   * 2> stderr from node 2!
   * 1> stderr from node 1!
   * 0> stderr from node 0!
   * @returns {Promise<String>}
   */
  stderr(uuid) {
    return this.httpClient.executeHttp('GET', `${this.baseURL}/${uuid}/stderr`);
  }

  /** Standard output of the pool (can be rotated).<br>
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7BpoolUuid%7D~1stdout/get}
   * @memberof pools
   * @function
   * @name stdout
   * @param uuid {String} uuid of the pool
   * @example <caption>Usage</caption>
   * const stdout = await Qarnot.pools.stdout('00181edb-f156-4a06-a5af-54d503b5a7a0');
   * console.log(stdout);
   * @example <caption>Output</caption>
   * 3> hello world from node 3!
   * 2> hello world from node 2!
   * 1> hello world from node 1!
   * 0> hello world from node 0!
   * @returns {Promise<String>}
   */
  stdout(uuid) {
    return this.httpClient.executeHttp('GET', `${this.baseURL}/${uuid}/stdout`);
  }

  /**
   * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1carbon~1v1~1Pools~1%7BpoolId%7D~1carbon-facts/get}
   * @name getCarbonFacts
   * @function
   * @memberof pools
   * @example <caption>Usage</caption>
   * const carbonFacts = await Qarnot.pools.getCarbonFacts(
   *   '00181edb-f156-4a06-a5af-54d503b5a7a0',
   *   { comparisonDatacenter: 'european_dc' },
   * );
   * console.log(carbonFacts);
   * @example <caption>Output</caption>
   * {
   *   "equivalent_datacenter_name": "Common European Datacenter",
   *   "equivalent_DC_carbon_footprint": 84.5,
   *   "saved_carbon_footprint_compute": 66.8,
   *   "saved_carbon_footprint_heat": 17.1,
   *   "saved_carbon_footprint_compute_heat": 83.8,
   *   "saved_carbon_footprint_percent": 17.7,
   *   "total_consumed_energy_Wh": 306.043,
   *   "total_energy_it_Wh": 300.064,
   *   "total_reused_energy_Wh": 294.041,
   *   "qarnot_carbon_footprint": 17.7,
   *   "PUE": 1.001,
   *   "ERE": 0.036,
   *   "ERF": 0.964,
   *   "WUE": 0
   * }
   * @returns {Promise<Object>}
   */
  getCarbonFacts(uuid, params) {
    const queryParams = new URLSearchParams(params);
    const url = `/carbon/v1${this.baseURL}/${uuid}/carbon-facts?${queryParams.toString()}`;
    return this.httpClient.executeHttp('GET', url);
  }
}

/** Clones a pool with the possibility to change the value of some fields
 * see: {@link https://doc.tasq.qarnot.com/documentation/api/#tag/Pools/paths/~1v%7Bversion%7D~1pools~1%7Bpooluuid%7D~1clone/post}
 * @name clone
 * @function
 * @memberof pools
 * @example <caption>Usage</caption>
 * const pool = await Qarnot.pools.clone('3ed6fb06-354c-492f-9897-4d1020316530',
 *   {
 *     "name": "clonedPool"
 *     "tags": [
 *       "t1",
 *       "t2"
 *     ],
 *     "constants" : [
 *       {
 *       "key" : "MY_CONSTANT",
 *       "value" : "my value"
 *       }
 *     ]
 *   }
 * });
 * console.log(pool);
 * @example <caption>Output</caption>
 * {
 *   "uuid": "cddbc5ab-c44d-4c49-9421-0ab795613da7"
 * }
 * @returns {Promise<Object>}
 */

module.exports = Pool;
