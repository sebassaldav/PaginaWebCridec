import {
  firstValueFrom,
  lastValueFrom,
  of,
  throwError,
  toArray
} from 'rxjs';

import { toRequestState } from './request-state.operator';

describe('toRequestState', () => {

  it('should emit loading as the first state', async () => {

    const state = await firstValueFrom(
      of(['Misión']).pipe(
        toRequestState()
      )
    );

    expect(state).toEqual({
      status: 'loading'
    });
  });

  it('should emit loading followed by success', async () => {

    const data = ['Misión', 'Visión'];

    const states = await lastValueFrom(
      of(data).pipe(
        toRequestState(),
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'success',
        data
      }
    ]);
  });

  it('should emit empty when the configured condition is met', async () => {

    const states = await lastValueFrom(
      of<string[]>([]).pipe(
        toRequestState({
          isEmpty: data => data.length === 0
        }),
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'empty'
      }
    ]);
  });

  it('should emit success for an empty array without an empty condition', async () => {

    const state = await lastValueFrom(
      of<string[]>([]).pipe(
        toRequestState()
      )
    );

    expect(state).toEqual({
      status: 'success',
      data: []
    });
  });

  it('should emit a default error state', async () => {

    const states = await lastValueFrom(
      throwError(() => new Error('API failure')).pipe(
        toRequestState(),
        toArray()
      )
    );

    expect(states).toEqual([
      {
        status: 'loading'
      },
      {
        status: 'error',
        message: 'No fue posible cargar la información.'
      }
    ]);
  });

  it('should support a custom error message', async () => {

    const state = await lastValueFrom(
      throwError(() => new Error('API failure')).pipe(
        toRequestState({
          errorMessage: () => 'Error personalizado'
        })
      )
    );

    expect(state).toEqual({
      status: 'error',
      message: 'Error personalizado'
    });
  });

  it('should support paginated responses', async () => {

    const response = {
      items: [],
      total: 0,
      skip: 0,
      limit: 10
    };

    const state = await lastValueFrom(
      of(response).pipe(
        toRequestState({
          isEmpty: data => data.items.length === 0
        })
      )
    );

    expect(state).toEqual({
      status: 'empty'
    });
  });
});
