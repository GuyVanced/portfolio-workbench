import rawContent from './CONTENT_SCHEMA.json';
import type { PortfolioContent, SystemEntry } from './types';

export const portfolioContent: PortfolioContent = rawContent as PortfolioContent;

export const DEFAULT_SYSTEM_SLUG: string = portfolioContent.systems[0].slug;

export function getSystemBySlug(slug: string): SystemEntry {
  return (
    portfolioContent.systems.find((sys) => sys.slug === slug) ??
    portfolioContent.systems[0]
  );
}
