import { applyDecorators } from '@nestjs/common';
import { IsISO8601, Matches } from 'class-validator';

/**
 * A real date with the format YYYY-MM-DD. IsISO8601 rejects dates that do not
 * exist, but it also accepts a time or only a month: Matches leaves one format.
 */
export function IsCalendarDate() {
  return applyDecorators(
    Matches(/^(19|20|21)\d{2}-\d{2}-\d{2}$/, {
      message: '$property must have the format YYYY-MM-DD',
    }),
    IsISO8601({ strict: true }, { message: '$property must be a valid date' }),
  );
}
