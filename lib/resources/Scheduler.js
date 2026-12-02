const Resource = require('./Resource');

/**
 * Scheduling information: the queues the current user is allowed to see and what competes in them.<br>
 * A queue is identified by the pair (scope, id), ids being unique within a scope only:
 * - the scope is `user` or `organization`;
 * - Flex and OnDemand queues have the ids `flex-default` and `ondemand-default`;
 * - a reservation queue has the id `reserved-` followed by its reservation name (case-sensitive: two reservations
 * differing only by case are distinct queues).
 * @namespace scheduler
 */
class Scheduler extends Resource {
  constructor(httpClient) {
    super(httpClient);
    this.queuesURL = '/queues';
    this.operations = []; // no generic operation (get, list...) is available on the scheduler
  }

  /** Queues visible to the current user<br>
   * Each scope contains one Flex queue, one OnDemand queue and one queue per reservation.
   * The `user` scope is always returned, the `organization` scope only when the user is allowed to see the queues
   * of their organization. The whole list is always returned in a single page.
   * @memberof scheduler
   * @name listQueues
   * @function
   * @example <caption>Usage</caption>
   * const queues = await Qarnot.scheduler.listQueues();
   * console.log(queues);
   * @example <caption>Output</caption>
   * {
   *   "data": [
   *     {
   *       "scope": "user",
   *       "id": "flex-default",
   *       "schedulingClass": "flex",
   *       "reservationName": null
   *     },
   *     {
   *       "scope": "user",
   *       "id": "ondemand-default",
   *       "schedulingClass": "onDemand",
   *       "reservationName": null
   *     },
   *     {
   *       "scope": "organization",
   *       "id": "flex-default",
   *       "schedulingClass": "flex",
   *       "reservationName": null
   *     },
   *     {
   *       "scope": "organization",
   *       "id": "ondemand-default",
   *       "schedulingClass": "onDemand",
   *       "reservationName": null
   *     },
   *     {
   *       "scope": "organization",
   *       "id": "reserved-My-Xeons",
   *       "schedulingClass": "reserved",
   *       "reservationName": "My-Xeons"
   *     }
   *   ],
   *   "count": 5,
   *   "total": 5,
   *   "isTruncated": false,
   *   "nextToken": null
   * }
   * @returns {Promise<Object>}
   */
  listQueues() {
    return this.httpClient.executeHttp('GET', this.queuesURL, null);
  }

  /** Metadata of a single queue<br>
   * An invalid scope fails with 400, an organization queue the user is not allowed to see with 403 and an unknown id
   * with 404.
   * @memberof scheduler
   * @name getQueue
   * @function
   * @param scope {String} queue scope: 'user' or 'organization'
   * @param id {String} queue identifier within its scope (e.g. 'flex-default', 'reserved-My-Xeons')
   * @example <caption>Usage</caption>
   * const queue = await Qarnot.scheduler.getQueue('organization', 'reserved-My-Xeons');
   * console.log(queue);
   * @example <caption>Output</caption>
   * {
   *   "scope": "organization",
   *   "id": "reserved-My-Xeons",
   *   "schedulingClass": "reserved",
   *   "reservationName": "My-Xeons"
   * }
   * @returns {Promise<Object>}
   */
  getQueue(scope, id) {
    return this.httpClient.executeHttp('GET', this.queuePath(scope, id), null);
  }

