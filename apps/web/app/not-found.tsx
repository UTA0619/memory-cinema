import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <p className="font-mono text-sm uppercase tracking-widest text-cinema-gold">404</p>
      <h1 className="font-display text-4xl font-bold text-cinema-cream">Scene Not Found</h1>
      <p className="text-cinema-silver">This memory doesn&apos;t exist in the archive.</p>
      <Link href="/" className="mt-4 text-cinema-gold underline-offset-4 hover:underline">
        Return to cinema
      </Link>
    </div>
  )
}
