import {
  catchError,
  map,
  of,
  OperatorFunction,
  startWith
} from 'rxjs';

import { RequestState } from '../models/request-state.model';

export interface RequestStateOptions<T> {
  readonly isEmpty?: (data: T) => boolean;
  readonly errorMessage?: (error: unknown) => string;
}

export function toRequestState<T>(
  options: RequestStateOptions<T> = {}
): OperatorFunction<T, RequestState<T>> {

  const loadingState: RequestState<T> = {
    status: 'loading'
  };

  return source$ =>
    source$.pipe(

      map((data): RequestState<T> => {

        if (options.isEmpty?.(data)) {
          return {
            status: 'empty'
          };
        }

        return {
          status: 'success',
          data
        };
      }),

      catchError((error: unknown) =>
        of<RequestState<T>>({
          status: 'error',
          message: options.errorMessage?.(error)
            ?? 'No fue posible cargar la información.'
        })
      ),

      startWith(loadingState)
    );
}
