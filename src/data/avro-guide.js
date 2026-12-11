// Cheat-sheet shown in the Guide page. Every entry is verified against the Avro engine by `npm run check:avro`.
export const AV_VOWELS = [   // [roman, independent (word start), sign after ক]
  ['o', 'অ', '—'], ['a', 'আ', 'া'], ['i', 'ই', 'ি'], ['I', 'ঈ', 'ী'], ['u', 'উ', 'ু'], ['U', 'ঊ', 'ূ'], ['e', 'এ', 'ে'], ['OI', 'ঐ', 'ৈ'], ['O', 'ও', 'ো'], ['OU', 'ঔ', 'ৌ'], ['rri', 'ঋ', 'ৃ'],
];
export const AV_CONS = [     // [roman, Bangla]
  ['k', 'ক'], ['kh', 'খ'], ['g', 'গ'], ['gh', 'ঘ'], ['Ng', 'ঙ'], ['c', 'চ'], ['ch', 'ছ'], ['j', 'জ'], ['jh', 'ঝ'], ['NG', 'ঞ'], ['T', 'ট'], ['Th', 'ঠ'], ['D', 'ড'], ['Dh', 'ঢ'], ['N', 'ণ'],
  ['t', 'ত'], ['th', 'থ'], ['d', 'দ'], ['dh', 'ধ'], ['n', 'ন'], ['p', 'প'], ['ph', 'ফ'], ['f', 'ফ'], ['b', 'ব'], ['bh', 'ভ'], ['v', 'ভ'], ['m', 'ম'], ['z', 'য'], ['r', 'র'], ['l', 'ল'],
  ['sh', 'শ'], ['S', 'শ'], ['Sh', 'ষ'], ['s', 'স'], ['h', 'হ'], ['R', 'ড়'], ['Rh', 'ঢ়'], ['ng', 'ং'], [':', 'ঃ'], ['^', 'ঁ'], ['t``', 'ৎ'],
];
export const AV_SPECIAL = [  // [roman, Bangla]
  ['kkh', 'ক্ষ'], ['gg', 'জ্ঞ'], ['kt', 'ক্ত'], ['ky', 'ক্য'], ['sw', 'স্ব'], ['rrk', 'র্ক'], ['kot', 'কত'], ['k`t', 'কত'], ['$', '৳'], ['.', '।'], ['123', '১২৩'],
];
export const AV_WORDS = [    // [roman, Bangla]
  ['ami', 'আমি'], ['bangladesh', 'বাংলাদেশ'], ['shikkha', 'শিক্ষা'], ['dhorrmo', 'ধর্ম'], ['sworrgo', 'স্বর্গ'], ['prem', 'প্রেম'], ['bondhu', 'বন্ধু'], ['kkhoma', 'ক্ষমা'], ['jonmo', 'জন্ম'], ['sOnar', 'সোনার'],
];
