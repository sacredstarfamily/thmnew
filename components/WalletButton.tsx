'use client'

import { useAppKit, useAppKitAccount, useAppKitNetwork } from '@reown/appkit/react'
import { useEffect } from 'react'
import { connectWallet, disconnectWallet } from '@/app/actions/walletActions'

export function WalletButton() {
  const { open } = useAppKit()
  const { address, isConnected } = useAppKitAccount()
  const { chainId } = useAppKitNetwork()

  useEffect(() => {
    if (isConnected && address) {
      // Store wallet data in database when connected
      connectWallet({
        address,
        chainId: chainId ? Number(chainId) : undefined,
      }).then((result) => {
        if (result.success) {
          console.log('Wallet connected and stored:', result.wallet)
        } else {
          console.error('Failed to store wallet:', result.error)
        }
      })
    } else if (!isConnected && address) {
      // Update wallet as disconnected when user disconnects
      disconnectWallet(address).then((result) => {
        if (result.success) {
          console.log('Wallet disconnected:', result.wallet)
        } else {
          console.error('Failed to update wallet disconnect:', result.error)
        }
      })
    }
  }, [isConnected, address, chainId])

  return (
    <button
      onClick={() => open()}
      className={`
        px-4 py-2 rounded-full text-sm font-semibold transition-colors
        ${isConnected
          ? 'bg-[#e9eee5] text-[#18372c] hover:bg-[#f7f2e8] border border-[#7f9a85]'
          : 'bg-[#e6c875] text-[#18372c] hover:bg-[#fff1a8]'
        }
      `}
    >
      {isConnected ? (
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          {address?.slice(0, 6)}...{address?.slice(-4)}
        </span>
      ) : (
        'Connect Wallet'
      )}
    </button>
  )
}

