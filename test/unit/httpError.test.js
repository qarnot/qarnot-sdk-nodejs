const HttpError = require('../../lib/httpError');

describe('HttpError - constructor()', () => {
  it('keeps the given fields', () => {
    expect.hasAssertions();

    const error = new HttpError({ message: 'Not found', status: 404, statusText: 'Not Found', data: { id: 1 } });

    expect(error).toBeInstanceOf(Error);
    expect(error.message).toBe('Not found');
    expect(error.status).toBe(404);
    expect(error.statusText).toBe('Not Found');
    expect(error.data).toStrictEqual({ id: 1 });
  });

  it('applies the defaults without argument', () => {
    expect.hasAssertions();

    const error = new HttpError();

    expect(error.message).toBe('unknown error');
    expect(error.status).toBeUndefined();
    expect(error.statusText).toBeUndefined();
    expect(error.data).toBeNull();
  });

  it('applies the defaults for the missing fields', () => {
    expect.hasAssertions();

    const error = new HttpError({ status: 500 });

    expect(error.message).toBe('unknown error');
    expect(error.status).toBe(500);
    expect(error.data).toBeNull();
  });
});
