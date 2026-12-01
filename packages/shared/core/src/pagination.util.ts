import { PaginationMeta } from './pagination-meta.interface';
import { PaginationParams } from './pagination-params.interface';
import { PaginatedResult } from './pagination-result.interface';

export class PaginationUtil {
  public static skip({ page, limit }: PaginationParams): number {
    return (page - 1) * limit;
  }

  public static meta(total: number, { page, limit }: PaginationParams): PaginationMeta {
    const totalPages: number = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  public static paginate<T>(
    data: T[],
    total: number,
    params: PaginationParams,
  ): PaginatedResult<T> {
    return { data, meta: PaginationUtil.meta(total, params) };
  }

  public static visiblePages({ page, totalPages }: PaginationMeta, delta: number): number[] {
    let start: number = Math.max(1, page - delta);
    let end: number = Math.min(totalPages, page + delta);

    if (end - start < 2 * delta) {
      if (start === 1) {
        end = Math.min(totalPages, start + 2 * delta);
      } else if (end === totalPages) {
        start = Math.max(1, end - 2 * delta);
      }
    }

    return Array.from(
      { length: Math.max(0, end - start + 1) },
      (_: unknown, index: number): number => start + index,
    );
  }
}
