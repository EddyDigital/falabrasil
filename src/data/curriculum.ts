import { CURRICULUM_PART_1 } from './curriculumPart1';
import { CURRICULUM_PART_2 } from './curriculumPart2';
import type { CurriculumModule } from '../types';

export const CURRICULUM_MODULES: CurriculumModule[] = [
  ...CURRICULUM_PART_1,
  ...CURRICULUM_PART_2,
];

export const CURRICULUM_PHASES = [
  {
    phase: 1 as const,
    titlePt: 'Fase 1: Sobrevivência e Fundamentos',
    titleDarijaLat: 'L-Mar7ala 1: L-Asasiyat w s-Sawt',
    cefr: 'A1',
    description: 'Sons do Brasil, apresentações, ser/estar, números, supermercado e feira.',
  },
  {
    phase: 2 as const,
    titlePt: 'Fase 2: Vida Diária e Burocracia no Brasil',
    titleDarijaLat: 'L-Mar7ala 2: L-7ayat l-Yawmiya w l-Idara',
    cefr: 'A1–A2',
    description: 'Moradia, transporte, saúde no SUS/UPA, CPF, banco, Pix e Polícia Federal.',
  },
  {
    phase: 3 as const,
    titlePt: 'Fase 3: Histórias, Gramática e Cultura',
    titleDarijaLat: 'L-Mar7ala 3: L-Madi, L-Mostaqbal w T-Taqafa',
    cefr: 'A2',
    description: 'Passado perfeito/imperfeito, futuro natural, preposições, MEI e as 5 regiões.',
  },
  {
    phase: 4 as const,
    titlePt: 'Fase 4: Domínio do Exame MEC',
    titleDarijaLat: 'L-Mar7ala 4: Itqan Imti7an MEC',
    cefr: 'A2–B1',
    description: 'Estratégias de leitura oficial, escrita estruturada e entrevista oral de naturalização.',
  },
];
