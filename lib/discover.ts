/**
 * Educational reading suggestions, not treatment recommendations.
 * Astrology is symbolic and never bypasses safety screening.
 */
export const signs = [
  { id: 'aries', name: 'Aries', symbol: '♈', element: 'Fire' },
  { id: 'taurus', name: 'Taurus', symbol: '♉', element: 'Earth' },
  { id: 'gemini', name: 'Gemini', symbol: '♊', element: 'Air' },
  { id: 'cancer', name: 'Cancer', symbol: '♋', element: 'Water' },
  { id: 'leo', name: 'Leo', symbol: '♌', element: 'Fire' },
  { id: 'virgo', name: 'Virgo', symbol: '♍', element: 'Earth' },
  { id: 'libra', name: 'Libra', symbol: '♎', element: 'Air' },
  { id: 'scorpio', name: 'Scorpio', symbol: '♏', element: 'Water' },
  { id: 'sagittarius', name: 'Sagittarius', symbol: '♐', element: 'Fire' },
  { id: 'capricorn', name: 'Capricorn', symbol: '♑', element: 'Earth' },
  { id: 'aquarius', name: 'Aquarius', symbol: '♒', element: 'Air' },
  { id: 'pisces', name: 'Pisces', symbol: '♓', element: 'Water' },
] as const

type Element = typeof signs[number]['element']
export const elementLenses: Record<Element, { theme: string; reflection: string; motif: string }> = {
  Fire: { theme: 'Vitality & intention', reflection: 'Reflect on where you want to direct your energy, and where a pause might feel restorative.', motif: 'Ginger' },
  Earth: { theme: 'Grounding & steadiness', reflection: 'Notice the daily routines, connections and environments that make you feel grounded.', motif: 'Jujube' },
  Air: { theme: 'Curiosity & clarity', reflection: 'Make space for a few quiet moments to notice your thoughts without having to act on them.', motif: 'Chinese mint' },
  Water: { theme: 'Rest & reflection', reflection: 'Consider which small acts of care make room for your feelings and help you feel supported.', motif: 'Rose' },
}

export const constitutions = [
  { id: 'unknown', name: 'Not sure / just exploring', description: 'No constitution assumed.' },
  { id: 'balanced', name: 'Balanced (gentleness)', description: 'A traditional description of relative balance.' },
  { id: 'qi-deficient', name: 'Qi deficiency', description: 'The traditional concept of diminished qi.' },
  { id: 'yang-deficient', name: 'Yang deficiency', description: 'A traditional framework associated with cold tendencies.' },
  { id: 'yin-deficient', name: 'Yin deficiency', description: 'A traditional framework associated with dryness and heat tendencies.' },
  { id: 'phlegm-damp', name: 'Phlegm-dampness', description: 'A traditional concept related to dampness and heaviness.' },
  { id: 'damp-heat', name: 'Damp-heat', description: 'A traditional framework combining dampness and heat.' },
  { id: 'blood-stasis', name: 'Blood stasis', description: 'A traditional concept; not the same as a diagnosed circulation disorder.' },
  { id: 'qi-stagnation', name: 'Qi stagnation', description: 'A traditional concept of constrained qi.' },
  { id: 'special', name: 'Special constitution', description: 'A traditional framework for particular sensitivities.' },
] as const

export const concerns = [
  { id: 'digestion', name: 'Digestive discomfort' },
  { id: 'nausea', name: 'Occasional nausea' },
  { id: 'rest', name: 'Difficulty winding down' },
  { id: 'stress', name: 'Everyday stress' },
  { id: 'fatigue', name: 'Low energy' },
  { id: 'warmth', name: 'Feeling unusually warm' },
  { id: 'cold', name: 'Feeling unusually cold' },
  { id: 'other', name: 'Other or ongoing symptoms' },
] as const

export type Profile = {
  sunSign: string
  constitution: string
  concerns: string[]
}
export const emptyProfile: Profile = { sunSign: '', constitution: 'unknown', concerns: [] }

