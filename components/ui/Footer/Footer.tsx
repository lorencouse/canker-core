import Link from 'next/link';

import Logo from '@/components/icons/Logo';
import GitHub from '@/components/icons/GitHub';
import BuildLabel from '@/components/BuildLabel';
import ExternalLink from './ExternalLink';

const productLinks = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Writing' },
  // The public map and the signed-in one are two different pages with the
  // same drawing; the label has to say which is which.
  { href: '/mouth-map', label: 'Mouth map' },
  { href: '/my-sores', label: 'Your sores' },
  { href: '/insights', label: 'Insights' },
  { href: '/app', label: 'Get the app' }
];

const legalLinks = [
  { href: '/privacy', label: 'Privacy' },
  { href: '/terms', label: 'Terms' },
  // Editorial policy sits with the other policies: it is what a reader
  // checks before trusting an article, not a product feature.
  { href: '/how-we-write', label: 'How we write' },
  { href: '/support', label: 'Support' }
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-background sm:mt-24">
      <div className="container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-foreground"
          >
            <Logo size={26} wordmark />
          </Link>
          <p className="prose-measure mt-3 text-sm text-muted-foreground">
            A private log for recurring mouth ulcers. Your sores stay on your
            own account.
          </p>
        </div>

        <FooterColumn title="Product" links={productLinks} />
        <FooterColumn title="Legal" links={legalLinks} />
      </div>

      <div className="safe-b border-t border-border">
        <div className="container flex flex-col items-center justify-between gap-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <span className="text-center sm:text-left">
            © {new Date().getFullYear()} Canker Core. Not medical advice.
            <BuildLabel className="mt-1 block text-xs" />
          </span>
          <div className="flex items-center gap-4">
            <ExternalLink
              href="https://www.lorencouse.com"
              className="rounded-md transition-colors hover:text-foreground"
            >
              Built by Loren Couse
            </ExternalLink>
            <ExternalLink
              href="https://github.com/couselm"
              aria-label="Canker Core on GitHub"
              className="flex size-11 items-center justify-center rounded-md transition-colors hover:text-foreground sm:size-auto"
            >
              <GitHub />
            </ExternalLink>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  links
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      <ul className="mt-3 space-y-2">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              className="rounded-md text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
