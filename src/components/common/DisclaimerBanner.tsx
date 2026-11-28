import { AlertTriangle, Info, ShieldCheck } from 'lucide-react';

interface DisclaimerBannerProps {
  title: string;
  body: string;
  tone?: 'info' | 'warning' | 'privacy';
}

export function DisclaimerBanner({
  title,
  body,
  tone = 'info',
}: DisclaimerBannerProps) {
  const styles =
    tone === 'warning'
      ? 'border-[#E6C98B] bg-[#FFFBEB] text-[#4A3610]'
      : tone === 'privacy'
      ? 'border-[#BFE3DA] bg-[#F2FBF8] text-[#10382F]'
      : 'border-[#CBD6E2] bg-white text-[#172B3A]';

  const Icon =
    tone === 'warning' ? AlertTriangle : tone === 'privacy' ? ShieldCheck : Info;

  const iconColor =
    tone === 'warning'
      ? 'text-[#9A6700]'
      : tone === 'privacy'
      ? 'text-[#167A66]'
      : 'text-[#176B87]';

  return (
    <div
      role="note"
      className={`rounded-lg border p-4 sm:p-5 ${styles}`}
    >
      <div className="flex items-start gap-3">
        <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
        <div className="space-y-1">
          <p className="text-sm font-semibold">{title}</p>
          <p className="text-sm leading-relaxed opacity-90">{body}</p>
        </div>
      </div>
    </div>
  );
}
