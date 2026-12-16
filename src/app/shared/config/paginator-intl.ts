
import { MatPaginatorIntl } from '@angular/material/paginator';

export function createSpanishPaginatorIntl(): MatPaginatorIntl {

  const paginator = new MatPaginatorIntl();

  paginator.itemsPerPageLabel = 'Noticias por página:';

  paginator.nextPageLabel = 'Página siguiente';

  paginator.previousPageLabel = 'Página anterior';

  paginator.firstPageLabel = 'Primera página';

  paginator.lastPageLabel = 'Última página';

  paginator.getRangeLabel = (
    page: number,
    pageSize: number,
    length: number
  ): string => {

    if (length === 0 || pageSize === 0) {
      return `0 de ${length}`;
    }

    const startIndex = page * pageSize;

    if (startIndex >= length) {
      return `0 de ${length}`;
    }

    const endIndex = Math.min(
      startIndex + pageSize,
      length
    );

    return `${startIndex + 1} – ${endIndex} de ${length}`;
  };

  return paginator;
}
