import { motion } from 'motion/react';

const metrics = [
  { value: '$2.4B', label: 'Total Value Locked' },
  { value: '8.5%', label: 'Average Realized Yield' },
  { value: '140K+', label: 'Active Participants' },
  { value: '< 2s', label: 'Finality Engine' },
];

export default function Metrics() {
  return (
    <section className="w-full max-w-[1536px] mx-auto px-3 md:px-5 py-6 md:py-12">
      <div className="bg-[rgba(30,50,90,0.02)] border border-[rgba(30,50,90,0.05)] rounded-[1.5rem] md:rounded-[3rem] p-8 md:p-16">
        {/* 2 cols on mobile (2x2), 4 cols on desktop — hairline dividers between cells */}
        <div className="grid grid-cols-2 md:grid-cols-4 [&>*]:border-[rgba(30,50,90,0.1)] [&>*:nth-child(even)]:border-l [&>*:nth-child(n+3)]:border-t md:[&>*:nth-child(n+2)]:border-l md:[&>*:nth-child(n+3)]:border-t-0">
          {metrics.map((m, i) => (
            <motion.div
              key={m.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-2 px-4 md:px-8 py-6 md:py-2 [&:nth-child(odd)]:pl-0 md:[&:nth-child(3)]:pl-8"
            >
              <span className="text-4xl md:text-5xl lg:text-6xl tracking-[-0.03em] text-[#1E2A44]">
                {m.value}
              </span>
              <span className="text-sm md:text-base text-[#5E6470]">{m.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
