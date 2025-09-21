import './globals.css'

export const metadata = {
  title: 'Flare-XRPL Trade Finance',
  description: 'Real-world data + cross-chain liquidity for global trade finance',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}