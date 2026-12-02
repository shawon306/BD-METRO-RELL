import { Info } from 'lucide-react';
import { type FareGatePhase } from '../utils/fareGate';
import { toBengaliNumber } from '../utils/metroLogic';

interface BanglaNoticeBannerProps {
  fareGatePhase: FareGatePhase;
  adCountdownSec: number;
}

export function BanglaNoticeBanner({
  fareGatePhase,
  adCountdownSec,
}: BanglaNoticeBannerProps) {
  return (
    <section
      aria-label="যাত্রীদের জন্য জরুরি নির্দেশনা"
      data-testid="bangla-notice-banner"
      className="rounded-2xl border border-emerald-700/60 bg-gradient-to-r from-[#005840] via-[#006A4E] to-[#0F4C5C] p-5 sm:p-6 text-white shadow-sm"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3 max-w-4xl">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>যাত্রীদের জন্য জরুরি নির্দেশনা · মেট্রোরেল ভাড়া দেখার সহজ নিয়ম</span>
          </div>

          <h2 className="font-display text-lg sm:text-2xl font-extrabold leading-snug text-white text-balance">
            সাইট থেকে বের হয়ে যাবেন না — এই পেজেই মাত্র ১০ সেকেন্ড বিজ্ঞাপন চলবে, তারপর সঠিক ভাড়া ও সব স্টপেজ দেখতে পারবেন!
          </h2>

          <ol className="grid grid-cols-1 gap-2.5 pt-1 text-sm text-emerald-50 sm:grid-cols-3 sm:gap-4">
            <li className="rounded-lg bg-white/10 px-3.5 py-2.5">
              <strong className="text-amber-300">১ম ধাপ:</strong> স্টেশন বাছাই করে{' '}
              <span className="font-semibold text-white">&ldquo;ভাড়া ও রুট দেখুন&rdquo;</span>{' '}
              বাটনে ক্লিক করুন — অন্য কোথাও নিয়ে যাবে না।
            </li>
            <li className="rounded-lg bg-white/10 px-3.5 py-2.5">
              <strong className="text-amber-300">২য় ধাপ:</strong> এই পেজেই ব্যাকগ্রাউন্ডে{' '}
              <span className="font-semibold text-white">১০ সেকেন্ড</span> বিজ্ঞাপন চলবে ও
              টাইমার গণনা হবে।
            </li>
            <li className="rounded-lg bg-white/10 px-3.5 py-2.5">
              <strong className="text-amber-300">৩য় ধাপ:</strong> ১০ সেকেন্ড শেষ হলেই{' '}
              <span className="font-semibold text-white">&ldquo;টিকিটের ভাড়া দেখুন&rdquo;</span>{' '}
              বাটনে ক্লিক করে ভাড়া দেখুন।
            </li>
          </ol>
        </div>

        <div className="shrink-0 rounded-xl border border-amber-300/40 bg-slate-950/35 px-6 py-4 text-center min-w-[205px]">
          {fareGatePhase === 'verifying_ad' ? (
            <>
              <p className="text-xs font-semibold text-amber-300">ব্যাকগ্রাউন্ডে বিজ্ঞাপন চলছে</p>
              <p
                className="mt-1 font-mono text-3xl font-extrabold text-white tabular-nums"
                data-testid="banner-countdown"
              >
                {toBengaliNumber(adCountdownSec, 'bn')} সেকেন্ড
              </p>
              <p className="mt-1 text-[11px] text-emerald-100">অপেক্ষা করুন, পেজ কাটবেন না</p>
            </>
          ) : fareGatePhase === 'ready_for_fare' ? (
            <>
              <p className="text-xs font-semibold text-amber-300">১০ সেকেন্ড পূর্ণ হয়েছে!</p>
              <p className="mt-1 font-display text-base font-bold text-white">
                এখন ২য় বার ক্লিক করুন
              </p>
              <p className="mt-1 text-[11px] text-emerald-100">নিচের লাল বাটনে চাপ দিন</p>
            </>
          ) : fareGatePhase === 'unlocked' ? (
            <>
              <p className="text-xs font-semibold text-amber-300">ভাড়া আনলক হয়েছে</p>
              <p className="mt-1 font-display text-base font-bold text-white">
                নিচে ভাড়া ও রুট দেখুন
              </p>
              <p className="mt-1 text-[11px] text-emerald-100">
                নতুন রুটের জন্য আবার ১০ সেকেন্ড
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-amber-300">অপেক্ষার সময়</p>
              <p className="mt-1 font-mono text-3xl font-extrabold text-white tabular-nums">
                ১০ সেকেন্ড
              </p>
              <p className="mt-1 text-[11px] text-emerald-100">এই পেজেই আনলক হবে</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
