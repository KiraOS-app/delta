import SimplePage, { Card } from './SimplePage';

export default function NotFoundPage() {
  return (
    <SimplePage label="404" title="Page not found" intro="The page you're looking for doesn't exist or has moved.">
      <Card>
        <div className="flex flex-wrap gap-2">
          <a href="/" className="rounded-full bg-[#8EE8F0] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#6FDCE8] transition-colors">
            Back to home
          </a>
          <a href="/app" className="rounded-full border border-[rgba(11,42,74,0.2)] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#EEF5FB] transition-colors">
            Open App
          </a>
          <a href="/docs" className="rounded-full border border-[rgba(11,42,74,0.2)] px-5 py-2.5 text-sm text-[#0B2A4A] hover:bg-[#EEF5FB] transition-colors">
            Docs
          </a>
        </div>
      </Card>
    </SimplePage>
  );
}
