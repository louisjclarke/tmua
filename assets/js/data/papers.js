// Official TMUA past papers. PDFs are linked from UAT-UK's own server, never rehosted.
// Answer keys transcribed from the official UAT-UK answer-key PDFs (each read twice and cross-checked).
// Conversion tables: official raw-mark (out of 40) to 1.0–9.0 tables issued by Cambridge Assessment
// Admissions Testing for 2016–2022 and by Cambridge University Press & Assessment (FOI, Jan 2024) for 2023.
// Since October 2024 UAT-UK publishes no conversion table, so every converted score here is an estimate.

const S3 = 'https://uat-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads';

const t = (s) => s.split(' ').map(Number);

export const CONVERSIONS = {
  2016: t('1 1 1 1 1 1 1 1.6 2.1 2.6 3 3.4 3.8 4.2 4.5 4.8 5.2 5.5 5.8 6.1 6.4 6.7 7.1 7.4 7.7 8 8.3 8.7 9 9 9 9 9 9 9 9 9 9 9 9 9'),
  2017: t('1 1 1 1 1 1 1 1 1.5 1.9 2.2 2.6 3 3.3 3.6 3.9 4.2 4.5 4.8 5.1 5.4 5.6 5.9 6.2 6.5 6.8 7.1 7.4 7.7 8 8.4 8.8 9 9 9 9 9 9 9 9 9'),
  2018: t('1 1 1 1 1 1 1 1 1.5 1.9 2.3 2.6 3 3.3 3.6 3.9 4.2 4.5 4.8 5.1 5.4 5.6 5.9 6.2 6.5 6.8 7.1 7.4 7.7 8 8.4 8.8 9 9 9 9 9 9 9 9 9'),
  2019: t('1 1 1 1 1 1 1 1 1.5 1.9 2.3 2.6 3 3.3 3.6 3.9 4.2 4.5 4.8 5.1 5.4 5.7 5.9 6.2 6.5 6.6 6.7 6.8 7 7.1 7.2 7.4 7.5 7.7 7.9 8.1 8.3 8.6 9 9 9'),
  2020: t('1 1 1 1 1 1 1 1 1.4 1.8 2.2 2.6 2.9 3.3 3.6 3.9 4.2 4.5 4.8 5.1 5.3 5.6 5.9 6.2 6.5 6.6 6.7 6.8 7 7.1 7.2 7.4 7.5 7.7 7.8 8.1 8.3 8.6 9 9 9'),
  2021: t('1 1 1 1 1 1 1 1.1 1.5 1.9 2.3 2.6 3 3.3 3.6 3.9 4.2 4.5 4.8 5.1 5.4 5.6 5.9 6.2 6.5 6.6 6.7 6.8 7 7.1 7.2 7.4 7.5 7.7 7.9 8.1 8.3 8.6 9 9 9'),
  2022: t('1 1 1 1 1 1 1.2 1.6 2.1 2.5 2.9 3.2 3.6 3.9 4.2 4.5 4.8 5.1 5.4 5.7 5.9 6.2 6.5 6.6 6.7 6.8 6.9 7 7.1 7.2 7.4 7.5 7.6 7.8 8 8.1 8.4 8.6 9 9 9'),
  2023: t('1 1 1 1 1 1 1.5 1.9 2.4 2.8 3.2 3.5 3.9 4.2 4.5 4.8 5.1 5.4 5.7 6 6.2 6.5 6.6 6.7 6.8 6.9 7 7.1 7.2 7.3 7.4 7.6 7.7 7.8 8 8.2 8.4 8.6 9 9 9'),
};

const k = (s) => s.split('');

