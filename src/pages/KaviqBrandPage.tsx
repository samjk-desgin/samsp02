import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Grid,
  Moon,
  Printer,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import {
  KaviqAppIconSvg,
  KaviqMonogramSvg,
  KaviqPrimaryLockupSvg,
  KaviqWordmarkSvg,
  SocialyticsProductMarkSvg,
  getLogoSvgMarkup,
  triggerFileDownload,
} from '../components/brand/KaviqBrandMarks';
import { useLanguage } from '../context/LanguageContext';

interface KaviqBrandPageProps {
  onBackToSocialytics: () => void;
}

interface ColorToken {
  nameEn: string;
  nameAr: string;
  hex: string;
  rgb: string;
  cmyk: string;
  roleEn: string;
  roleAr: string;
  usageShareEn: string;
  usageShareAr: string;
  textOnSwatch: 'light' | 'dark';
}

const BRAND_COLORS: ColorToken[] = [
  {
    nameEn: 'Midnight Navy',
    nameAr: 'كحلي منتصف الليل',
    hex: '#0B192C',
    rgb: '11, 25, 44',
    cmyk: '75 / 43 / 0 / 83',
    roleEn:
      'Primary brand anchor, primary typography, dark mode canvas, wordmark & monogram spine.',
    roleAr:
      'الركيزة البصرية الأساسية، النصوص الرئيسية، خلفية الوضع الداكن، والعمود البنائي لشعار KAVIQ.',
    usageShareEn: '60% Dark / Primary Anchor',
    usageShareAr: '60% داكن / ركيزة أساسية',
    textOnSwatch: 'light',
  },
  {
    nameEn: 'Electric Blue',
    nameAr: 'الأزرق الكهربائي',
    hex: '#168BC5',
    rgb: '22, 139, 197',
    cmyk: '89 / 29 / 0 / 23',
    roleEn:
      'Brand momentum accent, ascending monogram wing, interactive primary actions & focus states.',
    roleAr:
      'لون الزخم والابتكار، الجناح الصاعد في المونوغرام، الأزرار التفاعلية وحالات التركيز.',
    usageShareEn: '10% Primary Accent',
    usageShareAr: '10% لون تمييز رئيسي',
    textOnSwatch: 'light',
  },
  {
    nameEn: 'Sky Blue',
    nameAr: 'الأزرق السماوي',
    hex: '#8CCDF5',
    rgb: '140, 205, 245',
    cmyk: '43 / 16 / 0 / 4',
    roleEn:
      'High-contrast accent on Midnight Navy surfaces, technical grid lines & data highlights.',
    roleAr:
      'إبراز عالي التباين فوق خلفيات كحلي منتصف الليل، خطوط الشبكة الهندسية وتظليل البيانات.',
    usageShareEn: 'Dark-Surface Accent',
    usageShareAr: 'إبراز على الخلفيات الداكنة',
    textOnSwatch: 'dark',
  },
  {
    nameEn: 'Cloud White',
    nameAr: 'الأبيض السحابي',
    hex: '#F4F6F9',
    rgb: '244, 246, 249',
    cmyk: '2 / 1 / 0 / 3',
    roleEn:
      'Primary light canvas, structural backgrounds, subtle UI surfaces & editorial breathing room.',
    roleAr:
      'الخلفية الفاتحة الرئيسية، المساحات الهيكلية، وسطوح الواجهة المريحة للقراءة.',
    usageShareEn: '60% Light Canvas',
    usageShareAr: '60% خلفية فاتحة',
    textOnSwatch: 'dark',
  },
];

const CONCISE_GUIDELINES_MD = `# KAVIQ Brand Guidelines (v1.0)

**Tagline:** Built for What's Next.  
**Descriptor:** Technology · Intelligence · Innovation  
**Positioning:** An independent forward-thinking technology brand transforming ideas into practical digital solutions across multiple industries.

## 1. Logo System
- **Primary Lockup:** K Monogram + KAVIQ Wordmark (default for headers, covers, and official documents).
- **Secondary Wordmark:** KAVIQ wordmark only (when container height is constrained horizontally).
- **Standalone Monogram:** K symbol alone (minimum digital size: 16x16 px).
- **App Icon:** Rounded-square Midnight Navy (#0B192C) container with White (#FFFFFF) spine and Sky Blue (#8CCDF5) ascending wing.
- **Monochrome & White Versions:** Flat single-ink #0B192C for print/stamping; flat #FFFFFF for dark or photographic backgrounds.

## 2. Clearspace & Minimum Sizes
- **Clearspace Unit (x):** Equal to the width of the K monogram vertical stem. Maintain >= 1x clearspace on all four sides.
- **Minimum Width:** Primary Lockup >= 112 px (30 mm); Standalone Monogram >= 16 px (6 mm).
- **Prohibitions:** No gradients, no drop shadows, no bevel/glow effects, no stretching, and no outline-only modifications.

## 3. Color Palette
- **Midnight Navy:** #0B192C (RGB 11, 25, 44)
- **Electric Blue:** #168BC5 (RGB 22, 139, 197)
- **Sky Blue:** #8CCDF5 (RGB 140, 205, 245)
- **Cloud White:** #F4F6F9 (RGB 244, 246, 249)

## 4. Typography
- **English Primary:** Plus Jakarta Sans (Regular 400, Medium 500, SemiBold 600, Bold 700)
- **Arabic Primary:** IBM Plex Sans Arabic (Regular 400, Medium 500, SemiBold 600, Bold 700)
- **Data & Technical:** IBM Plex Mono (tabular numerals)

## 5. Brand Architecture
- **Parent Brand:** KAVIQ (sector-agnostic parent company)
- **Product 01:** SOCIALYTICS — Social Security Services & Intelligence Platform (endorsed "by KAVIQ")
- **Future Verticals:** Business Intelligence, Data Analytics, Digital Business Systems, AI Solutions, Software Platforms.
`;

