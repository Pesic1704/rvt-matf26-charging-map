import { execSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const BUCKET = "ev-chargers-web-local";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};
const s3 = new S3Client({ forcePathStyle: true });

for (const file of readdirSync("web")) {
  await s3.send(new PutObjectCommand({
    Bucket: BUCKET,
    Key: file,
    Body: readFileSync(`web/${file}`),
    ContentType: TYPES[extname(file)],
  }));
  console.log(`Uploaded ${file}`);
}

const info = execSync("serverless info --stage local", { encoding: "utf8" });
const id = info.match(/https:\/\/([a-z0-9]+)\.execute-api/)?.[1];
if (!id) throw new Error("API address not found, run deploy first");

console.log(`\nhttp://${BUCKET}.s3.localhost:4566/index.html?api=http://${id}.execute-api.localhost:4566`);
