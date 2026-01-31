import { describe, it, expect } from 'vitest';
import { storageGet } from './storage';

describe('Storage Access Test', () => {
  it('should get signed URL and download file', async () => {
    const fileKey = 'articles/30007/SVkKpgWoOitcfwKWc0gNm.pdf';
    
    console.log('Testing storage access for:', fileKey);
    
    // Get signed URL
    const { url: signedUrl } = await storageGet(fileKey);
    console.log('Signed URL obtained:', signedUrl);
    
    // Try to download
    const response = await fetch(signedUrl);
    console.log('Download response status:', response.status, response.statusText);
    
    if (!response.ok) {
      const text = await response.text();
      console.log('Error response body:', text);
    }
    
    expect(response.ok).toBe(true);
    
    const buffer = await response.arrayBuffer();
    console.log('Downloaded bytes:', buffer.byteLength);
    
    expect(buffer.byteLength).toBeGreaterThan(0);
  }, 30000);
});
