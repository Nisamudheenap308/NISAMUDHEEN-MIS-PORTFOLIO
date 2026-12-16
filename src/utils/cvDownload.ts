// Reliable client-side PDF download & preview helper with automatic memory cleanup

async function fetchPdfBlob(cvPath: string): Promise<Blob> {
  const candidates = [
    cvPath,
    new URL(cvPath.replace(/^\//, ''), document.baseURI).toString(),
  ];

  let lastError: Error | null = null;

  for (const url of candidates) {
    try {
      const response = await fetch(url, { cache: 'default' });
      if (!response.ok) {
        lastError = new Error(`HTTP ${response.status}`);
        continue;
      }
      const buffer = await response.arrayBuffer();
      // Verify PDF magic header (%PDF) so we never download an HTML fallback page
      const header = new Uint8Array(buffer.slice(0, 4));
      const isPdf =
        header[0] === 0x25 &&
        header[1] === 0x50 &&
        header[2] === 0x44 &&
        header[3] === 0x46;

      if (!isPdf || buffer.byteLength < 1024) {
        lastError = new Error('Invalid PDF payload');
        continue;
      }

      return new Blob([buffer], { type: 'application/pdf' });
    } catch (err) {
      lastError = err instanceof Error ? err : new Error('Network error');
    }
  }

  throw lastError ?? new Error('Unable to load CV PDF');
}

export async function downloadCvPdf(
  cvPath: string,
  fileName: string
): Promise<boolean> {
  try {
    const blob = await fetchPdfBlob(cvPath);
    const blobUrl = URL.createObjectURL(blob);

    const anchor = document.createElement('a');
    anchor.href = blobUrl;
    anchor.download = fileName;
    anchor.rel = 'noopener';
    anchor.className = 'sr-only';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);

    // Release memory promptly after browser initiates download
    window.setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 4000);

    return true;
  } catch {
    // Graceful direct fallback if fetch is blocked in a restricted environment
    try {
      const anchor = document.createElement('a');
      anchor.href = cvPath;
      anchor.download = fileName;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return true;
    } catch {
      return false;
    }
  }
}

export async function createCvPreviewUrl(cvPath: string): Promise<string | null> {
  try {
    const blob = await fetchPdfBlob(cvPath);
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}