export const PAPERS = [
  {
    id: 'spec', year: 'Specimen', label: 'Early specimen', stage: 'learn', table: 2023,
    p1: `${S3}/2024/05/07141417/TMUA-early-specimen-paper-1.pdf`,
    p1w: `${S3}/2024/05/07141418/TMUA-early-specimen-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07141413/TMUA-early-specimen-paper-2.pdf`,
    p2w: `${S3}/2024/05/07141415/TMUA-early-specimen-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07141414/TMUA-early-specimen-paper-answer-keys.pdf`,
    a1: k('DDBEDDCFADEDCDAEDBDG'), a2: k('BBCAAFCCEEDACBEAEEBD'),
  },
  {
    id: '2016', year: '2016', label: '2016', stage: 'learn', table: 2016,
    p1: `${S3}/2024/05/07125112/TMUA-2016-paper-1.pdf`,
    p1w: `${S3}/2024/05/07125113/TMUA-2016-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07125102/TMUA-2016-paper-2.pdf`,
    p2w: `${S3}/2024/05/07125106/TMUA-2016-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07125113/TMUA-2016-answer-keys.pdf`,
    a1: k('HECBCCBFDEEECDCCDABD'), a2: k('ABDCCCCBDEDFEBDCHDFE'),
  },
  {
    id: '2017', year: '2017', label: '2017', stage: 'learn', table: 2017,
    p1: `${S3}/2024/05/07125230/TMUA-2017-paper-1.pdf`,
    p1w: `${S3}/2024/05/07125231/TMUA-2017-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07125224/TMUA-2017-paper-2.pdf`,
    p2w: `${S3}/2024/05/07125228/TMUA-2017-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07125232/TMUA-2017-answer-keys.pdf`,
    a1: k('CCABCBBAFEABCFBEDADE'), a2: k('AEGBBAEEDDBCBFDCFBEB'),
  },
  {
    id: '2018', year: '2018', label: '2018', stage: 'learn', table: 2018,
    p1: `${S3}/2024/05/07125407/TMUA-2018-paper-1.pdf`,
    p1w: `${S3}/2024/05/07125413/TMUA-2018-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07125404/TMUA-2018-paper-2.pdf`,
    p2w: `${S3}/2024/05/07125406/TMUA-2018-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07125413/TMUA-2018-answer-keys.pdf`,
    a1: k('DCEGDEADBECFCBEFABDE'), a2: k('CBFDACBDFBAFFEGFCCCB'),
  },
  {
    id: '2019', year: '2019', label: '2019', stage: 'learn', table: 2019,
    p1: `${S3}/2024/05/07140825/TMUA-2019-paper-1.pdf`,
    p1w: `${S3}/2024/05/07140826/TMUA-2019-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07140823/TMUA-2019-paper-2.pdf`,
    p2w: `${S3}/2024/05/07140824/TMUA-2019-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07140827/TMUA-2019-answer-keys.pdf`,
    a1: k('AAECECFEDFHCBBACCBCE'), a2: k('ECADBDBEDAAFDBBFDEEB'),
  },
  {
    id: '2020', year: '2020', label: '2020', stage: 'exam', table: 2020,
    p1: `${S3}/2024/05/07140953/TMUA-2020-paper-1.pdf`,
    p1w: `${S3}/2024/05/07140955/TMUA-2020-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07140951/TMUA-2020-paper-2.pdf`,
    p2w: `${S3}/2024/05/07140952/TMUA-2020-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07140956/TMUA-2020-answer-keys.pdf`,
    a1: k('CCBDACADCAEDFECCAAEC'), a2: k('EFCGAAHEFFGDDADDEGEC'),
  },
  {
    id: '2021', year: '2021', label: '2021', stage: 'exam', table: 2021,
    p1: `${S3}/2024/05/07141119/TMUA-2021-paper-1.pdf`,
    p1w: `${S3}/2024/05/07141121/TMUA-2021-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07141117/TMUA-2021-paper-2.pdf`,
    p2w: `${S3}/2024/05/07141118/TMUA-2021-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07141122/TMUA-2021-answer-keys.pdf`,
    a1: k('FFGBFDGACBAECBCBABBD'), a2: k('DECCBDBCCECBACBEFCFE'),
  },
  {
    id: '2022', year: '2022', label: '2022', stage: 'exam', table: 2022,
    p1: `${S3}/2024/05/07141241/TMUA-2022-paper-1.pdf`,
    p1w: `${S3}/2024/06/04105226/TMUA-2022-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/05/07141239/TMUA-2022-paper-2.pdf`,
    p2w: `${S3}/2024/06/04105227/TMUA-2022-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/05/07141242/TMUA-2022-answer-keys.pdf`,
    a1: k('CDFCHFEBECADADHBDBFB'), a2: k('BECBFCFCAGCFEDFDEEBE'),
  },
  {
    id: '2023', year: '2023', label: '2023', stage: 'exam', table: 2023,
    p1: `${S3}/2024/04/30144109/TMUA-2023-paper-1.pdf`,
    p1w: `${S3}/2024/06/04105227/TMUA-2023-paper-1-worked-answers.pdf`,
    p2: `${S3}/2024/04/30144111/TMUA-2023-paper-2.pdf`,
    p2w: `${S3}/2024/06/04105226/TMUA-2023-paper-2-worked-answers.pdf`,
    key: `${S3}/2024/04/30144123/TMUA-2023-answer-keys.pdf`,
    a1: k('FACCFEFBEBBFFAFEEEDF'), a2: k('HFCGAFEDDAGCCFBBFDHD'),
  },
];

export const OFFICIAL_LINKS = [
  { title: 'TMUA content specification', url: `${S3}/2024/05/03165619/TMUA_Content_Specification.pdf`, note: 'Every topic that can come up. Tick it off as you learn it.' },
  { title: 'Notes on Logic and Proof', url: `${S3}/2025/06/25160507/Notes_on_Logic_and_Proof_June2025.pdf`, note: 'The official guide to Paper 2. Read it alongside the logic units here.' },
  { title: 'Notes on Mathematics', url: `${S3}/2026/06/30103537/Notes_on_Mathematics_-for_TMUA_and_ESAT_M2.pdf`, note: 'Official notes on the Paper 1 content.' },
  { title: 'Pearson VUE practice tests', url: 'https://www.pearsonvue.com/us/en/uatuk.html', note: 'Specimen and practice tests in the real on-screen interface. Use a desktop computer.' },
  { title: 'Archive of past papers', url: 'https://esat-tmua.ac.uk/tmua-preparation-materials/', note: 'The official page every paper on this site is linked from.' },
  { title: 'TMUA test overview', url: 'https://esat-tmua.ac.uk/about-the-tests/tmua-test/', note: 'Format, booking and key dates from UAT-UK.' },
  { title: 'MEI free TMUA course', url: 'https://mei.org.uk/course/preparing-for-the-tmua-od/', note: 'Free online course for Year 13 students at state-funded schools.' },
];

export function paperById(id) { return PAPERS.find((p) => p.id === id); }

export function convert(tableYear, raw40) {
  const tab = CONVERSIONS[tableYear] || CONVERSIONS[2023];
  const r = Math.max(0, Math.min(40, Math.round(raw40)));
  return tab[r];
}
