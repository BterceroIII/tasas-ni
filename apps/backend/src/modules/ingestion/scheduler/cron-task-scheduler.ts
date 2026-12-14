import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { CronJob } from 'cron';
import { TaskScheduler } from './task-scheduler';

@Injectable()
export class CronTaskScheduler
  extends TaskScheduler
  implements OnModuleDestroy
{
  private readonly logger = new Logger(CronTaskScheduler.name);
  private readonly jobs: CronJob[] = [];

  schedule(
    name: string,
    cronExpression: string,
    task: () => Promise<void>,
  ): void {
    const job = CronJob.from({
      cronTime: cronExpression,
      timeZone: 'America/Managua',
      start: true,
      onTick: () => {
        // No HTTP filter catches an error here: without this it stops the app.
        task().catch((error: Error) =>
          this.logger.error(`Task ${name} failed: ${error.message}`),
        );
      },
    });
    this.jobs.push(job);
    this.logger.log(
      `Tarea programada name=${name} next=${job.nextDate().toISO()}`,
    );
  }

  async onModuleDestroy(): Promise<void> {
    for (const job of this.jobs) await job.stop();
  }
}
