const paths = {
  Peitoral: 'peitoral',
  Costas: 'costas',
  Ombros: 'ombros',
  'Bíceps': null,
  'Tríceps': 'triceps',
  'Antebraços': 'antebracos',
  'Quadríceps': 'quadriceps',
  'Posteriores de coxa': 'posteriores-de-coxa',
  'Glúteos': 'gluteos',
  Panturrilhas: 'panturrilhas',
  'Abdômen': 'abdomen',
  Outros: 'outros',
} as const

export const muscleNames = Object.keys(paths) as (keyof typeof paths)[]

export function expectMuscleIcon(element: JQuery<HTMLElement>, muscle: keyof typeof paths) {
  const svg = element.find('svg').first()
  expect(svg).to.have.length(1)
  for (const [attribute, value] of Object.entries({
    viewBox: '0 0 24 24', width: '24', height: '24', fill: 'none',
    stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round',
    'stroke-linejoin': 'round', 'aria-hidden': 'true',
  })) {
    expect(svg).to.have.attr(attribute, value)
  }
  if (muscle === 'Bíceps') {
    expect(svg).to.have.class('lucide-biceps-flexed')
  } else {
    expect(svg.find('use').attr('href')).to.match(new RegExp(`/icons/muscle/${paths[muscle]}\\.svg$`))
  }
}
