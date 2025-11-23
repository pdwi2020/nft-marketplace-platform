// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Royalty.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title NFTCollection
 * @dev ERC-721 NFT contract with royalty support (ERC-2981)
 * Features: Minting, royalties, URI storage, ownership management
 */
contract NFTCollection is ERC721, ERC721URIStorage, ERC721Royalty, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIds;

    // Collection metadata
    string public collectionURI;
    uint256 public maxSupply;
    uint256 public mintPrice;
    bool public publicMintEnabled;

    // Royalty configuration
    uint96 public constant MAX_ROYALTY_FEE = 1000; // 10%

    // Events
    event NFTMinted(uint256 indexed tokenId, address indexed minter, string tokenURI);
    event RoyaltySet(uint256 indexed tokenId, address receiver, uint96 feeNumerator);
    event CollectionURIUpdated(string newURI);
    event PublicMintToggled(bool enabled);

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _collectionURI,
        uint256 _maxSupply,
        uint256 _mintPrice
    ) ERC721(_name, _symbol) Ownable(msg.sender) {
        collectionURI = _collectionURI;
        maxSupply = _maxSupply;
        mintPrice = _mintPrice;
        publicMintEnabled = true;
    }

    /**
     * @dev Mint a new NFT
     * @param _to Address to mint the NFT to
     * @param _tokenURI Metadata URI for the NFT
     * @param _royaltyReceiver Address to receive royalties
     * @param _royaltyFee Royalty fee in basis points (e.g., 250 = 2.5%)
     */
    function mintNFT(
        address _to,
        string memory _tokenURI,
        address _royaltyReceiver,
        uint96 _royaltyFee
    ) public payable returns (uint256) {
        require(publicMintEnabled || msg.sender == owner(), "Minting disabled");
        require(_tokenIds.current() < maxSupply, "Max supply reached");
        require(msg.value >= mintPrice, "Insufficient payment");
        require(_royaltyFee <= MAX_ROYALTY_FEE, "Royalty fee too high");

        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        _safeMint(_to, newTokenId);
        _setTokenURI(newTokenId, _tokenURI);

        if (_royaltyFee > 0) {
            _setTokenRoyalty(newTokenId, _royaltyReceiver, _royaltyFee);
            emit RoyaltySet(newTokenId, _royaltyReceiver, _royaltyFee);
        }

        emit NFTMinted(newTokenId, _to, _tokenURI);

        return newTokenId;
    }

    /**
     * @dev Batch mint multiple NFTs
     */
    function batchMint(
        address _to,
        string[] memory _tokenURIs,
        address _royaltyReceiver,
        uint96 _royaltyFee
    ) external payable returns (uint256[] memory) {
        require(msg.value >= mintPrice * _tokenURIs.length, "Insufficient payment");

        uint256[] memory tokenIds = new uint256[](_tokenURIs.length);

        for (uint256 i = 0; i < _tokenURIs.length; i++) {
            tokenIds[i] = mintNFT(_to, _tokenURIs[i], _royaltyReceiver, _royaltyFee);
        }

        return tokenIds;
    }

    /**
     * @dev Update collection URI
     */
    function setCollectionURI(string memory _newURI) external onlyOwner {
        collectionURI = _newURI;
        emit CollectionURIUpdated(_newURI);
    }

    /**
     * @dev Toggle public minting
     */
    function togglePublicMint() external onlyOwner {
        publicMintEnabled = !publicMintEnabled;
        emit PublicMintToggled(publicMintEnabled);
    }

    /**
     * @dev Update mint price
     */
    function setMintPrice(uint256 _newPrice) external onlyOwner {
        mintPrice = _newPrice;
    }

    /**
     * @dev Withdraw contract balance
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");
        payable(owner()).transfer(balance);
    }

    /**
     * @dev Get total minted supply
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }

    // Override required functions
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC721Royalty)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function _update(address to, uint256 tokenId, address auth)
        internal
        override(ERC721)
        returns (address)
    {
        return super._update(to, tokenId, auth);
    }
}
