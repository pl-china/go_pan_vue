import { createSHA512 } from "hash-wasm";

interface Sha512WorkerRequest {
  file: File;
  chunkSize: number;
}

self.onmessage = async (event: MessageEvent<Sha512WorkerRequest>) => {
  const { file, chunkSize } = event.data;

  try {
    if (chunkSize <= 0) {
      throw new Error("Chunk size must be greater than zero");
    }

    const hasher = await createSHA512();
    hasher.init();

    const chunkCount = Math.max(1, Math.ceil(file.size / chunkSize));
    for (let index = 0; index < chunkCount; index += 1) {
      const start = index * chunkSize;
      const end = Math.min(start + chunkSize, file.size);
      const chunk = file.slice(start, end);

      if (chunk.size > 0) {
        hasher.update(new Uint8Array(await chunk.arrayBuffer()));
      }
    }

    self.postMessage({
      type: "success",
      fileHash: hasher.digest(),
      chunkCount
    });
  } catch (error) {
    self.postMessage({
      type: "error",
      message: error instanceof Error ? error.message : String(error)
    });
  }
};
