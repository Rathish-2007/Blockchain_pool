// mint-nft.js
// This script handles image upload, uploads to IPFS via web3.storage, and mints an NFT using viem

// You need to set your Web3.Storage API token here
const WEB3STORAGE_TOKEN = 'YOUR_WEB3STORAGE_API_TOKEN'; // Replace with your token

async function uploadToIPFS(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch('https://api.web3.storage/upload', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${WEB3STORAGE_TOKEN}`
    },
    body: formData
  });
  if (!res.ok) throw new Error('IPFS upload failed');
  const data = await res.json();
  return `https://${data.cid}.ipfs.w3s.link/${file.name}`;
}

async function mintNFT(imageUrl) {
  // This function should call your backend or smart contract to mint the NFT
  // You can use viem or ethers.js here, or call an API endpoint
  // Placeholder: alert with image URL
  alert('Minting NFT with image: ' + imageUrl);
  // TODO: Integrate with your smart contract using viem
}

document.getElementById('mintBtn').onclick = async () => {
  const input = document.getElementById('imageInput');
  const status = document.getElementById('status');
  if (!input.files.length) {
    status.textContent = 'Please select an image.';
    return;
  }
  status.textContent = 'Uploading image to IPFS...';
  try {
    const imageUrl = await uploadToIPFS(input.files[0]);
    status.textContent = 'Image uploaded! Minting NFT...';
    await mintNFT(imageUrl);
    status.textContent = 'NFT minted!';
  } catch (e) {
    status.textContent = 'Error: ' + e.message;
  }
};
