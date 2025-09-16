// This file contains all the frontend logic for connecting to MetaMask,
// uploading files to IPFS via your backend, and minting the NFT.

// Replace with your deployed contract's address and ABI from Hardhat
const contractAddress = "0x94aA40eC79654e04f17F4857Fa1C825723397C1f";
const contractABI = [
    {
        "inputs": [
            { "internalType": "string", "name": "name", "type": "string" },
            { "internalType": "string", "name": "symbol", "type": "string" }
        ],
        "stateMutability": "nonpayable",
        "type": "constructor"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "recipient", "type": "address" },
            { "internalType": "string", "name": "tokenURI", "type": "string" }
        ],
        "name": "mintNFT",
        "outputs": [
            { "internalType": "uint256", "name": "", "type": "uint256" }
        ],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "owner",
        "outputs": [
            { "internalType": "address", "name": "", "type": "address" }
        ],
        "stateMutability": "view",
        "type": "function"
    },
    {
        "inputs": [],
        "name": "renounceOwnership",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            { "internalType": "address", "name": "newOwner", "type": "address" }
        ],
        "name": "transferOwnership",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    }
];

// Get elements from the HTML
const imageInput = document.getElementById("imageInput");
const mintButton = document.getElementById("mintButton");
const statusText = document.getElementById("status");
const connectWalletBtn = document.getElementById("connectWalletBtn");
const walletInfo = document.getElementById("walletInfo");
const walletAddressText = document.getElementById("walletAddress");

// Global variables for wallet and contract state
let provider;
let signer;
let contract;
let userAddress;

// Helper function to update the status message
const updateStatus = (message, type = 'info') => {
    statusText.innerText = message;
    statusText.className = `status-${type}`;
};

// Helper function to show a loading state with a spinner
const showLoading = (message) => {
    statusText.innerHTML = `<span class="loading"></span>${message}`;
    statusText.className = 'status-info';
};

// Function to handle wallet connection
const connectWallet = async () => {
    try {
        if (typeof window.ethereum !== 'undefined') {
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            provider = new ethers.providers.Web3Provider(window.ethereum);
            signer = provider.getSigner();
            userAddress = await signer.getAddress();
            contract = new ethers.Contract(contractAddress, contractABI, signer);

            updateStatus("✅ Wallet connected successfully!", 'success');
            mintButton.disabled = false;
            connectWalletBtn.textContent = "🔄 Switch Account";
            walletAddressText.textContent = userAddress;
            walletInfo.classList.add('connected');
        } else {
            updateStatus("❌ MetaMask not detected. Please install it!", 'error');
        }
    } catch (error) {
        console.error('Wallet connection error:', error);
        if (error.code === 4001) {
            updateStatus("❌ Connection rejected by user.", 'error');
        } else {
            updateStatus(`❌ Failed to connect: ${error.message}`, 'error');
        }
    }
};

// Function to upload file to your backend for IPFS pinning
const uploadToBackend = async (endpoint, file) => {
    try {
        const formData = new FormData();
        formData.append('file', file);
        
        const res = await fetch(endpoint, {
            method: "POST",
            body: formData,
        });
        
        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const resData = await res.json();
        return resData;
    } catch (error) {
        console.error('Backend upload error:', error);
        throw new Error(`Upload failed: ${error.message}`);
    }
};

// Function to upload metadata JSON to your backend
const uploadJsonToBackend = async (endpoint, metadata) => {
    try {
        const res = await fetch(endpoint, {
            method: "POST",
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(metadata),
        });

        if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
        }
        
        const resData = await res.json();
        return resData;
    } catch (error) {
        console.error('Backend JSON upload error:', error);
        throw new Error(`Metadata upload failed: ${error.message}`);
    }
};

// Main minting function
const mintNFT = async () => {
    if (!contract || !signer) {
        updateStatus("❌ Please connect your wallet first", 'error');
        return;
    }

    showLoading("Starting minting process...");

    try {
        // Step 1: Validate image file
        const imageFile = imageInput.files[0];
        if (!imageFile) {
            updateStatus("❌ Please select an image file", 'error');
            return;
        }

        // Step 2: Upload image to IPFS via the backend
        showLoading("Uploading image to IPFS...");
        const imageData = await uploadToBackend("/api/pinata-upload", imageFile);
        const ipfsImageHash = imageData.IpfsHash;
        const ipfsImageUrl = `https://ipfs.io/ipfs/${ipfsImageHash}`;

        // Step 3: Create and upload metadata JSON to IPFS via the backend
        showLoading("Creating and uploading metadata...");
        const metadata = {
            name: `My Awesome Testnet NFT #${Date.now()}`,
            description: "A cool NFT minted for free on the Sepolia testnet!",
            image: ipfsImageUrl,
            attributes: [
                { "trait_type": "Network", "value": "Sepolia Testnet" },
                { "trait_type": "Minted At", "value": new Date().toISOString() }
            ]
        };
        const metadataData = await uploadJsonToBackend("/api/pinata-json", metadata);
        const ipfsMetadataHash = metadataData.IpfsHash;
        const tokenURI = `ipfs://${ipfsMetadataHash}`;

        // Step 4: Call the smart contract to mint the NFT
        showLoading("Minting NFT on the blockchain...");
        const transaction = await contract.mintNFT(userAddress, tokenURI);

        // Wait for the transaction to be mined
        showLoading("Waiting for transaction confirmation...");
        await transaction.wait();

        updateStatus(`🎉 Success! NFT minted successfully!`, 'success');
        
    } catch (error) {
        console.error('Minting error:', error);
        mintButton.disabled = false;
        updateStatus(`❌ Minting failed: ${error.message}`, 'error');
    }
};

// Event listeners
if (connectWalletBtn) {
    connectWalletBtn.addEventListener('click', connectWallet);
}
if (mintButton) {
    mintButton.addEventListener('click', mintNFT);
}