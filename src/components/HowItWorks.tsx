import { ArrowRight } from 'lucide-react';

const STEPS = [
  {
    number: '1',
    title: 'Report',
    description:
      'Share a short description and the campus location where the item was lost or found.',
  },
  {
    number: '2',
    title: 'Find',
    description:
      'Search or browse recent listings to quickly spot a matching item.',
  },
  {
    number: '3',
    title: 'Collect',
    description:
      'Send a quick note to confirm the details and arrange a simple campus pickup.',
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="border-b border-[#20231D] bg-[#EAE9DF] py-14 sm:py-18"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl sm:text-4xl font-black tracking-[-0.03em] text-[#20231D]">
            How it works
          </h2>
          <p className="flex items-center gap-2 text-sm font-semibold text-[#56594F]">
            <span>Report</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#20231D]" aria-hidden="true" />
            <span>Find</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#20231D]" aria-hidden="true" />
            <span className="bg-[#B8D957] px-1.5 py-0.5 text-[#20231D]">Collect</span>
          </p>
        </div>

        <div className="mt-8 grid border border-[#20231D] sm:grid-cols-3">
          {STEPS.map((step, idx) => (
            <div
              key={step.number}
              className={`bg-[#F2F1E9] p-6 sm:p-7 ${
                idx > 0
                  ? 'border-t border-[#20231D] sm:border-t-0 sm:border-l'
                  : ''
              }`}
            >
              <span className="inline-flex h-7 w-7 items-center justify-center border border-[#20231D] bg-[#B8D957] font-mono text-xs font-bold text-[#20231D] tabular-nums">
                {step.number}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-[#20231D]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#56594F]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
