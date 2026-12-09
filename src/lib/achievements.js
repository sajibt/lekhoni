// Achievements: pure definitions. `ctx` = { totals, days, hist, exams, streak }.  Names/descriptions in both UI languages.
const best = (t, l) => (t[l] && t[l].best) || 0;
export const ACH = [
  { id: 'first', icon: '✦', n: { bn: 'প্রথম পদক্ষেপ', en: 'First Steps' }, d: { bn: 'প্রথম টেস্ট সম্পূর্ণ করুন', en: 'Finish your first test' }, test: (c) => c.totals.tests >= 1 },
  { id: 't10', icon: '◆', n: { bn: 'নিয়মিত', en: 'Getting Serious' }, d: { bn: '১০টি টেস্ট শেষ করুন', en: 'Finish 10 tests' }, test: (c) => c.totals.tests >= 10 },
  { id: 't50', icon: '▲', n: { bn: 'নিবেদিত', en: 'Dedicated' }, d: { bn: '৫০টি টেস্ট শেষ করুন', en: 'Finish 50 tests' }, test: (c) => c.totals.tests >= 50 },
  { id: 't100', icon: '♛', n: { bn: 'শতক', en: 'Centurion' }, d: { bn: '১০০টি টেস্ট শেষ করুন', en: 'Finish 100 tests' }, test: (c) => c.totals.tests >= 100 },
  { id: 'bn20', icon: 'ক', n: { bn: 'বাংলা ২০', en: 'Bangla 20' }, d: { bn: 'বাংলায় ২০ Net WPM', en: '20 Net WPM in Bangla' }, test: (c) => best(c.totals, 'bn') >= 20 },
  { id: 'bn30', icon: 'খ', n: { bn: 'বাংলা ৩০', en: 'Bangla 30' }, d: { bn: 'বাংলায় ৩০ Net WPM', en: '30 Net WPM in Bangla' }, test: (c) => best(c.totals, 'bn') >= 30 },
  { id: 'en30', icon: 'A', n: { bn: 'ইংরেজি ৩০', en: 'English 30' }, d: { bn: 'ইংরেজিতে ৩০ Net WPM', en: '30 Net WPM in English' }, test: (c) => best(c.totals, 'en') >= 30 },
  { id: 'en40', icon: 'B', n: { bn: 'ইংরেজি ৪০', en: 'English 40' }, d: { bn: 'ইংরেজিতে ৪০ Net WPM', en: '40 Net WPM in English' }, test: (c) => best(c.totals, 'en') >= 40 },
  { id: 'sharp', icon: '◎', n: { bn: 'নিখুঁত', en: 'Sharpshooter' }, d: { bn: '১০০% নির্ভুলতায় (কমপক্ষে ১০০ অক্ষর) টেস্ট শেষ', en: 'Finish a test with 100% accuracy (100+ characters)' }, test: (c) => c.hist.some((h) => h.completed !== false && h.acc === 100 && (h.chars || 0) >= 100) },
  { id: 'both', icon: '⇄', n: { bn: 'দ্বিভাষিক', en: 'Bilingual' }, d: { bn: 'বাংলা ও ইংরেজি দুটিতেই টেস্ট শেষ', en: 'Finish tests in both Bangla and English' }, test: (c) => c.totals.bn.n > 0 && c.totals.en.n > 0 },
  { id: 'words', icon: '⌘', n: { bn: 'শব্দশিল্পী', en: 'Word Smith' }, d: { bn: 'শব্দ অনুশীলন সম্পূর্ণ করুন', en: 'Complete a Words test' }, test: (c) => c.hist.some((h) => h.mode === 'words' && h.completed) },
  { id: 'goal', icon: '⚑', n: { bn: 'লক্ষ্যভেদী', en: 'Goal Getter' }, d: { bn: 'একদিনের দৈনিক লক্ষ্য পূরণ করুন', en: 'Reach a daily goal' }, test: (c) => Object.values(c.days).some((d) => d.goal > 0 && d.ms >= d.goal * 60000) },
  { id: 's3', icon: '☀', n: { bn: '৩ দিনের ধারা', en: '3-Day Streak' }, d: { bn: 'টানা ৩ দিন অনুশীলন', en: 'Practise 3 days in a row' }, test: (c) => c.streak.longest >= 3 },
  { id: 's7', icon: '☼', n: { bn: 'সাপ্তাহিক ধারা', en: 'Week Streak' }, d: { bn: 'টানা ৭ দিন অনুশীলন', en: 'Practise 7 days in a row' }, test: (c) => c.streak.longest >= 7 },
  { id: 's30', icon: '✺', n: { bn: 'মাসব্যাপী ধারা', en: 'Month Streak' }, d: { bn: 'টানা ৩০ দিন অনুশীলন', en: 'Practise 30 days in a row' }, test: (c) => c.streak.longest >= 30 },
  { id: 'hour', icon: '◷', n: { bn: 'ম্যারাথন', en: 'Marathon' }, d: { bn: 'একদিনে ৬০ মিনিট অনুশীলন', en: '60 minutes of practice in one day' }, test: (c) => Object.values(c.days).some((d) => d.ms >= 3600000) },
  { id: 'ten', icon: '∞', n: { bn: '১০ ঘণ্টা', en: 'Ten Hours' }, d: { bn: 'মোট ১০ ঘণ্টা টাইপ (সম্পূর্ণ টেস্ট)', en: '10 hours typed in finished tests' }, test: (c) => c.totals.secs >= 36000 },
  { id: 'exam', icon: '✓', n: { bn: 'পরীক্ষা-প্রস্তুত', en: 'Exam Ready' }, d: { bn: 'একটি মক পরীক্ষায় উত্তীর্ণ হোন', en: 'Pass a mock exam' }, test: (c) => c.exams.some((e) => e.pass) },
];
export const unlockedNow = (ctx, have) => ACH.filter((a) => !have[a.id] && a.test(ctx));
