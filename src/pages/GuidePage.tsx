import { ExternalLink, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DisclaimerBanner } from '../components/common/DisclaimerBanner';
import { useLanguage } from '../context/LanguageContext';
import { GuideArticle } from '../i18n/types';

type CategoryFilter = 'all' | GuideArticle['category'];

const CATEGORY_TABS: CategoryFilter[] = [
  'all',
  'coverage',
  'contributions',
  'retirement',
  'protection',
  'procedures',
];

export function GuidePage() {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return t.guide.articles.filter((article) => {
      const matchesCategory =
        selectedCategory === 'all' || article.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = `${article.title} ${article.summary} ${article.keyPoints.join(
        ' '
      )} ${article.legalNote}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [t.guide.articles, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-[0.08em] text-[#176B87]">{t.guide.kicker}</p>
        <h1 className="headline-balance text-3xl font-extrabold tracking-tight text-[#10243A] sm:text-4xl">
          {t.guide.title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#4B6073]">
          {t.guide.subtitle}
        </p>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label={t.guide.title}
          className="flex flex-wrap items-center gap-1.5"
        >
          {CATEGORY_TABS.map((cat) => {
            const isSelected = selectedCategory === cat;
            const label =
              cat === 'all'
                ? t.guide.allCategoriesLabel
                : t.guide.categories[cat];
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[38px] cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  isSelected
                    ? 'bg-[#10243A] text-white'
                    : 'bg-[#F4F7FA] text-[#4B6073] hover:text-[#10243A]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#5A6F82]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.guide.searchPlaceholder}
            aria-label={t.guide.searchPlaceholder}
            className="w-full min-h-[40px] rounded-md border border-[#CBD6E2] bg-[#F4F7FA] ps-9 pe-3 py-2 text-sm text-[#10243A] placeholder:text-[#6B7F93] focus:border-[#176B87] focus:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B87]"
          />
        </div>
      </div>

      {/* Articles List */}
      {filteredArticles.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {filteredArticles.map((article, idx) => (
            <article
              key={article.id}
              className="flex flex-col justify-between rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-6 space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-medium text-[#5A6F82]">
                  <span className="font-numeric text-[#176B87]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{t.guide.categories[article.category]}</span>
                </div>

                <h2 className="text-lg font-bold text-[#10243A]">
                  {article.title}
                </h2>

                <p className="text-sm leading-relaxed text-[#3B4F62]">
                  {article.summary}
                </p>

                <ul className="space-y-2 border-t border-[#EEF2F6] pt-3 text-sm text-[#172B3A]">
                  {article.keyPoints.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 bg-[#20A58A]"
                      />
                      <span className="leading-relaxed">{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 border-t border-[#EEF2F6] pt-4 text-xs">
                <p className="leading-relaxed text-[#4B6073]">
                  <span className="font-semibold text-[#10243A]">
                    {t.guide.legalNotePrefix}{' '}
                  </span>
                  {article.legalNote}
                </p>
                <div className="space-y-1">
                  <p className="font-semibold text-[#10243A]">
                    {article.sourceTitle}
                  </p>
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-[#176B87] underline-offset-4 hover:underline"
                  >
                    <span>{t.guide.generalPortalNote}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-[#DCE4EC] bg-white shadow-[0_5px_22px_rgba(16,36,58,0.045)] p-10 text-center space-y-4">
          <p className="text-sm text-[#4B6073]">{t.guide.emptySearch}</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-md border border-[#CBD6E2] bg-[#F4F7FA] px-4 py-2 text-xs font-semibold text-[#10243A] transition-colors hover:border-[#176B87] hover:bg-white"
          >
            {t.guide.clearFilters}
          </button>
        </div>
      )}

      <DisclaimerBanner
        title={t.common.disclaimerTitle}
        body={t.common.disclaimerBody}
        tone="info"
      />
    </div>
  );
}