export const sources = {
  tcm: 'https://www.nccih.nih.gov/health/traditional-chinese-medicine-what-you-need-to-know/',
  constitution: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8324335/',
  astrology: 'https://link.springer.com/article/10.1007/s00048-020-00242-y',
  interactions: 'https://www.nccih.nih.gov/health/providers/digest/herb-drug-interactions-science',
  emergencies: 'https://medlineplus.gov/ency/article/001927.htm',
}

type Herb = {
  id: string; name: string; chinese: string; latin: string; nature: string; part: string;
  tradition: string; evidence: string; cautions: string;
  topics: readonly string[]; constitutions: readonly string[];
  references: readonly { label: string; url: string }[]
}

export const herbs: readonly Herb[] = [
  {
    id: 'ginger', name: 'Ginger', chinese: '生姜 · Shēng jiāng', latin: 'Zingiber officinale',
    nature: 'Warm · pungent', part: 'Fresh rhizome',
    tradition: 'Chinese materia medica describes fresh ginger as warming and traditionally discusses it in relation to cold patterns and nausea.',
    evidence: 'Human research has examined ginger supplements for nausea, especially during pregnancy. Findings vary by cause and preparation; this does not establish that ginger tea treats nausea.',
    cautions: 'May cause heartburn or digestive irritation. Discuss interactions with a clinician, particularly if using blood thinners. Pregnancy needs individual advice.',
    topics: ['digestion', 'nausea', 'cold'], constitutions: ['yang-deficient'],
    references: [{ label: 'Chinese materia medica · HKBU', url: 'https://sys01.lib.hkbu.edu.hk/cmed/mpid/detail.php?herb_id=D00510&lang=eng' }, { label: 'Evidence & safety · NIH NCCIH', url: 'https://www.nccih.nih.gov/health/ginger' }],
  },
  {
    id: 'mint', name: 'Chinese mint', chinese: '薄荷 · Bò hé', latin: 'Mentha haplocalyx',
    nature: 'Cool · aromatic', part: 'Aerial parts',
    tradition: 'Bò hé is discussed in Chinese herbal texts as a cooling, aromatic herb in traditional heat-related frameworks.',
    evidence: 'This is not the same botanical or preparation as peppermint oil. Evidence for peppermint oil cannot be assumed to apply to Chinese mint or mint leaf.',
    cautions: 'Mint products can worsen reflux. Do not ingest essential oils or use them around infants. Ask a pharmacist about interactions and the exact species.',
    topics: ['warmth', 'digestion'], constitutions: ['yin-deficient', 'damp-heat'],
    references: [{ label: 'Chinese herbal medicine text', url: 'https://www.sciencedirect.com/book/monograph/9780702031335/chinese-herbal-medicines' }, { label: 'Related peppermint evidence · NIH NCCIH', url: 'https://www.nccih.nih.gov/health/peppermint-oil' }],
  },
  {
    id: 'jujube', name: 'Jujube', chinese: '大棗 · Dà zǎo', latin: 'Ziziphus jujuba',
    nature: 'Warm · sweet', part: 'Dried fruit',
    tradition: 'The dried fruit is a traditional food and materia medica ingredient classified as sweet and warm, associated with qi and nourishment.',
    evidence: 'The historical description does not establish an effect on fatigue, mood or sleep. Fruit is distinct from sour jujube seed and multi-herb formulas.',
    cautions: 'Concentrated products have uncertain safety and interactions. Allergies are possible. Ask a clinician about suitability before medicinal use.',
    topics: ['fatigue', 'rest'], constitutions: ['qi-deficient', 'yang-deficient', 'balanced'],
    references: [{ label: 'Chinese materia medica · HKBU', url: 'https://sys01.lib.hkbu.edu.hk/cmed/mmid/detail.php?lang=eng&pid=B00171' }, { label: 'Herbal safety · NIH NCCIH', url: sources.tcm }],
  },
  {
    id: 'rose', name: 'Rose', chinese: '玫瑰花 · Méi guī huā', latin: 'Rosa rugosa',
    nature: 'Warm · floral', part: 'Flower buds',
    tradition: 'Traditional Chinese materia medica describes rose buds as aromatic, mildly bitter and warm, within its historical qi-constraint framework.',
    evidence: 'Traditional use does not demonstrate that rose treats anxiety, stress or digestive symptoms. Evidence for medicinal use is limited.',
    cautions: 'Avoid non-food-grade or pesticide-treated flowers. Allergy and interaction risks are not fully characterized.',
    topics: ['stress', 'digestion'], constitutions: ['qi-stagnation', 'balanced'],
    references: [{ label: 'Chinese materia medica · HKBU', url: 'https://sys01.lib.hkbu.edu.hk/cmed/mmid/detail.php?pid=B00309' }, { label: 'Herbal safety · NIH NCCIH', url: sources.tcm }],
  },
  {
    id: 'chrysanthemum', name: 'Chrysanthemum', chinese: '菊花 · Jú huā', latin: 'Chrysanthemum morifolium',
    nature: 'Cool · floral', part: 'Flowers',
    tradition: 'Jú huā belongs to a cooling category in Chinese herbal traditions.',
    evidence: 'Human studies are insufficient to establish benefit for the traditional uses. It is not a treatment for fever or other illness.',
    cautions: 'Avoid with ragweed allergy or immunosuppressant medicines; other drug interactions and allergic reactions are possible.',
    topics: ['warmth'], constitutions: ['damp-heat', 'yin-deficient'],
    references: [{ label: 'Chinese herbal medicine text', url: 'https://www.sciencedirect.com/book/monograph/9780702031335/chinese-herbal-medicines' }, { label: 'Safety & evidence · Memorial Sloan Kettering', url: 'https://www.mskcc.org/cancer-care/integrative-medicine/herbs/chrysanthemum' }],
  },
  {
    id: 'chamomile', name: 'Chamomile', chinese: 'Comparative Western botanical', latin: 'Matricaria chamomilla',
    nature: 'Floral · aromatic', part: 'Flowers',
    tradition: 'Chamomile has a long history in European and other herbal traditions. It is included here as a comparative botanical, not assigned a Chinese constitution.',
    evidence: 'Some preliminary studies concern anxiety; reliable evidence for insomnia or many other conditions is insufficient.',
    cautions: 'Avoid if allergic to ragweed or related plants. Potential interactions include sedatives and warfarin. Safety during pregnancy is uncertain.',
    topics: ['rest', 'stress'], constitutions: [],
    references: [{ label: 'Evidence & safety · NIH NCCIH', url: 'https://www.nccih.nih.gov/health/chamomile' }],
  },
]

