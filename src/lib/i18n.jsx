// UI translations. The UI language follows the language selected in the header (bn / en).
// To add a string: add the same key to BOTH objects. To add a language: add a new object + a header option.
import React, { createContext, useContext } from 'react';
import { PRO } from './i18n-pro.js';

export const STR = {
  bn: {
    'name.bn': 'বাংলা', 'name.en': 'ইংরেজি',
    'w.typing': 'টাইপিং', 'w.keys': 'কীবোর্ড', 'w.result': 'ফলাফল', 'w.custom': 'নিজের টেক্সট', 'w.saved': 'সেভ করা তালিকা', 'w.hist': 'সাম্প্রতিক ১০টি টেস্ট',
    'c.title': 'শিরোনাম (ঐচ্ছিক)', 'c.save': 'তালিকায় সেভ করুন', 'c.saved': 'সেভ হয়েছে ✓', 'c.list': 'সেভ করা অনুচ্ছেদ ({n})', 'c.nolist': 'এখনো কিছু সেভ করা হয়নি। উপরে টেক্সট পেস্ট করে “তালিকায় সেভ করুন” চাপুন।',
    'c.practice': 'টাইপ করুন', 'c.delete': 'মুছুন', 'c.sure': 'নিশ্চিত?', 'c.chars': '{n} অক্ষর', 'c.best': 'সেরা {w} WPM', 'c.runs': '{n} বার', 'c.open': 'টেক্সট ও সেভ তালিকা',
    'h.avg': 'গড় Net WPM', 'h.avgg': 'গড় Gross WPM', 'h.avga': 'গড় নির্ভুলতা', 'h.avgm': 'গড় ভুল', 'h.best': 'সেরা WPM', 'h.passed': 'পাস', 'h.time': 'মোট টাইপ সময়', 'h.trend': 'Net WPM (পুরনো → নতুন)',
    'h.date': 'তারিখ', 'h.what': 'টেক্সট', 'h.net': 'Net', 'h.gross': 'Gross', 'h.acc': 'নির্ভুল', 'h.err': 'ভুল', 'h.t': 'সময়', 'h.res': 'ফল', 'h.none': 'এখনো কোনো টেস্ট হয়নি।', 'h.drill': 'ড্রিল',
    'w.totals': 'মোট পরিসংখ্যান', 't.note': 'শুধু সম্পূর্ণ শেষ করা টেস্ট গোনা হয় — মাঝপথে ছেড়ে দেওয়া, রিস্টার্ট করা বা সময় শেষ হয়ে যাওয়া টেস্ট গোনা হয় না।',
    't.tests': 'সম্পূর্ণ টেস্ট', 't.time': 'মোট টাইপের সময়', 't.chars': 'মোট অক্ষর', 't.words': '≈ {n} শব্দ', 't.avg': 'গড় Net WPM', 't.best': 'সেরা WPM', 't.acc': 'গড় নির্ভুলতা',
    't.passed': 'পাস', 't.bn': 'বাংলা টেস্ট', 't.en': 'ইংরেজি টেস্ট', 't.empty': 'এখনো কোনো টেস্ট সম্পূর্ণ করা হয়নি। একটি অনুচ্ছেদ শেষ পর্যন্ত টাইপ করলেই এখানে যোগ হবে।', 't.reset': 'মোট হিসাব রিসেট', 't.sure': 'নিশ্চিত? আবার চাপুন',
    'res.counted': 'সম্পূর্ণ শেষ হয়েছে — মোট পরিসংখ্যানে গোনা হয়েছে ✓', 'res.notcounted': 'সময় শেষ, অনুচ্ছেদ শেষ হয়নি — মোট পরিসংখ্যানে গোনা হয়নি', 'h.timeup': 'সময় শেষ',
    'g.text': 'টেক্সট', 'g.lang': 'ভাষা', 'g.time': 'সময়', 'g.target': 'টার্গেট',
    'set.title': 'সেটিং', 'set.theme': 'থিম', 'set.on': 'চালু', 'set.off': 'বন্ধ',
    'src.words': 'শব্দ', 'w.words': 'শব্দ অনুশীলন', 'wd.mode': 'ধরন', 'wd.bylen': 'শব্দের দৈর্ঘ্য', 'wd.common': 'সাধারণ শব্দ', 'wd.lens': 'অক্ষর সংখ্যা', 'wd.list': 'তালিকা', 'wd.top': 'শীর্ষ {n}',
    'wd.found': '{n}টি অনন্য শব্দ', 'wd.try': 'আবার চেষ্টা (শাফল)',
    'wd.rule.en': 'ইংরেজি: শুধু বর্ণ (অক্ষর) গোনা হয়।', 'wd.rule.bn': 'বাংলা: দৃশ্যমান অক্ষর-গুচ্ছ (গ্রাফিম ক্লাস্টার) গোনা হয় — কো = ১, আমি = ২।',
    'wd.tip': 'প্রতিটি শব্দ একবারই আসে, শব্দ ক্রম প্রতিবার শাফল হয়। সব শব্দ টাইপ হলে টেস্ট নিজে থেকে শেষ হয়। লম্বা তালিকার জন্য সময় “সময়সীমা নেই” রাখুন।',
    'wd.none.len': '{l} অক্ষরের কোনো শব্দ আপনার সেভ করা অনুচ্ছেদ ও বিল্ট-ইন অনুচ্ছেদে পাওয়া যায়নি। অন্য দৈর্ঘ্য বেছে নিন, অথবা কাস্টম ট্যাবে আরও অনুচ্ছেদ সেভ করুন।',
    'wd.hist.len': 'শব্দ · {l} অক্ষর', 'wd.hist.top': 'শব্দ · শীর্ষ {n}',
    'snd.title': 'কী সাউন্ড', 'snd.off': 'বন্ধ', 'snd.soft': 'সফট', 'snd.clicky': 'ক্লিকি', 'snd.keybr': 'Keybr', 'snd.monkeytype': 'Monkeytype', 'snd.typewriter': 'টাইপরাইটার',
    'snd.d.soft': 'নিচু যান্ত্রিক “থক”', 'snd.d.clicky': 'ধারালো কীবোর্ড ক্লিক', 'snd.d.keybr': 'ছোট টিক', 'snd.d.monkeytype': 'পপ', 'snd.d.typewriter': 'ঐতিহ্যবাহী ক্ল্যাক',
    'snd.err': 'ভুল কী-এর বাজ শুনুন', 'snd.note': 'ভুল কী চাপলে নিচু পিচের বাজ শোনা যায়।',
    'goal.title': 'দৈনিক লক্ষ্য (মিনিট)', 'goal.off': 'বন্ধ', 'goal.custom': 'কাস্টম',
    'w.goal': 'দৈনিক লক্ষ্য', 'dg.goal': 'লক্ষ্য (মিনিট)', 'dg.done': 'সম্পন্ন (মিনিট)', 'dg.left': 'বাকি (মিনিট)', 'dg.pct': 'সম্পূর্ণ', 'dg.reached': 'আজকের লক্ষ্য পূর্ণ ✓',
    'dg.note': 'শুধু সক্রিয় টাইপের সময় গোনা হয়; বিরতি গোনা হয় না। মধ্যরাতে (স্থানীয় সময়) আজকের হিসাব শূন্য থেকে শুরু হয়।',
    'w.daily': 'দৈনিক অনুশীলন', 'dp.today': 'আজকের অনুশীলন', 'dp.min': 'মিনিট', 'dp.nogoal': 'দৈনিক লক্ষ্য বন্ধ — শুধু অনুশীলনের সময় দেখানো হচ্ছে।', 'dp.days': 'লক্ষ্য পূরণের দিন',
    'dp.prev': 'আগের দিনগুলো', 'dp.none': 'আগের দিনের কোনো রেকর্ড এখনো নেই।', 'dp.day': 'দিন', 'dp.time': 'অনুশীলন', 'dp.goal': 'লক্ষ্য', 'dp.res': 'ফল', 'dp.met': 'পূর্ণ',
    'brand': 'লেখনী', 'brand.sub': 'বাংলা ও ইংরেজি টাইপিং টেস্ট',
    'src.sample': 'অনুচ্ছেদ', 'src.custom': 'কাস্টম', 'src.drill': 'ড্রিল',
    'time.60': '১ মিনিট', 'time.120': '২ মিনিট', 'time.180': '৩ মিনিট', 'time.300': '৫ মিনিট', 'time.600': '১০ মিনিট', 'time.0': 'সময়সীমা নেই',
    'target': 'টার্গেট', 'target.tip': 'পাস করার জন্য টার্গেট WPM',
    'kb': 'কীবোর্ড গাইড', 'theme': 'থিম: {v}', 'theme.auto': 'অটো', 'theme.light': 'লাইট', 'theme.dark': 'ডার্ক',
    'stat.left': 'সময় বাকি', 'stat.time': 'সময়', 'stat.acc': 'নির্ভুলতা', 'restart': 'রিস্টার্ট (Esc)',
    'hint.idle': 'টাইপ শুরু করলেই টাইমার চালু হবে', 'hint.bijoy': 'বাংলা অক্ষরে বিজয় লেআউট জোর করে প্রযোজ্য — OS কীবোর্ড ভাষা যা-ই হোক',
    'hint.run': 'Backspace মুছে ফেলে · Ctrl+Backspace শব্দ মোছে · Esc রিস্টার্ট',
    'next.passage': 'পরের অনুচ্ছেদ', 'new.words': 'নতুন শব্দ', 'edit.text': 'টেক্সট বদলান',
    'empty': 'উপরের বাক্সে টেক্সট পেস্ট করে “টেস্টে ব্যবহার করুন” চাপুন।',
    'res.pass': 'পাস ✓', 'res.fail': 'টার্গেটের নিচে', 'res.sub': '{lang} · টার্গেট {target} WPM · Net WPM = সঠিক অক্ষর ÷ ৫ ÷ মিনিট',
    'res.net': 'Net WPM', 'res.gross': 'Gross WPM', 'res.acc': 'নির্ভুলতা', 'res.mist': 'মোট ভুল কী', 'res.unc': 'অসংশোধিত ভুল', 'res.time': 'সময়',
    'res.retry': 'আবার চেষ্টা', 'res.new': 'নতুন টেক্সট',
    'c.label': 'বাংলা, English বা মিশ্র অনুচ্ছেদ পেস্ট করুন (বাংলা অংশ বিজয় লেআউটে টাইপ করতে হবে)',
    'c.ph': 'এখানে আপনার অনুচ্ছেদ পেস্ট করুন…', 'c.apply': 'টেস্টে ব্যবহার করুন', 'c.cancel': 'বাতিল',
    'h.clear': 'ইতিহাস মুছুন', 'h.pass': 'পাস',
    'lv.label': 'কী সেট', 'lv.home': 'হোম রো', 'lv.top': 'টপ রো', 'lv.bot': 'বটম রো', 'lv.shift': 'শিফট / ক্যাপিটাল', 'lv.all': 'সব অক্ষর',
    'foot': 'ফিজিক্যাল কীবোর্ড দরকার · CapsLock বন্ধ রাখুন · Net WPM = সঠিক অক্ষর ÷ ৫ ÷ মিনিট',
  },
  en: {
    'name.bn': 'Bangla', 'name.en': 'English',
    'w.typing': 'TYPING', 'w.keys': 'KEYBOARD', 'w.result': 'RESULT', 'w.custom': 'YOUR TEXT', 'w.saved': 'SAVED LIST', 'w.hist': 'LAST 10 TESTS',
    'c.title': 'Title (optional)', 'c.save': 'Save to list', 'c.saved': 'Saved ✓', 'c.list': 'Saved passages ({n})', 'c.nolist': 'Nothing saved yet. Paste a text above and press “Save to list”.',
    'c.practice': 'Practice', 'c.delete': 'Delete', 'c.sure': 'Sure?', 'c.chars': '{n} chars', 'c.best': 'Best {w} WPM', 'c.runs': '{n} runs', 'c.open': 'Texts & saved list',
    'h.avg': 'Avg Net WPM', 'h.avgg': 'Avg Gross WPM', 'h.avga': 'Avg accuracy', 'h.avgm': 'Avg mistakes', 'h.best': 'Best WPM', 'h.passed': 'Passed', 'h.time': 'Total typing time', 'h.trend': 'Net WPM (oldest → newest)',
    'h.date': 'Date', 'h.what': 'Text', 'h.net': 'Net', 'h.gross': 'Gross', 'h.acc': 'Acc', 'h.err': 'Err', 'h.t': 'Time', 'h.res': 'Result', 'h.none': 'No tests yet.', 'h.drill': 'Drill',
    'w.totals': 'TOTALS', 't.note': 'Only fully finished tests are counted. Restarted, abandoned or timed-out (half-finished) tests are not.',
    't.tests': 'Finished tests', 't.time': 'Total time typed', 't.chars': 'Characters typed', 't.words': '≈ {n} words', 't.avg': 'Avg Net WPM', 't.best': 'Best WPM', 't.acc': 'Avg accuracy',
    't.passed': 'Passed', 't.bn': 'Bangla tests', 't.en': 'English tests', 't.empty': 'No finished test yet. Type a passage all the way to the end and it will be added here.', 't.reset': 'Reset totals', 't.sure': 'Sure? Press again',
    'res.counted': 'Finished the whole text — counted in your totals ✓', 'res.notcounted': 'Time ran out before the end — NOT counted in your totals', 'h.timeup': 'Time up',
    'g.text': 'Text', 'g.lang': 'Language', 'g.time': 'Time', 'g.target': 'Target',
    'set.title': 'Settings', 'set.theme': 'Theme', 'set.on': 'On', 'set.off': 'Off',
    'src.words': 'Words', 'w.words': 'WORD PRACTICE', 'wd.mode': 'Mode', 'wd.bylen': 'Word length', 'wd.common': 'Common words', 'wd.lens': 'Letters', 'wd.list': 'List', 'wd.top': 'Top {n}',
    'wd.found': '{n} unique words', 'wd.try': 'Try again (shuffle)',
    'wd.rule.en': 'English: alphabetic letters are counted.', 'wd.rule.bn': 'Bangla: visible grapheme clusters are counted — কো = 1, আমি = 2.',
    'wd.tip': 'Every word appears once and the order is reshuffled each time. The test finishes by itself when all words are typed. Choose “No limit” for long lists.',
    'wd.none.len': 'No {l}-letter words were found in your saved paragraphs and the built-in passages. Pick another length, or save more paragraphs in the Custom tab.',
    'wd.hist.len': 'Words · {l} letters', 'wd.hist.top': 'Words · Top {n}',
    'snd.title': 'Key sound', 'snd.off': 'Off', 'snd.soft': 'Soft', 'snd.clicky': 'Clicky', 'snd.keybr': 'Keybr', 'snd.monkeytype': 'Monkeytype', 'snd.typewriter': 'Typewriter',
    'snd.d.soft': 'Low mechanical thock', 'snd.d.clicky': 'Sharp keyboard click', 'snd.d.keybr': 'Short tick', 'snd.d.monkeytype': 'Pop', 'snd.d.typewriter': 'Traditional clack',
    'snd.err': 'Hear the error buzz', 'snd.note': 'A wrong key plays a lower-pitched buzz.',
    'goal.title': 'Daily goal (minutes)', 'goal.off': 'Off', 'goal.custom': 'Custom',
    'w.goal': 'DAILY GOAL', 'dg.goal': 'Goal (min)', 'dg.done': 'Done (min)', 'dg.left': 'Left (min)', 'dg.pct': 'Complete', 'dg.reached': 'Today’s goal reached ✓',
    'dg.note': 'Only active typing time counts — idle pauses do not. Today’s progress restarts at local midnight.',
    'w.daily': 'DAILY PRACTICE', 'dp.today': 'Today’s practice', 'dp.min': 'min', 'dp.nogoal': 'Daily goal is off — showing practice time only.', 'dp.days': 'Goal days',
    'dp.prev': 'Previous days', 'dp.none': 'No previous days recorded yet.', 'dp.day': 'Day', 'dp.time': 'Practice', 'dp.goal': 'Goal', 'dp.res': 'Result', 'dp.met': 'Met',
    'brand': 'Lekhoni', 'brand.sub': 'Bangla (Bijoy) & English typing test',
    'src.sample': 'Passage', 'src.custom': 'Custom', 'src.drill': 'Drill',
    'time.60': '1 min', 'time.120': '2 min', 'time.180': '3 min', 'time.300': '5 min', 'time.600': '10 min', 'time.0': 'No limit',
    'target': 'Target', 'target.tip': 'Target WPM needed to pass',
    'kb': 'Keyboard guide', 'theme': 'Theme: {v}', 'theme.auto': 'Auto', 'theme.light': 'Light', 'theme.dark': 'Dark',
    'stat.left': 'Time left', 'stat.time': 'Time', 'stat.acc': 'Accuracy', 'restart': 'Restart (Esc)',
    'hint.idle': 'The timer starts when you press the first key', 'hint.bijoy': 'Bangla characters always use the Bijoy layout, whatever your OS keyboard language is',
    'hint.run': 'Backspace deletes · Ctrl+Backspace deletes a word · Esc restarts',
    'next.passage': 'Next passage', 'new.words': 'New words', 'edit.text': 'Edit text',
    'empty': 'Paste your text in the box above, then press “Use this text”.',
    'res.pass': 'Passed ✓', 'res.fail': 'Below target', 'res.sub': '{lang} · Target {target} WPM · Net WPM = correct characters ÷ 5 ÷ minutes',
    'res.net': 'Net WPM', 'res.gross': 'Gross WPM', 'res.acc': 'Accuracy', 'res.mist': 'Mistyped keys', 'res.unc': 'Uncorrected errors', 'res.time': 'Time',
    'res.retry': 'Try again', 'res.new': 'New text',
    'c.label': 'Paste a Bangla, English or mixed passage (Bangla parts are typed on the Bijoy layout)',
    'c.ph': 'Paste your passage here…', 'c.apply': 'Use this text', 'c.cancel': 'Cancel',
    'h.clear': 'Clear history', 'h.pass': 'Pass',
    'lv.label': 'Key set', 'lv.home': 'Home row', 'lv.top': 'Top row', 'lv.bot': 'Bottom row', 'lv.shift': 'Shift / Capitals', 'lv.all': 'All letters',
    'foot': 'A physical keyboard is required · Keep CapsLock off · Net WPM = correct characters ÷ 5 ÷ minutes',
  },
};
Object.assign(STR.bn, PRO.bn); Object.assign(STR.en, PRO.en);

export const APP_TITLE = { bn: 'লেখনী — টাইপিং টেস্ট', en: 'Lekhoni — Typing Test' };
export const LANG_NAME = { bn: 'বাংলা', en: 'English' };

export const makeT = (lang) => (key, vars) => {
  let s = (STR[lang] && STR[lang][key]) || STR.en[key] || key;
  if (vars) for (const k of Object.keys(vars)) s = s.replace('{' + k + '}', vars[k]);
  return s;
};

const Ctx = createContext('bn');
export const I18nProvider = ({ lang, children }) => <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
export const useT = () => makeT(useContext(Ctx));
