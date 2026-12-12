
interface ChunkOptions {
  chunkSize?: number;
  overlap?: number;
}

export const chunkText = (
  text: string,
  options: ChunkOptions = {}
): string[] => {
  const chunkSize = options.chunkSize ?? 200;
  const overlap = options.overlap ?? 30;

  if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
    throw new Error("Invalid chunk size or overlap");
  }

  const words = text.trim().split(/\s+/);

  if (!text.trim()) {
    return [];
  }

  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += chunkSize - overlap) {
    const chunk = words.slice(i, i + chunkSize).join(" ");

    if (chunk) {
      chunks.push(chunk);
    }
  }

  return chunks;
};
