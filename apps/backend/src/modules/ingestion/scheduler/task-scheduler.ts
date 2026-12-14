/** Runs a task on a schedule. The local version uses cron inside the app. */
export abstract class TaskScheduler {
  abstract schedule(
    name: string,
    cronExpression: string,
    task: () => Promise<void>,
  ): void;
}
