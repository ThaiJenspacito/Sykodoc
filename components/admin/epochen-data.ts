export type EpochIconKey =
  | 'landmark'
  | 'cog'
  | 'palette'
  | 'coins'
  | 'book'
  | 'crown'
  | 'telescope'
  | 'flame'
  | 'swords'
  | 'wheat';

export interface EpochDimension {
  id: number;
  name: string;
  iconKey: EpochIconKey;
  desc: string;
  epochs: [string, string, string, string, string];
}

export const EPOCH_DIMENSIONS: EpochDimension[] = [
  {
    id: 1,
    name: 'Gesellschaft & Standessystem',
    iconKey: 'landmark',
    desc: 'Soziale Hierarchien, Feudalordnung, Kastenwesen & Gleichberechtigung',
    epochs: [
      'Ur- & Frühantike Aristokratie',
      'Mittelalterliche Ständegesellschaft',
      'Renaissance & Bürgertum',
      'Aufklärungs-Egalitarismus',
      'Moderne Pluralitätsformen',
    ],
  },
  {
    id: 2,
    name: 'Technologischer Wandel',
    iconKey: 'cog',
    desc: 'Von der Mechanik über Dampf- & Elektronik bis zur künstlichen Intelligenz',
    epochs: [
      'Hebel-, Rad- & Aquädukt-Epoche',
      'Mühlen, Wasserkraft & Kompass',
      'Buchdruck & Navigationswerkzeuge',
      'Industrielle Dampf- & Webstühle',
      'Silizium, Vernetzung & Quanten',
    ],
  },
  {
    id: 3,
    name: 'Kunst, Ästhetik & Literatur',
    iconKey: 'palette',
    desc: 'Formensprachen, bildende Kunst, Epos, Romantik und Abstraktion',
    epochs: [
      'Griechisch-Römische Klassik',
      'Sakrale Gotik & Ikonen',
      'Zentralperspektive & Hochrenaissance',
      'Klassizismus & Empfindsamkeit',
      'Avantgarde & Digitale Medien',
    ],
  },
  {
    id: 4,
    name: 'Wirtschafts- & Geldsysteme',
    iconKey: 'coins',
    desc: 'Tauschhandel, Goldmünzen, Merkantilismus, Kapitalismus und Krypto-Ökonomie',
    epochs: [
      'Waren- & Münztausch der Antike',
      'Gildensystem & Fernhandelsmesse',
      'Frühkapitalistische Handelshäuser',
      'Industriekapital & Freihandel',
      'Globalisierte Digitalmärkte',
    ],
  },
  {
    id: 5,
    name: 'Philosophie & Erkenntnistheorie',
    iconKey: 'book',
    desc: 'Vorsokratiker, Scholastik, Empirismus, Rationalismus und Postmoderne',
    epochs: [
      'Sokratischer Dialog & Stoizismus',
      'Scholastische Synthese',
      'Cartesischer Rationalismus',
      'Kants Kritizismus & Humanismus',
      'Konstruktivismus & Kognition',
    ],
  },
  {
    id: 6,
    name: 'Politische Systeme & Macht',
    iconKey: 'crown',
    desc: 'Polis-Demokratie, Monarchie, Absolutismus, Republik und Netzdemokratie',
    epochs: [
      'Attische Polis & Römisches Imperium',
      'Lehnswesen & Gottesgnadentum',
      'Absolutistischer Fürstenstaat',
      'Konstitutionelle Demokratien',
      'Transnationale Föderationen',
    ],
  },
  {
    id: 7,
    name: 'Wissenschaftl. Paradigmen',
    iconKey: 'telescope',
    desc: 'Naturphilosophie, Alchemie, Newtonsche Physik, Relativitätstheorie',
    epochs: [
      'Aristotelische Naturlehre',
      'Arabische Medizin & Alchemie',
      'Kopernikanische Wende',
      'Thermodynamik & Evolution',
      'Relativität & Quantenfeldtheorie',
    ],
  },
  {
    id: 8,
    name: 'Religion, Spiritualität & Glaube',
    iconKey: 'flame',
    desc: 'Polytheismus, Weltreligionen, Säkularisierung und neue Sinnsuche',
    epochs: [
      'Olympischer Mythos & Tempelkult',
      'Mönchtum & Schisma-Epochen',
      'Reformation & Religionskriege',
      'Deismus & Säkularisierung',
      'Synkretismus & säkularer Humanismus',
    ],
  },
  {
    id: 9,
    name: 'Konflikte, Grenzen & Krieg',
    iconKey: 'swords',
    desc: 'Phalanx, Belagerungskunst, Linientaktik, Grabenkrieg und Cyberkrieg',
    epochs: [
      'Legionen & Seeschlachten',
      'Ritterheere & Festungskunst',
      'Söldnerheere & Pulverwaffen',
      'Volksheere & industrialisierter Krieg',
      'Hybride Konflikte & Abschreckung',
    ],
  },
  {
    id: 10,
    name: 'Alltag, Ernährung & Hygiene',
    iconKey: 'wheat',
    desc: 'Lebensstandard, Behausung, Epidemien, Medizin und Lebensstil',
    epochs: [
      'Thermen, Forum & Getreideration',
      'Subsistenz & Pest-Wellen',
      'Kolonialwaren & neue Gewürze',
      'Kanalisation, Impfung & Fabrikalltag',
      'Überfluss, Langlebigkeit & Wellbeing',
    ],
  },
];

export const TOTAL_EPOCH_CHECKPOINTS = EPOCH_DIMENSIONS.length * 5;