  /** One page of the tasks and pools competing for the capacity of a queue<br>
   * A task belonging to a pool is not listed on its own: its pool already stands for it.
   * The order is indicative and is not the order things will run in: entries are sorted by how far along they are,
   * most advanced first, then oldest first.<br>
   * A page is a reading of a live queue, not a snapshot: an entry whose state changes while walking the pages may be
   * listed twice or not at all, and `total` moves with the queue.<br>
   * `status` is the state of the entry as tasks or pools return it, depending on `type`.
   * `hardwareConstraints` is shown for information and never used to filter.
   * A reserved queue lists the entries that target its reservation name with the exact same case.<br>
   * The `organization` scope needs two permissions on the organization: one to see its queues and one to read the
   * tasks and pools in them. Either one missing fails with 403. An invalid scope or token fails with 400, an unknown
   * id with 404.
   * @memberof scheduler
   * @name getQueueContent
   * @function
   * @param scope {String} queue scope: 'user' or 'organization'
   * @param id {String} queue identifier within its scope (e.g. 'flex-default', 'reserved-My-Xeons')
   * @param [options] {Object}
   * @param [options.token] {String} token of the page to fetch (nextToken of the previous page), first page if omitted
   * @param [options.limit] {Number} maximum number of entries in the page, server default page size if omitted
   * @example <caption>Usage</caption>
   * const page = await Qarnot.scheduler.getQueueContent('organization', 'flex-default', { limit: 50 });
   * console.log(page);
   * @example <caption>Next page</caption>
   * const nextPage = await Qarnot.scheduler.getQueueContent('organization', 'flex-default', {
   *   token: page.nextToken,
   *   limit: 50,
   * });
   * @example <caption>Output</caption>
   * {
   *   "data": [
   *     {
   *       "owner": "jean.usesalot@bigcorp.com",
   *       "type": "pool",
   *       "uuid": "e4b1a8f0-0d3c-4f9e-9a2b-6f7c8d9e0a1b",
   *       "profile": "docker-batch",
   *       "name": "simulation-cluster",
   *       "status": "FullyExecuting",
   *       "instanceCount": 64,
   *       "quotaUsage": {
   *         "compute": {
   *           "runningInstancesCount": 64,
   *           "runningCoresCount": 1024
   *         }
   *       },
   *       "hardwareConstraints": [
   *         {
   *           "discriminator": "MinimumCoreHardwareConstraint",
   *           "coreCount": 16
   *         }
   *       ],
   *       "targetedReservationName": "all-my-xeons",
   *       "creationDate": "2026-08-04T08:30:00Z"
   *     },
   *     {
   *       "owner": "marie.waits@bigcorp.com",
   *       "type": "task",
   *       "uuid": "7c9e1f2a-3b4c-5d6e-7f80-91a2b3c4d5e6",
   *       "profile": "docker-batch",
   *       "name": "render-frames-1200-1400",
   *       "status": "Submitted",
   *       "instanceCount": 200,
   *       "quotaUsage": {
   *         "compute": {
   *           "runningInstancesCount": 0,
   *           "runningCoresCount": 0
   *         }
   *       },
   *       "hardwareConstraints": [],
   *       "targetedReservationName": "all-my-xeons",
   *       "creationDate": "2026-08-04T09:12:33Z"
   *     }
   *   ],
   *   "count": 2,
   *   "total": 431,
   *   "isTruncated": true,
   *   "nextToken": "eyJSYW5rIjoxLCJDcmVhdGlvbkRhdGVUaWNrcyI6NjM5MjE0MzE1NTMwMDAwMDAwLCJJZCI6IjY4OTAwZjBhMWIyYzNkNGU1ZjYwNzE4MiJ9"
   * }
   * @returns {Promise<Object>}
   */
  getQueueContent(scope, id, { token, limit } = {}) {
    const params = new URLSearchParams();
    if (token !== undefined && token !== null) params.set('token', token);
    if (limit !== undefined && limit !== null) params.set('limit', limit);
    const query = params.toString();

    const path = `${this.queuePath(scope, id)}/content`;
    return this.httpClient.executeHttp('GET', query ? `${path}?${query}` : path, null);
  }

  /** Path of a queue, with the scope and id encoded since a reservation name may contain any character
   * @private
   */
  queuePath(scope, id) {
    return `${this.queuesURL}/${encodeURIComponent(scope)}/${encodeURIComponent(id)}`;
  }
}

module.exports = Scheduler;
