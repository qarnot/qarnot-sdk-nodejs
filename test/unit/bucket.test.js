// NOTE: mocks MUST be defined before any local import.
const mockSend = jest.fn();
const mockDone = jest.fn();

jest.mock('@aws-sdk/client-s3', () => {
  const command = () => jest.fn().mockImplementation((input) => ({ input }));
  return {
    S3Client: jest.fn().mockImplementation(() => ({ send: mockSend })),
    ListBucketsCommand: command(),
    CreateBucketCommand: command(),
    DeleteBucketCommand: command(),
    ListObjectsV2Command: command(),
    DeleteObjectCommand: command(),
    GetObjectCommand: command(),
  };
});
jest.mock('@aws-sdk/lib-storage', () => ({
  Upload: jest.fn().mockImplementation(() => ({ done: mockDone })),
}));

const {
  S3Client,
  ListBucketsCommand,
  CreateBucketCommand,
  DeleteBucketCommand,
  ListObjectsV2Command,
  DeleteObjectCommand,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');
const Bucket = require('../../lib/resources/Bucket');
const User = require('../../lib/resources/User');
const { createHttpClient } = require('./helpers');

const config = { auth: 'my-token', storageUrl: 'https://storage.test/', s3ForcePathStyle: true };
const s3ClientParams = (credentials) => ({
  region: 'default',
  endpoint: 'https://storage.test/',
  credentials,
  s3ForcePathStyle: true,
});

let user;

beforeEach(() => {
  user = new User(createHttpClient());
  jest.spyOn(user, 'get').mockResolvedValue({ email: 'user@example.com' });
  mockSend.mockResolvedValue({ $metadata: { httpStatusCode: 200 } });
  mockDone.mockResolvedValue({ Key: 'file.txt' });
});

afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe('Bucket - getS3Client()', () => {
  it('authenticates with the user email and the token without storage credentials', async () => {
    expect.hasAssertions();

    await new Bucket(user, config).getS3Client();

    expect(user.get).toHaveBeenCalledTimes(1);
    expect(S3Client).toHaveBeenCalledTimes(1);
    expect(S3Client).toHaveBeenCalledWith(s3ClientParams({ accessKeyId: 'user@example.com', secretAccessKey: 'my-token' }));
  });

  it('authenticates with the given storage credentials', async () => {
    expect.hasAssertions();

    const storageConfig = { ...config, storage: { accessKeyId: 'key', secretAccessKey: 'secret' } };

    await new Bucket(user, storageConfig).getS3Client();

    expect(user.get).toHaveBeenCalledTimes(0);
    expect(S3Client).toHaveBeenCalledTimes(1);
    expect(S3Client).toHaveBeenCalledWith(s3ClientParams({ accessKeyId: 'key', secretAccessKey: 'secret' }));
  });

  it('falls back on the token when only the storage access key is given', async () => {
    expect.hasAssertions();

    const storageConfig = { ...config, storage: { accessKeyId: 'key' } };

    await new Bucket(user, storageConfig).getS3Client();

    expect(user.get).toHaveBeenCalledTimes(0);
    expect(S3Client).toHaveBeenCalledTimes(1);
    expect(S3Client).toHaveBeenCalledWith(s3ClientParams({ accessKeyId: 'key', secretAccessKey: 'my-token' }));
  });

  it('creates the client only once', async () => {
    expect.hasAssertions();

    const buckets = new Bucket(user, config);
    const client = await buckets.getS3Client();

    await expect(buckets.getS3Client()).resolves.toBe(client);
    expect(S3Client).toHaveBeenCalledTimes(1);
    expect(user.get).toHaveBeenCalledTimes(1);
  });
});

describe('Bucket - commands', () => {
  let buckets;

  beforeEach(() => {
    buckets = new Bucket(user, config);
  });

  it('listBuckets() sends a ListBucketsCommand', async () => {
    expect.hasAssertions();

    await expect(buckets.listBuckets()).resolves.toStrictEqual({ $metadata: { httpStatusCode: 200 } });
    expect(ListBucketsCommand).toHaveBeenCalledTimes(1);
    expect(ListBucketsCommand).toHaveBeenCalledWith({});
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input: {} });
  });

  it('createBucket() sends a CreateBucketCommand', async () => {
    expect.hasAssertions();

    const input = { Bucket: 'my-bucket', CreateBucketConfiguration: { LocationConstraint: '' } };

    await expect(buckets.createBucket('my-bucket')).resolves.toStrictEqual({ $metadata: { httpStatusCode: 200 } });
    expect(CreateBucketCommand).toHaveBeenCalledTimes(1);
    expect(CreateBucketCommand).toHaveBeenCalledWith(input);
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input });
  });

  it('deleteBucket() sends a DeleteBucketCommand', async () => {
    expect.hasAssertions();

    await expect(buckets.deleteBucket('my-bucket')).resolves.toStrictEqual({ $metadata: { httpStatusCode: 200 } });
    expect(DeleteBucketCommand).toHaveBeenCalledTimes(1);
    expect(DeleteBucketCommand).toHaveBeenCalledWith({ Bucket: 'my-bucket' });
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input: { Bucket: 'my-bucket' } });
  });

  it('download() sends a GetObjectCommand', async () => {
    expect.hasAssertions();

    const input = { Bucket: 'my-bucket', Key: 'file.txt' };

    await expect(buckets.download('my-bucket', 'file.txt')).resolves.toStrictEqual({
      $metadata: { httpStatusCode: 200 },
    });
    expect(GetObjectCommand).toHaveBeenCalledTimes(1);
    expect(GetObjectCommand).toHaveBeenCalledWith(input);
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input });
  });

  it('download() forwards the additional parameters', async () => {
    expect.hasAssertions();

    const input = { Range: 'bytes=0-9', Bucket: 'my-bucket', Key: 'file.txt' };

    await buckets.download('my-bucket', 'file.txt', { Range: 'bytes=0-9' });

    expect(GetObjectCommand).toHaveBeenCalledTimes(1);
    expect(GetObjectCommand).toHaveBeenCalledWith(input);
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input });
  });

  it('listFiles() sends a ListObjectsV2Command', async () => {
    expect.hasAssertions();

    await expect(buckets.listFiles('my-bucket')).resolves.toStrictEqual({ $metadata: { httpStatusCode: 200 } });
    expect(ListObjectsV2Command).toHaveBeenCalledTimes(1);
    expect(ListObjectsV2Command).toHaveBeenCalledWith({ Bucket: 'my-bucket' });
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input: { Bucket: 'my-bucket' } });
  });

  it('listFiles() forwards the additional parameters', async () => {
    expect.hasAssertions();

    const input = { Prefix: 'results/', Bucket: 'my-bucket' };

    await buckets.listFiles('my-bucket', { Prefix: 'results/' });

    expect(ListObjectsV2Command).toHaveBeenCalledTimes(1);
    expect(ListObjectsV2Command).toHaveBeenCalledWith(input);
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input });
  });

  it('deleteFile() sends a DeleteObjectCommand', async () => {
    expect.hasAssertions();

    const input = { Bucket: 'my-bucket', Key: 'file.txt' };

    await expect(buckets.deleteFile('my-bucket', 'file.txt')).resolves.toStrictEqual({
      $metadata: { httpStatusCode: 200 },
    });
    expect(DeleteObjectCommand).toHaveBeenCalledTimes(1);
    expect(DeleteObjectCommand).toHaveBeenCalledWith(input);
    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith({ input });
  });

  it('upload() sends the data through a managed upload', async () => {
    expect.hasAssertions();

    await expect(buckets.upload('my-bucket', 'file.txt', 'content', 'text/plain')).resolves.toStrictEqual({
      Key: 'file.txt',
    });
    expect(Upload).toHaveBeenCalledTimes(1);
    expect(Upload).toHaveBeenCalledWith({
      client: { send: mockSend },
      params: { Bucket: 'my-bucket', Key: 'file.txt', Body: 'content', ContentType: 'text/plain' },
    });
    expect(mockDone).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledTimes(0);
  });
});
