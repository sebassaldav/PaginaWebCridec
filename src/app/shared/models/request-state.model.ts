export type RequestState<T> =
  | {
      readonly status: 'loading';
    }
  | {
      readonly status: 'success';
      readonly data: T;
    }
  | {
      readonly status: 'empty';
    }
  | {
      readonly status: 'error';
      readonly message: string;
    };