export function validateProfile(value: unknown): Profile | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const obj = value as Record<string, unknown>
  if (typeof obj.sunSign !== 'string' || (obj.sunSign !== '' && !signs.some(s => s.id === obj.sunSign))) return null
  if (typeof obj.constitution !== 'string' || !constitutions.some(c => c.id === obj.constitution)) return null
  if (!Array.isArray(obj.concerns) || obj.concerns.length > concerns.length ||
      !obj.concerns.every(c => typeof c === 'string' && concerns.some(item => item.id === c))) return null
  return { sunSign: obj.sunSign, constitution: obj.constitution, concerns: [...new Set(obj.concerns as string[])] }
}

export type Safety = 'unanswered' | 'clear' | 'review' | 'urgent'

/** Select reading topics only when the reader has completed the safety check. */
export function exploreHerbs(profile: Profile, safety: Safety) {
  if (safety !== 'clear' || profile.constitution === 'special' || profile.concerns.includes('other')) return []
  const lens = signs.find(sign => sign.id === profile.sunSign)
  const motif = lens ? elementLenses[lens.element].motif : undefined
  return herbs.map(herb => {
    const topicMatch = concerns.filter(c => profile.concerns.includes(c.id) && herb.topics.includes(c.id)).map(c => c.name)
    const constitutionMatch = herb.constitutions.includes(profile.constitution)
    return { herb, topicMatch, constitutionMatch, score: topicMatch.length * 3 + Number(constitutionMatch) * 2 }
  }).filter(match => match.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.herb.name === motif) - Number(a.herb.name === motif))
    .slice(0, 4)
}
