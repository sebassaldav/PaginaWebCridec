
import {
  describe,
  expect,
  it
} from 'vitest';

import {
  createSpanishPaginatorIntl
} from './paginator-intl';

describe('SpanishPaginatorIntl', () => {

  it('should create the paginator configuration', () => {

    expect(
      createSpanishPaginatorIntl()
    ).toBeTruthy();
  });

  it('should provide Spanish labels', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(paginator.itemsPerPageLabel)
      .toBe('Noticias por página:');

    expect(paginator.nextPageLabel)
      .toBe('Página siguiente');

    expect(paginator.previousPageLabel)
      .toBe('Página anterior');

    expect(paginator.firstPageLabel)
      .toBe('Primera página');

    expect(paginator.lastPageLabel)
      .toBe('Última página');
  });

  it('should format the first page range', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(0, 9, 25)
    ).toBe('1 – 9 de 25');
  });

  it('should format intermediate pages', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(1, 9, 25)
    ).toBe('10 – 18 de 25');
  });

  it('should format the last partial page', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(2, 9, 25)
    ).toBe('19 – 25 de 25');
  });

  it('should handle an empty collection', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(0, 9, 0)
    ).toBe('0 de 0');
  });

  it('should handle an invalid page size', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(0, 0, 25)
    ).toBe('0 de 25');
  });

  it('should handle a page outside the available range', () => {

    const paginator =
      createSpanishPaginatorIntl();

    expect(
      paginator.getRangeLabel(5, 9, 25)
    ).toBe('0 de 25');
  });
});
