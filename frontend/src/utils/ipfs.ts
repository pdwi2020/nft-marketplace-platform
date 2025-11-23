/**
 * IPFS Utility Functions
 * Handles IPFS URI conversion and metadata fetching
 */

// Multiple IPFS gateways for reliability
const IPFS_GATEWAYS = [
  'https://ipfs.io/ipfs/',
  'https://gateway.pinata.cloud/ipfs/',
  'https://cloudflare-ipfs.com/ipfs/',
  'https://nftstorage.link/ipfs/',
];

/**
 * Convert IPFS URI to HTTP URL
 * @param uri - IPFS URI (ipfs://QmHash or ipfs://QmHash/file.json)
 * @param gatewayIndex - Which gateway to use (for fallback)
 * @returns HTTP URL
 */
export function ipfsToHttp(uri: string, gatewayIndex: number = 0): string {
  if (!uri) return '';

  // Already HTTP
  if (uri.startsWith('http')) return uri;

  // Convert ipfs:// to https://
  if (uri.startsWith('ipfs://')) {
    const hash = uri.replace('ipfs://', '');
    return `${IPFS_GATEWAYS[gatewayIndex]}${hash}`;
  }

  // QmHash format
  if (uri.startsWith('Qm')) {
    return `${IPFS_GATEWAYS[gatewayIndex]}${uri}`;
  }

  return uri;
}

/**
 * Fetch NFT metadata from IPFS
 * @param tokenURI - IPFS URI of metadata
 * @returns NFT metadata object
 */
export async function fetchNFTMetadata(tokenURI: string): Promise<any> {
  let lastError: Error | null = null;

  // Try multiple gateways
  for (let i = 0; i < IPFS_GATEWAYS.length; i++) {
    try {
      const url = ipfsToHttp(tokenURI, i);
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const metadata = await response.json();

      // Convert image URI if needed
      if (metadata.image) {
        metadata.imageUrl = ipfsToHttp(metadata.image, i);
      }

      return metadata;
    } catch (error) {
      lastError = error as Error;
      console.warn(`Gateway ${i} failed:`, error);
      continue;
    }
  }

  throw new Error(`Failed to fetch metadata from all gateways: ${lastError?.message}`);
}

/**
 * Upload file to IPFS using Pinata
 * Note: Requires Pinata API key in backend
 * @param file - File to upload
 * @returns IPFS hash
 */
export async function uploadToPinata(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  // This should be called from your backend API route to hide API key
  const response = await fetch('/api/pinata/upload', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to upload to Pinata');
  }

  const data = await response.json();
  return data.IpfsHash;
}

/**
 * Create NFT metadata JSON
 * @param name - NFT name
 * @param description - NFT description
 * @param imageHash - IPFS hash of image
 * @param attributes - NFT attributes
 * @returns Metadata object
 */
export function createNFTMetadata(
  name: string,
  description: string,
  imageHash: string,
  attributes: Array<{ trait_type: string; value: string | number }> = []
) {
  return {
    name,
    description,
    image: `ipfs://${imageHash}`,
    attributes,
    external_url: '',
  };
}

/**
 * Upload metadata JSON to IPFS
 * @param metadata - NFT metadata object
 * @returns IPFS hash of metadata
 */
export async function uploadMetadata(metadata: any): Promise<string> {
  const blob = new Blob([JSON.stringify(metadata)], { type: 'application/json' });
  const file = new File([blob], 'metadata.json');

  return uploadToPinata(file);
}

/**
 * Validate IPFS URI format
 * @param uri - URI to validate
 * @returns true if valid IPFS URI
 */
export function isValidIPFSUri(uri: string): boolean {
  if (!uri) return false;

  // ipfs://QmHash format
  if (uri.startsWith('ipfs://Qm')) return true;

  // QmHash format
  if (uri.startsWith('Qm')) return true;

  // HTTP gateway URL
  if (uri.startsWith('http') && uri.includes('/ipfs/')) return true;

  return false;
}

/**
 * Extract IPFS hash from URI
 * @param uri - IPFS URI
 * @returns IPFS hash (QmHash)
 */
export function extractIPFSHash(uri: string): string {
  if (!uri) return '';

  if (uri.startsWith('ipfs://')) {
    return uri.replace('ipfs://', '').split('/')[0];
  }

  if (uri.includes('/ipfs/')) {
    return uri.split('/ipfs/')[1].split('/')[0];
  }

  return uri;
}