export function KaviqBrandPage({ onBackToSocialytics }: KaviqBrandPageProps) {
  const { language, dir, toggleLanguage, t } = useLanguage();
  const isAr = language === 'ar';
  const DirectionalArrow = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const [showConstructionGrid, setShowConstructionGrid] = useState(true);
  const [headerPreviewTheme, setHeaderPreviewTheme] = useState<'light' | 'dark'>(
    'light'
  );
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard.writeText(hex);
      setCopiedHex(hex);
      window.setTimeout(() => {
        setCopiedHex((prev) => (prev === hex ? null : prev));
      }, 1800);
    } catch {
      setCopiedHex(hex);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navLinks = [
    { id: 'kaviq-concept', label: isAr ? 'المفهوم' : 'Concept' },
    { id: 'kaviq-logos', label: isAr ? 'الشعارات' : 'Logos' },
    { id: 'kaviq-palette', label: isAr ? 'الألوان والخطوط' : 'Color & Type' },
    { id: 'kaviq-applications', label: isAr ? 'التطبيقات' : 'Applications' },
    { id: 'kaviq-architecture', label: isAr ? 'الهيكلية' : 'Architecture' },
  ];

  return (
    <div
      dir={dir}
      lang={language}
      className="min-h-screen bg-[#F4F6F9] text-[#0B192C]"
      style={{
        fontFamily: isAr
          ? "'IBM Plex Sans Arabic', system-ui, sans-serif"
          : "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Top Bar — 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-[#DCE4EC] bg-white/95 backdrop-blur-sm print:hidden">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex cursor-pointer items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BC5]"
          >
            <KaviqPrimaryLockupSvg variant="light" className="h-7 w-auto" />
          </button>

          <nav
            aria-label={isAr ? 'أقسام الهوية البصرية' : 'Brand Identity Sections'}
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#4B6073]"
          >
            {navLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="cursor-pointer whitespace-nowrap shrink-0 py-1.5 transition-colors hover:text-[#0B192C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168BC5]"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-md border border-[#CBD6E2] bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B192C] whitespace-nowrap shrink-0 transition-colors hover:border-[#168BC5] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]"
            >
              <Globe className="h-3.5 w-3.5 text-[#168BC5]" aria-hidden="true" />
              <span>{t.meta.switchToLanguageLabel}</span>
            </button>
            <button
              type="button"
              onClick={onBackToSocialytics}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#168BC5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#168BC5]"
            >
              <DirectionalArrow className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isAr ? 'العودة إلى SOCIALYTICS' : 'Open SOCIALYTICS'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] space-y-16 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Hero Cover */}
        <section className="overflow-hidden rounded-xl border border-[#DCE4EC] bg-[#0B192C] text-white">
          <div className="grid grid-cols-1 items-center gap-10 p-8 sm:p-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <p
                className="text-xs font-medium text-[#8CCDF5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? 'دليل الهوية البصرية ونظام التصميم · تشرين الثاني 2026'
                  : 'BRAND IDENTITY & DESIGN SYSTEM · NOVEMBER 2026'}
              </p>
              <div className="space-y-3">
                <h1 className="headline-balance text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {isAr ? 'مصممة لما هو قادم.' : 'Built for What’s Next.'}
                </h1>
                <p className="text-base font-medium text-[#8CCDF5] sm:text-lg">
                  {isAr
                    ? 'تقنية · ذكاء · ابتكار — Built for What’s Next.'
                    : 'Technology · Intelligence · Innovation'}
                </p>
              </div>
              <p className="max-w-2xl text-sm leading-relaxed text-[#D8E3EE] sm:text-base">
                {isAr
                  ? 'KAVIQ هي علامة تقنية أم مستقلة مصممة لتحويل الأفكار إلى حلول رقمية عملية ومنصات ذكاء وبرمجيات قابلة للتوسع عبر قطاعات متعددة، بدءاً من منتجها الأول SOCIALYTICS.'
                  : 'KAVIQ is an independent parent technology brand engineered to transform complex ideas into practical digital systems, intelligence platforms, and commercial software products across industries.'}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2 print:hidden">
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      CONCISE_GUIDELINES_MD,
                      'KAVIQ-Brand-Guidelines.md',
                      'text/markdown;charset=utf-8'
                    )
                  }
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md bg-[#168BC5] px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1A9CDD]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'تحميل دليل الهوية (.md)'
                      : 'Download Brand Guidelines (.md)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-md border border-white/25 bg-white/5 px-4 py-2 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-white/15"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>{isAr ? 'طباعة / حفظ PDF' : 'Print / Export PDF'}</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center rounded-lg border border-white/10 bg-[#081322] p-10 lg:col-span-5">
              <KaviqMonogramSvg variant="dark-duo" className="h-36 w-36" />
              <div className="mt-6 text-center">
                <p className="text-lg font-bold tracking-tight text-white">
                  KAVIQ
                </p>
                <p
                  dir="ltr"
                  className="mt-1 text-xs text-[#8CCDF5]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  PRONOUNCED /KAV·IK/
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 01. Brand Concept & Design Rationale */}
        <section id="kaviq-concept" className="space-y-6 scroll-mt-24">
          <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
            <p
              className="text-xs font-medium text-[#168BC5]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isAr ? '01 · المفهوم التصميمي والفلسفة' : '01 · BRAND CONCEPT & RATIONALE'}
            </p>
            <h2 className="text-2xl font-bold text-[#0B192C]">
              {isAr
                ? 'هوية تقنية مستقلة غير مقيدة بقطاع واحد'
                : 'Sector-Agnostic Foundation Built for Scale'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <article className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-2.5">
              <h3 className="text-base font-bold text-[#0B192C]">
                {isAr ? 'التموضع الاستراتيجي' : 'Brand Positioning'}
              </h3>
              <p className="text-sm leading-relaxed text-[#3E5266]">
                {isAr
                  ? 'تتجنب KAVIQ الرموز المرتبطة بقطاع واحد كالضمان الاجتماعي، لتؤسس هوية تقنية ناضجة قادرة على احتضان منتجات الذكاء الاصطناعي وتحليل البيانات والأنظمة المؤسسية مستقبلاً.'
                  : 'KAVIQ avoids visual clichés tied to a single vertical. Its visual grammar projects institutional permanence, analytical clarity, and commercial readiness so future analytics, AI, and enterprise software products can launch smoothly under one roof.'}
              </p>
            </article>

            <article className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-2.5">
              <h3 className="text-base font-bold text-[#0B192C]">
                {isAr ? 'هندسة المونوغرام K' : 'Monogram Geometry'}
              </h3>
              <p className="text-sm leading-relaxed text-[#3E5266]">
                {isAr
                  ? 'مبني من مسارين هندسيين مسطّحين على شبكة 64×64: عمود وساق سفلية باللون الكحلي #0B192C تعبّر عن الثبات، يقابلها جناح صاعد بزاوية 45° بالأزرق الكهربائي #168BC5 مفصول بقناة ضوئية دقيقة.'
                  : 'Constructed from two pure flat geometric paths on a 64×64 grid: a grounded Midnight Navy vertical spine and forward leg paired with an Electric Blue 45° ascending wing separated by a deliberate optical channel—signifying stability launching into forward innovation.'}
              </p>
            </article>

            <article className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-2.5">
              <h3 className="text-base font-bold text-[#0B192C]">
                {isAr ? 'شخصية العلامة' : 'Brand Personality'}
              </h3>
              <p className="text-sm leading-relaxed text-[#3E5266]">
                {isAr
                  ? 'الابتكار · الذكاء · الموثوقية · الطموح · البساطة · الاحترافية. خطوط حادة بزوايا 45° و90° تضمن وضوح الشعار عند تصغيره إلى 16 بكسل وفي الطباعة أحادية اللون.'
                  : 'Innovation · Intelligence · Reliability · Ambition · Simplicity · Professionalism. Sharp 45° and 90° edges keep the identity timeless, reproducible in single ink, and crisp down to 16 px favicons.'}
              </p>
            </article>
          </div>
        </section>

        {/* 02. Primary Logo & Alternative Versions */}
        <section id="kaviq-logos" className="space-y-6 scroll-mt-24">
          <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
            <p
              className="text-xs font-medium text-[#168BC5]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isAr ? '02 · منظومة الشعار ونسخه الست' : '02 · LOGO SYSTEM & VARIATIONS'}
            </p>
            <h2 className="text-2xl font-bold text-[#0B192C]">
              {isAr
                ? 'ست نسخ تجارية متجهة بألوان مسطحة'
                : 'Six Commercial Logo Assets (Flat Vector Construction)'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                id: 'primary' as const,
                title: isAr ? '1. الشعار الأساسي' : '1. Primary Lockup',
                desc: isAr
                  ? 'المونوغرام K مع الكلمة النصية KAVIQ'
                  : 'K monogram + KAVIQ wordmark',
                filename: 'kaviq-logo-primary.svg',
                bgClass: 'bg-[#F4F6F9]',
                render: <KaviqPrimaryLockupSvg variant="light" className="h-12 w-auto" />,
              },
              {
                id: 'wordmark' as const,
                title: isAr ? '2. الشعار الثانوي النصي' : '2. Secondary Wordmark',
                desc: isAr
                  ? 'الكلمة النصية KAVIQ منفردة للمساحات الأفقية'
                  : 'Wordmark only for wide horizontal slots',
                filename: 'kaviq-logo-wordmark.svg',
                bgClass: 'bg-[#F4F6F9]',
                render: <KaviqWordmarkSvg variant="light" className="h-9 w-auto" />,
              },
              {
                id: 'monogram' as const,
                title: isAr ? '3. المونوغرام المستقل' : '3. Standalone Monogram',
                desc: isAr
                  ? 'رمز K منفرد للأيقونات والأختام'
                  : 'Independent symbol for favicons & stamps',
                filename: 'kaviq-monogram.svg',
                bgClass: 'bg-[#F4F6F9]',
                render: <KaviqMonogramSvg variant="primary" className="h-14 w-14" />,
              },
              {
                id: 'app-icon' as const,
                title: isAr ? '4. أيقونة التطبيق' : '4. App Icon',
                desc: isAr
                  ? 'إطار كحلي #0B192C مع إبراز سماوي #8CCDF5'
                  : 'Midnight Navy container · Sky Blue accent',
                filename: 'kaviq-app-icon.svg',
                bgClass: 'bg-[#F4F6F9]',
                render: <KaviqAppIconSvg variant="navy" className="h-16 w-16" />,
              },
              {
                id: 'monochrome' as const,
                title: isAr ? '5. النسخة أحادية اللون' : '5. Monochrome Version',
                desc: isAr
                  ? 'حبر واحد #0B192C للطباعة والحفر'
                  : 'Single-ink #0B192C for print & engraving',
                filename: 'kaviq-logo-monochrome.svg',
                bgClass: 'bg-[#F4F6F9]',
                render: <KaviqPrimaryLockupSvg variant="mono" className="h-12 w-auto" />,
              },
              {
                id: 'white' as const,
                title: isAr ? '6. النسخة البيضاء للخلفيات الداكنة' : '6. White on Dark Background',
                desc: isAr
                  ? 'أبيض خالص #FFFFFF للخلفيات الداكنة والصور'
                  : 'Reversed #FFFFFF for dark & photo surfaces',
                filename: 'kaviq-logo-white.svg',
                bgClass: 'bg-[#0B192C]',
                render: <KaviqPrimaryLockupSvg variant="white" className="h-12 w-auto" />,
              },
            ].map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6"
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0B192C]">{item.title}</h3>
                  <p className="text-xs text-[#4B6073]">{item.desc}</p>
                </div>
                <div
                  dir="ltr"
                  className={`my-8 flex min-h-[96px] items-center justify-center rounded-md p-6 ${item.bgClass}`}
                >
                  {item.render}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      getLogoSvgMarkup(item.id),
                      item.filename,
                      'image/svg+xml'
                    )
                  }
                  className="inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-md border border-[#DCE4EC] bg-[#F4F6F9] px-3 py-2 text-xs font-semibold text-[#0B192C] transition-colors hover:border-[#168BC5] hover:bg-white print:hidden"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? 'تحميل ملف SVG' : 'Download SVG'}</span>
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 03. K Monogram Design & Scalability */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE4EC] pb-4">
            <div className="space-y-1.5">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? '03 · الشبكة الهندسية وقابلية التصغير'
                  : '03 · K MONOGRAM CONSTRUCTION & SCALABILITY'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'بناء 8×8 دقيق واختبار الأحجام الصغيرة'
                  : 'Precision 8×8 Grid & Optical Small-Size Testing'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowConstructionGrid((prev) => !prev)}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[#DCE4EC] bg-white px-4 py-2 text-xs font-semibold text-[#0B192C] transition-colors hover:border-[#168BC5] print:hidden"
            >
              <Grid className="h-3.5 w-3.5 text-[#168BC5]" aria-hidden="true" />
              <span>
                {showConstructionGrid
                  ? isAr
                    ? 'إخفاء شبكة البناء'
                    : 'Hide Construction Grid'
                  : isAr
                  ? 'إظهار شبكة البناء'
                  : 'Show Construction Grid'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div
              dir="ltr"
              className="flex items-center justify-center rounded-lg border border-[#DCE4EC] bg-white p-10 lg:col-span-6"
            >
              <KaviqMonogramSvg
                variant="primary"
                showGrid={showConstructionGrid}
                className="h-56 w-56"
              />
            </div>

            <div className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-6 lg:col-span-6">
              <div className="space-y-3">
                <h3 className="text-base font-bold text-[#0B192C]">
                  {isAr
                    ? 'التحقق من الوضوح في المقاسات المصغّرة'
                    : 'Micro-Scale Legibility Verification'}
                </h3>
                <p className="text-sm leading-relaxed text-[#3E5266]">
                  {isAr
                    ? 'تحافظ جميع الأذرع على سماكة بصرية متجانسة (10.5 وحدات) مع قناة فراغ داخلي بعرض 4.95 وحدات ضمن لوحة 64 وحدة، ما يضمن بقاء الانفصال واضحاً حتى عند مقاس 16 بكسل.'
                    : 'All stroke thicknesses maintain a 10.5-unit perpendicular optical weight with a 4.95-unit negative-space channel on a 64-unit canvas, keeping the separation crisp even at 16 px browser favicon scale.'}
                </p>
              </div>

              <div
                dir="ltr"
                className="grid grid-cols-4 gap-4 border-y border-[#EEF2F6] py-6"
              >
                {[
                  { px: 96, label: '96 px · Hero' },
                  { px: 48, label: '48 px · Icon' },
                  { px: 24, label: '24 px · UI' },
                  { px: 16, label: '16 px · Favicon' },
                ].map((sample) => (
                  <div
                    key={sample.px}
                    className="flex flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-24 items-center justify-center">
                      <svg
                        viewBox="0 0 64 64"
                        width={sample.px}
                        height={sample.px}
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M 9.5 8 H 20 V 25.5 L 50.5 56 H 35.7 L 20 40.3 V 56 H 9.5 Z"
                          fill="#0B192C"
                        />
                        <path
                          d="M 24.5 23 L 39.5 8 H 54.3 L 31.9 30.4 Z"
                          fill="#168BC5"
                        />
                      </svg>
                    </div>
                    <span
                      className="text-[11px] text-[#4B6073]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {sample.label}
                    </span>
                  </div>
                ))}
              </div>

              <dl
                className="grid grid-cols-2 gap-4 text-xs"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <div>
                  <dt className="text-[#4B6073]">
                    {isAr ? 'الزوايا المائلة' : 'DIAGONAL ANGLES'}
                  </dt>
                  <dd dir="ltr" className="mt-1 font-semibold text-[#0B192C]">
                    ±45.0° Exact
                  </dd>
                </div>
                <div>
                  <dt className="text-[#4B6073]">
                    {isAr ? 'القناة البصرية' : 'OPTICAL CHANNEL'}
                  </dt>
                  <dd dir="ltr" className="mt-1 font-semibold text-[#0B192C]">
                    4.95 units (7.7%)
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* 04 & 05. Color Palette & Typography */}
        <section id="kaviq-palette" className="space-y-12 scroll-mt-24">
          {/* 04. Color Palette */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr ? '04 · نظام الألوان' : '04 · COLOR SYSTEM'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'لوحة الألوان التقنية المسطحة'
                  : 'Flat-Color Technology Palette'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {BRAND_COLORS.map((color) => (
                <div
                  key={color.hex}
                  className="overflow-hidden rounded-lg border border-[#DCE4EC] bg-white"
                >
                  <div
                    className="flex h-36 flex-col justify-between p-5"
                    style={{ backgroundColor: color.hex }}
                  >
                    <span
                      className={`text-xs font-medium ${
                        color.textOnSwatch === 'light'
                          ? 'text-white/80'
                          : 'text-[#0B192C]/75'
                      }`}
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {isAr ? color.usageShareAr : color.usageShareEn}
                    </span>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-base font-bold ${
                          color.textOnSwatch === 'light'
                            ? 'text-white'
                            : 'text-[#0B192C]'
                        }`}
                      >
                        {isAr ? color.nameAr : color.nameEn}
                      </span>
                      <button
                        type="button"
                        dir="ltr"
                        onClick={() => handleCopyHex(color.hex)}
                        aria-label={`Copy ${color.hex}`}
                        className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors print:hidden ${
                          color.textOnSwatch === 'light'
                            ? 'bg-white/15 text-white hover:bg-white/25'
                            : 'bg-[#0B192C]/10 text-[#0B192C] hover:bg-[#0B192C]/20'
                        }`}
                        style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                      >
                        {copiedHex === color.hex ? (
                          <Check className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{color.hex}</span>
                      </button>
                    </div>
                  </div>
                  <div className="space-y-3 p-5">
                    <div
                      dir="ltr"
                      className="space-y-1 text-xs text-[#4B6073]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      <p>HEX: {color.hex}</p>
                      <p>RGB: {color.rgb}</p>
                      <p>CMYK: {color.cmyk}</p>
                    </div>
                    <p className="text-xs leading-relaxed text-[#3E5266]">
                      {isAr ? color.roleAr : color.roleEn}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 05. Typography Guidelines */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr ? '05 · نظام الخطوط' : '05 · TYPOGRAPHY SYSTEM'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'الخطوط الهندسية ثنائية اللغة والخط الرقمي الجدولي'
                  : 'Bilingual Geometric Sans & Tabular Monospace'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Plus Jakarta Sans */}
              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4">
                <div className="border-b border-[#EEF2F6] pb-3">
                  <p
                    className="text-xs text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {isAr ? 'الخط الإنجليزي الأساسي' : 'ENGLISH PRIMARY'}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0B192C]">
                    Plus Jakarta Sans
                  </h3>
                </div>
                <p
                  dir="ltr"
                  className="text-3xl font-bold tracking-tight text-[#0B192C]"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
                >
                  Aa Bb Cc 0123
                </p>
                <p className="text-sm leading-relaxed text-[#3E5266]">
                  {isAr
                    ? 'يُستخدم في شعار KAVIQ النصي، والعناوين الإنجليزية، وعناصر التحكم بالأوزان 400 و600 و700.'
                    : 'Used for the KAVIQ wordmark, English product headlines, UI controls, and editorial copy. Weights: 400 Regular, 600 SemiBold, 700 Bold.'}
                </p>
              </div>

              {/* IBM Plex Sans Arabic */}
              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4">
                <div className="border-b border-[#EEF2F6] pb-3">
                  <p
                    className="text-xs text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {isAr ? 'الخط العربي الأساسي (RTL)' : 'ARABIC PRIMARY (RTL)'}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0B192C]">
                    IBM Plex Sans Arabic
                  </h3>
                </div>
                <p
                  dir="rtl"
                  lang="ar"
                  className="text-2xl font-bold text-[#0B192C]"
                  style={{ fontFamily: "'IBM Plex Sans Arabic', sans-serif" }}
                >
                  تقنية · ذكاء · ابتكار
                </p>
                <p className="text-sm leading-relaxed text-[#3E5266]">
                  {isAr
                    ? 'متناغم بصرياً مع Plus Jakarta Sans للواجهات العربية، والتنقل باتجاه RTL، والوثائق ثنائية اللغة بارتفاع سطر 1.65.'
                    : 'Paired optically with Plus Jakarta Sans for Arabic user interfaces, RTL navigation, and bilingual documentation. Line height 1.65.'}
                </p>
              </div>

              {/* IBM Plex Mono */}
              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4">
                <div className="border-b border-[#EEF2F6] pb-3">
                  <p
                    className="text-xs text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {isAr ? 'البيانات والعناصر التقنية' : 'DATA & TECHNICAL'}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-[#0B192C]">
                    IBM Plex Mono
                  </h3>
                </div>
                <p
                  dir="ltr"
                  className="text-2xl font-semibold tabular-nums text-[#0B192C]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  #0B192C · 17.50%
                </p>
                <p className="text-sm leading-relaxed text-[#3E5266]">
                  {isAr
                    ? 'مخصص حصرياً لرموز HEX والأرقام الجدولية في الحاسبات والمقاييس والبيانات الوصفية التقنية.'
                    : 'Strictly reserved for HEX codes, tabular metrics, financial tables, rule IDs, and technical documentation metadata.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 06. Spacing & Minimum Size Guidelines + 07. Light & Dark Applications */}
        <section className="space-y-12">
          {/* 06. Clearspace & Minimum Size */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? '06 · المساحة الآمنة والحد الأدنى'
                  : '06 · CLEARSPACE & MINIMUM SIZE'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'الهوامش المحمية ومنع التشويه'
                  : 'Protected Perimeter & Misuse Prevention'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                dir="ltr"
                className="flex flex-col items-center justify-center rounded-lg border border-[#DCE4EC] bg-white p-8 lg:col-span-6"
              >
                <div className="relative border border-dashed border-[#168BC5] bg-[#F4F6F9] p-8">
                  <span
                    className="absolute top-2 left-1/2 -translate-x-1/2 text-[11px] font-medium text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    1x Clearspace
                  </span>
                  <span
                    className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[11px] font-medium text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    1x Clearspace
                  </span>
                  <span
                    className="absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    1x
                  </span>
                  <span
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    1x
                  </span>
                  <div className="border border-[#8CCDF5] bg-white p-3">
                    <KaviqPrimaryLockupSvg variant="light" className="h-12 w-auto" />
                  </div>
                </div>
                <p
                  dir={dir}
                  className="mt-4 text-xs text-[#4B6073]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {isAr
                    ? 'x = عرض العمود الرأسي لحرف K'
                    : 'x = width of the K monogram vertical stem'}
                </p>
              </div>

              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-5 lg:col-span-6">
                <div className="grid grid-cols-2 gap-4 border-b border-[#EEF2F6] pb-5">
                  <div>
                    <p
                      className="text-xs text-[#168BC5]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {isAr ? 'الحد الأدنى للشعار الكامل' : 'PRIMARY LOCKUP MIN'}
                    </p>
                    <p dir="ltr" className="mt-1 text-lg font-bold text-[#0B192C]">
                      112 px / 30 mm
                    </p>
                    <p className="mt-0.5 text-xs text-[#4B6073]">
                      {isAr ? 'أدنى عرض أفقي مسموح' : 'Minimum horizontal width'}
                    </p>
                  </div>
                  <div>
                    <p
                      className="text-xs text-[#168BC5]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {isAr ? 'الحد الأدنى للمونوغرام' : 'MONOGRAM MIN'}
                    </p>
                    <p dir="ltr" className="mt-1 text-lg font-bold text-[#0B192C]">
                      16 px / 6 mm
                    </p>
                    <p className="mt-0.5 text-xs text-[#4B6073]">
                      {isAr
                        ? 'أيقونة المتصفح والشارات المصغرة'
                        : 'Favicon & micro UI badge'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-sm font-bold text-[#0B192C]">
                    {isAr ? 'محظورات الاستخدام' : 'Strict Usage Prohibitions'}
                  </h3>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-[#3E5266]">
                    <li>
                      •{' '}
                      {isAr
                        ? 'يُمنع إضافة التدرجات اللونية أو الظلال أو التوهج.'
                        : 'Never apply gradients, bevels, neon glows, or drop shadows.'}
                    </li>
                    <li>
                      •{' '}
                      {isAr
                        ? 'يُمنع مط الشعار أو إمالته أو تغيير تباعد الحروف.'
                        : 'Never stretch, skew, rotate, or re-space the wordmark tracking.'}
                    </li>
                    <li>
                      •{' '}
                      {isAr
                        ? 'يُمنع وضع النسخة الداكنة فوق خلفيات منخفضة التباين.'
                        : 'Never place the dark lockup on low-contrast dark imagery.'}
                    </li>
                    <li>
                      •{' '}
                      {isAr
                        ? 'يُمنع استبدال الأزرق الكهربائي بألوان غير معتمدة.'
                        : 'Never substitute Electric Blue with unapproved hues.'}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* 07. Light & Dark Background Applications */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? '07 · التطبيقات الفاتحة والداكنة'
                  : '07 · LIGHT & DARK APPLICATIONS'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'تباين الأسطح المعتمدة'
                  : 'Approved Surface Contrast Pairings'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-lg border border-[#DCE4EC] bg-[#F4F6F9] p-8 space-y-6">
                <div className="flex items-center justify-between text-xs text-[#4B6073]">
                  <span className="font-semibold text-[#0B192C]">
                    {isAr ? 'سطح الأبيض السحابي' : 'Cloud White Surface'}
                  </span>
                  <span dir="ltr" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    #F4F6F9 · Contrast 16.4:1
                  </span>
                </div>
                <div dir="ltr" className="py-4">
                  <KaviqPrimaryLockupSvg variant="light" className="h-12 w-auto" />
                </div>
                <p className="text-xs text-[#3E5266]">
                  {isAr
                    ? 'الوضع الافتراضي للوحات التحكم والمواقع الرسمية والمطبوعات الفاتحة.'
                    : 'Default primary lockup for SaaS dashboards, corporate websites, and light printed stationery.'}
                </p>
              </div>

              <div className="rounded-lg border border-[#0B192C] bg-[#0B192C] p-8 space-y-6 text-white">
                <div className="flex items-center justify-between text-xs text-[#8CCDF5]">
                  <span className="font-semibold text-white">
                    {isAr ? 'سطح كحلي منتصف الليل' : 'Midnight Navy Surface'}
                  </span>
                  <span dir="ltr" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                    #0B192C · Contrast 17.3:1
                  </span>
                </div>
                <div dir="ltr" className="py-4">
                  <KaviqPrimaryLockupSvg variant="dark" className="h-12 w-auto" />
                </div>
                <p className="text-xs text-[#D8E3EE]">
                  {isAr
                    ? 'تطبيق الوضع الداكن وشاشات الترحيب بالعمود الأبيض والجناح السماوي #8CCDF5.'
                    : 'Dark-mode header, hero presentation, and mobile splash screen using White spine + Sky Blue (#8CCDF5) wing.'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 08, 09 & 10. Real-World Commercial Applications */}
        <section id="kaviq-applications" className="space-y-12 scroll-mt-24">
          {/* 08. Website Header Application */}
          <div className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DCE4EC] pb-4">
              <div className="space-y-1.5">
                <p
                  className="text-xs font-medium text-[#168BC5]"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  {isAr
                    ? '08 · تطبيق ترويسة الموقع الإلكتروني'
                    : '08 · WEBSITE HEADER APPLICATION'}
                </p>
                <h2 className="text-2xl font-bold text-[#0B192C]">
                  {isAr
                    ? 'نموذج شريط التنقل المؤسسي'
                    : 'Corporate Navigation Mockup'}
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-md border border-[#DCE4EC] bg-white p-1 print:hidden">
                <button
                  type="button"
                  onClick={() => setHeaderPreviewTheme('light')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    headerPreviewTheme === 'light'
                      ? 'bg-[#0B192C] text-white'
                      : 'text-[#4B6073] hover:text-[#0B192C]'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? 'فاتح' : 'Light'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeaderPreviewTheme('dark')}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                    headerPreviewTheme === 'dark'
                      ? 'bg-[#0B192C] text-white'
                      : 'text-[#4B6073] hover:text-[#0B192C]'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isAr ? 'داكن' : 'Dark'}</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-lg border border-[#DCE4EC]">
              <div
                className={`flex flex-wrap items-center justify-between gap-6 px-6 py-4 transition-colors ${
                  headerPreviewTheme === 'dark'
                    ? 'bg-[#0B192C] text-white'
                    : 'bg-white text-[#0B192C]'
                }`}
              >
                <div dir="ltr">
                  <KaviqPrimaryLockupSvg
                    variant={headerPreviewTheme === 'dark' ? 'dark' : 'light'}
                    className="h-7 w-auto"
                  />
                </div>
                <div
                  className={`hidden md:flex items-center gap-7 text-sm font-medium ${
                    headerPreviewTheme === 'dark'
                      ? 'text-[#D8E3EE]'
                      : 'text-[#3E5266]'
                  }`}
                >
                  <span>{isAr ? 'المنتجات' : 'Products'}</span>
                  <span>{isAr ? 'الذكاء الرقمي' : 'Intelligence'}</span>
                  <span>{isAr ? 'البنية التقنية' : 'Architecture'}</span>
                  <span>{isAr ? 'عن الشركة' : 'Company'}</span>
                </div>
                <span className="inline-flex min-h-[38px] items-center rounded-md bg-[#168BC5] px-4 py-2 text-xs font-semibold text-white">
                  {isAr ? 'ابدأ الآن' : 'Get Started'}
                </span>
              </div>
            </div>
          </div>

          {/* 09. Mobile Application Icon */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? '09 · أيقونة تطبيقات الهاتف المحمول'
                  : '09 · MOBILE APPLICATION ICON'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'الظهور على أنظمة iOS وAndroid'
                  : 'iOS & Android Launcher Presence'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div
                dir="ltr"
                className="flex flex-wrap items-center justify-center gap-8 rounded-lg border border-[#DCE4EC] bg-[#E8EEF4] p-8 lg:col-span-7"
              >
                <div className="flex flex-col items-center gap-2.5">
                  <KaviqAppIconSvg variant="navy" className="h-20 w-20 shadow-sm" />
                  <span className="text-xs font-semibold text-[#0B192C]">KAVIQ</span>
                </div>
                <div className="flex flex-col items-center gap-2.5">
                  <KaviqAppIconSvg variant="electric" className="h-20 w-20 shadow-sm" />
                  <span className="text-xs font-semibold text-[#0B192C]">
                    KAVIQ Alt
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2.5">
                  <KaviqAppIconSvg variant="light" className="h-20 w-20 shadow-sm" />
                  <span className="text-xs font-semibold text-[#0B192C]">
                    KAVIQ Light
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4 lg:col-span-5">
                <h3 className="text-base font-bold text-[#0B192C]">
                  {isAr ? 'مواصفات التصدير' : 'Export Specifications'}
                </h3>
                <dl
                  className="divide-y divide-[#EEF2F6] text-xs"
                  style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                >
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#4B6073]">
                      {isAr ? 'ملف App Store الرئيسي' : 'App Store Master'}
                    </dt>
                    <dd dir="ltr" className="font-semibold text-[#0B192C]">
                      1024 × 1024 px
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#4B6073]">
                      {isAr ? 'أيقونة Google Play' : 'Play Store Adaptive'}
                    </dt>
                    <dd dir="ltr" className="font-semibold text-[#0B192C]">
                      512 × 512 px
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#4B6073]">
                      {isAr ? 'الهامش البصري الداخلي' : 'Safe Optical Margin'}
                    </dt>
                    <dd className="font-semibold text-[#0B192C]">
                      {isAr ? '15% هامش داخلي' : '15% inner padding'}
                    </dd>
                  </div>
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#4B6073]">
                      {isAr ? 'النسخة المفضلة' : 'Preferred Canvas'}
                    </dt>
                    <dd dir="ltr" className="font-semibold text-[#0B192C]">
                      #0B192C + #8CCDF5
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* 10. Business Card & Document Header Mockups */}
          <div className="space-y-6">
            <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
              <p
                className="text-xs font-medium text-[#168BC5]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {isAr
                  ? '10 · بطاقة الأعمال وترويسة الوثائق'
                  : '10 · BUSINESS CARD & DOCUMENT HEADER MOCKUPS'}
              </p>
              <h2 className="text-2xl font-bold text-[#0B192C]">
                {isAr
                  ? 'المطبوعات التنفيذية والتقارير الرسمية'
                  : 'Executive Stationery & Official Reports'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Business Card Front & Back */}
              <div className="space-y-4 lg:col-span-5">
                <div
                  dir="ltr"
                  className="flex aspect-[1.75/1] flex-col items-center justify-center rounded-lg bg-[#0B192C] p-6 text-white shadow-sm"
                >
                  <KaviqMonogramSvg variant="dark-duo" className="h-14 w-14" />
                  <p className="mt-3 text-sm font-bold tracking-wide text-white">
                    KAVIQ
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#8CCDF5]">
                    Built for What’s Next.
                  </p>
                </div>

                <div className="flex aspect-[1.75/1] flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 shadow-sm">
                  <div dir="ltr" className="flex items-start justify-between">
                    <KaviqPrimaryLockupSvg variant="light" className="h-6 w-auto" />
                    <span
                      className="text-[10px] text-[#168BC5]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      TECHNOLOGY · INTELLIGENCE
                    </span>
                  </div>
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <p className="text-sm font-bold text-[#0B192C]">
                        Sama Jamal Ahmad Yaqoub
                      </p>
                      <p className="text-xs text-[#4B6073]">
                        {isAr ? 'قائدة المنتج · SOCIALYTICS' : 'Product Lead · SOCIALYTICS'}
                      </p>
                    </div>
                    <div
                      dir="ltr"
                      className="text-right text-[10px] leading-relaxed text-[#4B6073]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      <p>kaviq.tech</p>
                      <p>Amman, Jordan</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* A4 Corporate Document Header Mockup */}
              <div className="rounded-lg border border-[#DCE4EC] bg-white p-8 shadow-sm lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0B192C] pb-5">
                  <div dir="ltr" className="space-y-1">
                    <KaviqPrimaryLockupSvg variant="light" className="h-8 w-auto" />
                    <p className="text-xs font-medium text-[#168BC5]">
                      Technology · Intelligence · Innovation
                    </p>
                  </div>
                  <div
                    dir="ltr"
                    className="text-right text-[11px] leading-relaxed text-[#4B6073]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    <p className="font-semibold text-[#0B192C]">DOC-KAV-2026-01</p>
                    <p>NOVEMBER 2026</p>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  <p
                    className="text-xs font-medium text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    PROJECT DEVELOPMENT &amp; PROGRESS REPORT
                  </p>
                  <h3 className="text-2xl font-bold text-[#0B192C]">
                    SOCIALYTICS — Social Security Services &amp; Intelligence Platform
                  </h3>
                  <p className="text-sm leading-relaxed text-[#3E5266]">
                    {isAr
                      ? 'ترويسة التقارير الرسمية لمؤسسة KAVIQ مصممة للتقارير الأكاديمية، والمواصفات التقنية، وعروض الشركات مع تدرج واضح بين العلامة الأم واسم المنتج.'
                      : 'Official KAVIQ letterhead grid designed for academic reports, technical whitepapers, enterprise proposals, and bilingual product specifications. Maintains generous top/side margins and clear hierarchy between the parent KAVIQ mark and the product title.'}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-[#EEF2F6] pt-5 text-xs">
                  <div>
                    <span className="text-[#4B6073]">
                      {isAr ? 'إعداد:' : 'Prepared by:'}
                    </span>
                    <p className="mt-0.5 font-semibold text-[#0B192C]">
                      Sama Jamal Ahmad Yaqoub
                    </p>
                  </div>
                  <div>
                    <span className="text-[#4B6073]">
                      {isAr ? 'إشراف:' : 'Supervised by:'}
                    </span>
                    <p className="mt-0.5 font-semibold text-[#0B192C]">
                      Dr. Sakhr Bani Khaled
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 11. Brand Architecture: SOCIALYTICS under KAVIQ */}
        <section id="kaviq-architecture" className="space-y-6 scroll-mt-24">
          <div className="space-y-1.5 border-b border-[#DCE4EC] pb-4">
            <p
              className="text-xs font-medium text-[#168BC5]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isAr ? '11 · هندسة العلامات والمنتجات' : '11 · BRAND ARCHITECTURE'}
            </p>
            <h2 className="text-2xl font-bold text-[#0B192C]">
              {isAr
                ? 'منظومة SOCIALYTICS والمنتجات المستقبلية تحت مظلة KAVIQ'
                : 'Endorsed Product Ecosystem Under KAVIQ'}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-6 lg:col-span-6">
              <div className="space-y-2">
                <h3 className="text-base font-bold text-[#0B192C]">
                  {isAr
                    ? 'شعار SOCIALYTICS المعتمد (by KAVIQ)'
                    : 'SOCIALYTICS Product Lockup (by KAVIQ)'}
                </h3>
                <p className="text-sm leading-relaxed text-[#3E5266]">
                  {isAr
                    ? 'تحتفظ منصة SOCIALYTICS بهويتها التحليلية الخاصة مع توقيع اعتمادي صريح للعلامة الأم KAVIQ أسفل اسم المنتج، ما يتيح إطلاق منتجات أخرى دون ربط KAVIQ بقطاع الضمان الاجتماعي.'
                    : 'SOCIALYTICS retains its own civic-analytics identity while carrying an endorsed KAVIQ parent signature beneath the product wordmark—keeping KAVIQ sector-independent as new products launch.'}
                </p>
              </div>

              <div dir="ltr" className="rounded-md bg-[#F4F6F9] p-6">
                <SocialyticsProductMarkSvg variant="light" className="h-14 w-auto" />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload(
                      getLogoSvgMarkup('socialytics-endorsed'),
                      'socialytics-by-kaviq.svg',
                      'image/svg+xml'
                    )
                  }
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md border border-[#DCE4EC] bg-[#F4F6F9] px-3.5 py-2 text-xs font-semibold text-[#0B192C] transition-colors hover:border-[#168BC5] print:hidden"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isAr
                      ? 'تحميل شعار SOCIALYTICS SVG'
                      : 'Download SOCIALYTICS Lockup SVG'}
                  </span>
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-[#DCE4EC] bg-white p-6 space-y-4 lg:col-span-6">
              <h3 className="text-base font-bold text-[#0B192C]">
                {isAr
                  ? 'نموذج توسّع محفظة المنتجات'
                  : 'Scalable Multi-Product Portfolio Model'}
              </h3>
              <div className="divide-y divide-[#EEF2F6] text-sm">
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-bold text-[#0B192C]">SOCIALYTICS</p>
                    <p className="text-xs text-[#4B6073]">
                      {isAr
                        ? 'منصة خدمات وذكاء الضمان الاجتماعي'
                        : 'Social Security Services & Intelligence Platform'}
                    </p>
                  </div>
                  <span
                    className="text-xs font-semibold text-[#168BC5]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {isAr ? 'المنتج الأول · نشط' : 'ACTIVE PRODUCT 01'}
                  </span>
                </div>
                {[
                  {
                    domain: isAr
                      ? 'ذكاء الأعمال وتحليل البيانات'
                      : 'Business Intelligence & Data Analytics',
                    model: isAr
                      ? 'علامة فرعية مستقلة · برعاية KAVIQ'
                      : 'Independent Sub-Brand · Endorsed by KAVIQ',
                  },
                  {
                    domain: isAr
                      ? 'أنظمة الأعمال الرقمية والمنصات البرمجية'
                      : 'Digital Business Systems & Software Platforms',
                    model: isAr
                      ? 'علامة فرعية مستقلة · برعاية KAVIQ'
                      : 'Independent Sub-Brand · Endorsed by KAVIQ',
                  },
                  {
                    domain: isAr
                      ? 'حلول الذكاء الاصطناعي'
                      : 'Artificial Intelligence Solutions',
                    model: isAr
                      ? 'منتج أساسي أو فرعي تحت مظلة KAVIQ'
                      : 'KAVIQ Core R&D or Endorsed Vertical Product',
                  },
                ].map((slot) => (
                  <div
                    key={slot.domain}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0B192C]">{slot.domain}</p>
                      <p className="text-xs text-[#4B6073]">{slot.model}</p>
                    </div>
                    <span
                      className="text-xs text-[#4B6073]"
                      style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                    >
                      {isAr ? 'مسار توسع مستقبلي' : 'FUTURE SLOT'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 12. Concise Brand Guidelines Document */}
        <section className="rounded-lg border border-[#DCE4EC] bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-1.5 border-b border-[#EEF2F6] pb-4">
            <p
              className="text-xs font-medium text-[#168BC5]"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              {isAr
                ? '12 · ملخص دليل الهوية البصرية'
                : '12 · CONCISE BRAND GUIDELINES SUMMARY'}
            </p>
            <h2 className="text-2xl font-bold text-[#0B192C]">
              {isAr
                ? 'مرجع الحوكمة البصرية المختصر'
                : 'Quick-Reference Governance Specification'}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead>
                <tr className="border-b border-[#DCE4EC] text-xs font-semibold text-[#4B6073]">
                  <th className="py-3 pe-4 text-start">
                    {isAr ? 'العنصر البصري' : 'Brand Element'}
                  </th>
                  <th className="py-3 pe-4 text-start">
                    {isAr ? 'المواصفة المعتمدة' : 'Approved Specification'}
                  </th>
                  <th className="py-3 text-start">
                    {isAr ? 'قاعدة التطبيق' : 'Governance Rule'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2F6] text-xs sm:text-sm">
                <tr>
                  <td className="py-3 pe-4 font-semibold text-[#0B192C]">
                    {isAr ? 'الرمز الأساسي' : 'Primary Symbol'}
                  </td>
                  <td className="py-3 pe-4 text-[#3E5266]">
                    {isAr
                      ? 'مونوغرام K هندسي مسطح بزوايا 45°/90°'
                      : 'Geometric K Monogram (45°/90° flat construction)'}
                  </td>
                  <td className="py-3 text-[#3E5266]">
                    {isAr
                      ? 'الحد الأدنى 16 بكسل · هامش أمان 1x من كل جهة'
                      : 'Standalone min 16 px · Maintain 1x stem clearspace'}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pe-4 font-semibold text-[#0B192C]">
                    {isAr ? 'الألوان المعتمدة' : 'Core Palette'}
                  </td>
                  <td
                    dir="ltr"
                    className="py-3 pe-4 text-start text-[#0B192C]"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    #0B192C · #168BC5 · #8CCDF5 · #F4F6F9
                  </td>
                  <td className="py-3 text-[#3E5266]">
                    {isAr
                      ? 'ألوان مسطحة بالكامل · يمنع استخدام التدرجات أو التوهج'
                      : 'Flat colors only · No gradients or glow filters'}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pe-4 font-semibold text-[#0B192C]">
                    {isAr ? 'الخطوط' : 'Typography'}
                  </td>
                  <td dir="ltr" className="py-3 pe-4 text-start text-[#3E5266]">
                    Plus Jakarta Sans (EN) · IBM Plex Sans Arabic (AR) · IBM Plex Mono
                  </td>
                  <td className="py-3 text-[#3E5266]">
                    {isAr
                      ? 'التزام الأرقام الجدولية (Tabular) في كافة الجداول والبيانات'
                      : 'Tabular numerals mandatory for data & financial figures'}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pe-4 font-semibold text-[#0B192C]">
                    {isAr ? 'الشعار اللفظي والوصف' : 'Tagline & Descriptor'}
                  </td>
                  <td className="py-3 pe-4 text-[#3E5266]">
                    Built for What’s Next. · Technology · Intelligence · Innovation
                  </td>
                  <td className="py-3 text-[#3E5266]">
                    {isAr
                      ? 'صياغة مؤسسية مستقلة غير محصورة بقطاع واحد'
                      : 'Sector-agnostic corporate framing across all verticals'}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pe-4 font-semibold text-[#0B192C]">
                    {isAr ? 'هندسة العلامة' : 'Brand Architecture'}
                  </td>
                  <td className="py-3 pe-4 text-[#3E5266]">
                    KAVIQ (Parent) → SOCIALYTICS (Endorsed Product 01)
                  </td>
                  <td className="py-3 text-[#3E5266]">
                    {isAr
                      ? 'لكل منتج هوية مستقلة متصلة بعلامة KAVIQ الأم'
                      : 'Products carry distinct identities endorsed by KAVIQ'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
