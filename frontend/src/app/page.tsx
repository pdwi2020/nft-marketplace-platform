'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold text-primary-500">
              NFT Marketplace
            </Link>

            <nav className="hidden md:flex items-center space-x-6">
              <Link href="/mint" className="hover:text-primary-500 transition-colors">
                Mint NFT
              </Link>
              <Link href="/marketplace" className="hover:text-primary-500 transition-colors">
                Marketplace
              </Link>
              <Link href="/auctions" className="hover:text-primary-500 transition-colors">
                Auctions
              </Link>
              <Link href="/my-nfts" className="hover:text-primary-500 transition-colors">
                My NFTs
              </Link>
            </nav>

            <ConnectButton />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent">
            Discover, Collect & Sell NFTs
          </h1>
          <p className="text-xl text-gray-400 mb-12">
            The premier marketplace for buying, selling, and auctioning digital collectibles
          </p>

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Link href="/mint" className="card hover:border-primary-500 transition-all cursor-pointer group">
              <div className="text-4xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-500 transition-colors">
                Mint NFTs
              </h3>
              <p className="text-gray-400">
                Create your own NFTs with built-in royalties
              </p>
            </Link>

            <Link href="/marketplace" className="card hover:border-primary-500 transition-all cursor-pointer group">
              <div className="text-4xl mb-4">🛒</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-500 transition-colors">
                Marketplace
              </h3>
              <p className="text-gray-400">
                Buy and sell NFTs at fixed prices or make offers
              </p>
            </Link>

            <Link href="/auctions" className="card hover:border-primary-500 transition-all cursor-pointer group">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-semibold mb-2 group-hover:text-primary-500 transition-colors">
                Auctions
              </h3>
              <p className="text-gray-400">
                Bid on English & Dutch auctions
              </p>
            </Link>
          </div>

          {/* Features */}
          <div className="mt-24 grid md:grid-cols-4 gap-8 text-left">
            <div>
              <h4 className="font-semibold mb-2">💎 Creator Royalties</h4>
              <p className="text-sm text-gray-400">Automatic royalty payments on every sale</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">🔒 Secure</h4>
              <p className="text-sm text-gray-400">Audited smart contracts with battle-tested code</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">⚡ Low Fees</h4>
              <p className="text-sm text-gray-400">Only 2.5% platform fee on sales</p>
            </div>
            <div>
              <h4 className="font-semibold mb-2">🌐 Multi-Chain</h4>
              <p className="text-sm text-gray-400">Available on Ethereum & Polygon</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-24">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>Built with ❤️ by Paritosh Dwivedi</p>
            <p className="mt-2">
              <a href="https://github.com/pdwi2020" target="_blank" rel="noopener noreferrer" className="hover:text-primary-500">
                GitHub
              </a>
              {' • '}
              <a href="https://linkedin.com/in/paritosh-dwivedi-792120308" target="_blank" rel="noopener noreferrer" className="hover:text-primary-500">
                LinkedIn
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
