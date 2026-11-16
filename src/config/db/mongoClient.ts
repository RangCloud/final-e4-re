import { MongoClient } from "mongodb";

/**
 * NextAuth 어댑터(@auth/mongodb-adapter)가 사용하는 MongoClient.
 * - 개발 모드의 HMR이나 서버리스 함수 재사용 시 연결이 계속 늘어나지 않도록 global에 캐싱
 * - 함수 형태로 지연 생성하므로 빌드 시점에는 DB에 접속하지 않음
 */
const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

export function getMongoClient(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("환경변수 MONGODB_URI가 설정되지 않았습니다.");
    }
    globalForMongo._mongoClientPromise = new MongoClient(uri).connect();
  }
  return globalForMongo._mongoClientPromise;
}
