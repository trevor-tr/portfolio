import { site } from '@/lib/site';
import { SocialLinks } from '@/components/layout/SocialLinks';
import { ThemeToggle } from '@/components/layout/ThemeToggle';

export function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-3.5 text-[15px] md:px-12">
      <a href="/" className="font-semibold">
        {site.name}
      </a>
      <div className="flex items-center">
        <SocialLinks />
        <ThemeToggle />
      </div>
    </header>
  );
}
