import type { FaithBranch, FaithTheme } from '../domain/faithTypes';

/**
 * Les 77 branches de la foi, dans l'ordre d'al-Bayhaqī (Shuʿab al-Īmān),
 * d'après la liste fournie par l'utilisateur. Le regroupement en quatre thèmes
 * est un choix de présentation de l'application, pas celui d'al-Bayhaqī.
 *
 * `scope` :
 * - 'personnel'  : évaluable par chacun ;
 * - 'collectif'  : relève de la communauté ou d'une autorité légitime, non évalué par défaut ;
 * - 'historique' : concerne une situation qui n'existe plus (l'esclavage), non évalué.
 */
export const FAITH_THEMES: { id: FaithTheme; label: string; range: string }[] = [
  { id: 'croyance', label: 'Croyance et science', range: '1 à 19' },
  { id: 'adoration', label: 'Actes d’adoration', range: '20 à 31' },
  { id: 'conduite', label: 'Conduite personnelle', range: '32 à 48' },
  { id: 'societe', label: 'Vie avec les autres', range: '49 à 77' },
];

export const FAITH_BRANCHES: FaithBranch[] = [
  // ---------------- Croyance et science (1-19) ----------------
  {
    n: 1,
    title: 'La foi en Allah',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire qu’Allah existe, qu’Il est Unique, sans associé, dans Son être, Ses attributs et Ses actes, et que Lui seul mérite l’adoration. C’est la racine de toutes les autres branches.',
    reflection: 'Ma croyance en l’unicité d’Allah guide-t-elle réellement mes choix et mes peurs ?',
    reference: 'Coran 2:285 ; 112 ; hadith de Jibrīl (Muslim 8)',
  },
  {
    n: 2,
    title: 'La foi en les envoyés d’Allah',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire en tous les prophètes et messagers envoyés par Allah, sans faire de distinction entre eux, et croire que Muḥammad ﷺ est le dernier d’entre eux.',
    reflection: 'Est-ce que je connais la vie des prophètes et est-ce que je les respecte tous ?',
    reference: 'Coran 2:285 ; 33:40 ; Muslim 8',
  },
  {
    n: 3,
    title: 'La foi aux anges',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire en l’existence des anges, créatures d’Allah qui Lui obéissent, dont certains enregistrent nos actes. Cette foi rend attentif à ce que l’on dit et fait.',
    reflection: 'Le fait que mes actes soient inscrits me rend-il plus attentif ?',
    reference: 'Coran 2:285 ; 82:10-12 ; Muslim 8',
  },
  {
    n: 4,
    title: 'La foi dans le Coran et les livres précédents',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire que le Coran est la parole d’Allah, préservée, et qu’Allah a révélé des livres avant lui (la Torah, les Psaumes, l’Évangile, les feuillets d’Abraham).',
    reflection: 'Est-ce que je traite le Coran comme une parole qui s’adresse à moi aujourd’hui ?',
    reference: 'Coran 4:136 ; 15:9',
  },
  {
    n: 5,
    title: 'La foi au destin, bon ou mauvais',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire qu’Allah connaît, a écrit, veut et crée toute chose, le bien comme ce qui nous paraît mauvais, tout en sachant que l’homme est responsable de ses actes.',
    reflection: 'Face à une épreuve, est-ce que j’accepte le décret tout en agissant de mon mieux ?',
    reference: 'Coran 54:49 ; 57:22 ; Muslim 8',
  },
  {
    n: 6,
    title: 'La foi dans le Jour dernier',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire au Jour où les hommes rendront compte de leurs actes. Cette foi donne son poids à chaque action de la vie présente.',
    reflection: 'Est-ce que je pense au Jour dernier quand je décide de ce que je vais faire ?',
    reference: 'Coran 2:177 ; Muslim 8',
  },
  {
    n: 7,
    title: 'La foi dans la résurrection',
    theme: 'croyance',
    scope: 'personnel',
    explanation: 'Croire qu’Allah fera revivre les morts et les fera sortir de leurs tombes.',
    reflection: 'La certitude de la résurrection change-t-elle mon rapport à la mort et au temps ?',
    reference: 'Coran 22:7 ; 64:7',
  },
  {
    n: 8,
    title: 'La foi dans le rassemblement',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire que tous les hommes seront rassemblés devant Allah pour le jugement, sans qu’aucun ne soit oublié.',
    reflection: 'Est-ce que je me prépare à me tenir devant Allah ?',
    reference: 'Coran 18:47-48',
  },
  {
    n: 9,
    title: 'La foi que le Paradis est la demeure des croyants',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Croire que le Paradis est la demeure des croyants et l’Enfer celle des mécréants, et que les deux existent réellement.',
    reflection: 'Le désir du Paradis et la crainte de l’Enfer me poussent-ils à agir ?',
    reference: 'Coran 3:133 ; 2:24',
  },
  {
    n: 10,
    title: 'L’amour d’Allah',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Aimer Allah plus que tout. Cet amour se prouve par le fait de suivre Son Messager ﷺ.',
    reflection: 'Est-ce que je préfère ce qu’Allah aime à ce que mon âme désire ?',
    reference: 'Coran 2:165 ; 3:31',
  },
  {
    n: 11,
    title: 'La crainte d’Allah',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Craindre Allah de façon à s’éloigner de ce qu’Il interdit, sans tomber dans le désespoir.',
    reflection: 'La crainte d’Allah m’arrête-t-elle au moment de commettre une faute ?',
    reference: 'Coran 3:175 ; 55:46',
  },
  {
    n: 12,
    title: 'L’espérance en Allah',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Espérer la miséricorde et le pardon d’Allah, en accompagnant cet espoir d’actes. Crainte et espoir vont ensemble.',
    reflection: 'Après une faute, est-ce que je reviens vers Allah au lieu de désespérer ?',
    reference: 'Coran 39:53 ; 2:218',
  },
  {
    n: 13,
    title: 'La confiance en Allah (tawakkul)',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'S’en remettre à Allah pour le résultat, après avoir pris les moyens permis.',
    reflection: 'Est-ce que je prends les moyens, puis je laisse l’inquiétude à Allah ?',
    reference: 'Coran 65:3 ; 3:159',
  },
  {
    n: 14,
    title: 'L’amour du Prophète ﷺ',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Aimer le Prophète ﷺ plus que ses parents, ses enfants et tous les hommes, et le montrer en suivant sa Sunna.',
    reflection: 'Est-ce que je connais sa vie et est-ce que je suis sa Sunna au quotidien ?',
    reference: 'Bukhārī 15 ; Muslim 44',
  },
  {
    n: 15,
    title: 'Le respect et l’honneur dus au Prophète ﷺ',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Révérer le Prophète ﷺ, l’honorer, prier sur lui quand on le mentionne et respecter sa parole.',
    reflection: 'Est-ce que je prie sur lui quand son nom est mentionné ?',
    reference: 'Coran 48:9 ; 49:2 ; 33:56',
  },
  {
    n: 16,
    title: 'L’attachement à la foi',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Tenir à sa foi au point de détester revenir à la mécréance autant que d’être jeté dans le feu. C’est l’une des trois choses qui font goûter la douceur de la foi.',
    reflection: 'Est-ce que ma foi est ce que j’ai de plus précieux ?',
    reference: 'Bukhārī 16 ; Muslim 43',
  },
  {
    n: 17,
    title: 'La recherche de la science',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Apprendre la science religieuse, à commencer par la connaissance d’Allah et ce qui est obligatoire pour chacun (purification, prière, jeûne).',
    reflection: 'Est-ce que j’étudie régulièrement, même un peu chaque jour ?',
    reference: 'Coran 20:114 ; Muslim 2699',
  },
  {
    n: 18,
    title: 'La diffusion de la science',
    theme: 'croyance',
    scope: 'personnel',
    explanation: 'Transmettre ce que l’on a appris, avec exactitude, même s’il ne s’agit que d’un verset.',
    reflection: 'Est-ce que je partage ce que j’apprends, sans parler de ce que je ne sais pas ?',
    reference: 'Bukhārī 3461',
  },
  {
    n: 19,
    title: 'Honorer le Coran',
    theme: 'croyance',
    scope: 'personnel',
    explanation:
      'Reconnaître la grandeur du Coran : l’apprendre, le réciter, le méditer et le traiter avec respect.',
    reflection: 'Est-ce que je lis et médite le Coran régulièrement ?',
    reference: 'Coran 59:21 ; Bukhārī 5027',
  },

  // ---------------- Actes d'adoration (20-31) ----------------
  {
    n: 20,
    title: 'Les purifications',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Se purifier correctement (ablutions, grand lavage, propreté du corps, des vêtements et du lieu), car la purification est la clé de la prière.',
    reflection: 'Est-ce que je connais et respecte les règles des ablutions ?',
    reference: 'Coran 5:6 ; Muslim 223',
  },
  {
    n: 21,
    title: 'Les cinq prières obligatoires',
    theme: 'adoration',
    scope: 'personnel',
    explanation: 'Accomplir les cinq prières, à leur heure, avec leurs conditions et le recueillement.',
    reflection: 'Est-ce que je prie les cinq prières, toutes, à leur heure ?',
    reference: 'Coran 2:43 ; Bukhārī 8 ; Muslim 16',
  },
  {
    n: 22,
    title: 'L’aumône légale (zakāt)',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Verser la zakāt quand ses biens atteignent le seuil (niṣāb) et qu’une année lunaire est passée, aux catégories fixées par le Coran.',
    reflection: 'Ai-je calculé et versé la zakāt de mes biens, si j’y suis soumis ?',
    reference: 'Coran 2:43 ; 9:60 ; Bukhārī 8',
  },
  {
    n: 23,
    title: 'Le jeûne',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Jeûner le mois de Ramaḍān, rattraper les jours dus, et jeûner des jours surérogatoires selon la Sunna.',
    reflection: 'Ai-je jeûné Ramaḍān et rattrapé les jours que je dois ?',
    reference: 'Coran 2:183-185',
  },
  {
    n: 24,
    title: 'La retraite à la mosquée (iʿtikāf)',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Se retirer à la mosquée pour l’adoration, en particulier dans les dix dernières nuits de Ramaḍān, comme le faisait le Prophète ﷺ.',
    reflection: 'Ai-je déjà fait, ou prévu de faire, une retraite à la mosquée ?',
    reference: 'Coran 2:187 ; Bukhārī 2026',
  },
  {
    n: 25,
    title: 'Le pèlerinage',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Accomplir le pèlerinage à La Mecque une fois dans sa vie pour celui qui en a la capacité physique et financière.',
    reflection: 'Si j’en ai les moyens, ai-je accompli ou planifié le pèlerinage ?',
    reference: 'Coran 3:97 ; Bukhārī 8',
  },
  {
    n: 26,
    title: 'Le combat dans la voie d’Allah (jihād)',
    theme: 'adoration',
    scope: 'collectif',
    explanation:
      'Le combat armé ne relève pas de l’individu : il obéit à des conditions et à des règles strictes (autorité légitime, défense, interdiction de transgresser). Le hadith appelle aussi « mujāhid » celui qui lutte contre son âme dans l’obéissance à Allah.',
    reflection: 'Est-ce que je lutte contre mon âme pour obéir à Allah ?',
    reference: 'Coran 2:190 ; Tirmidhī 1621',
  },
  {
    n: 27,
    title: 'La garde des frontières (ribāṭ)',
    theme: 'adoration',
    scope: 'collectif',
    explanation:
      'Garder les frontières des musulmans relève de la communauté. Le Prophète ﷺ a aussi appelé « ribāṭ » le fait d’attendre la prière après la prière.',
    reflection: 'Est-ce que j’attends la prière suivante, le cœur attaché à la mosquée ?',
    reference: 'Coran 3:200 ; Muslim 251',
  },
  {
    n: 28,
    title: 'La fermeté face à l’ennemi',
    theme: 'adoration',
    scope: 'collectif',
    explanation:
      'Ne pas fuir le champ de bataille lors d’un combat légitime. Cette branche concerne une situation de guerre et n’est pas évaluée individuellement.',
    reflection: 'Non évaluée : situation collective.',
    reference: 'Coran 8:15-16 ; 8:45',
  },
  {
    n: 29,
    title: 'Le versement du cinquième du butin',
    theme: 'adoration',
    scope: 'collectif',
    explanation:
      'Remettre le cinquième du butin de guerre à ceux qui y ont droit selon le Coran. Cette branche relève de l’autorité et n’est pas évaluée individuellement.',
    reflection: 'Non évaluée : situation collective.',
    reference: 'Coran 8:41',
  },
  {
    n: 30,
    title: 'L’affranchissement des esclaves',
    theme: 'adoration',
    scope: 'historique',
    explanation:
      'L’islam a fait de l’affranchissement un acte méritoire et une expiation de plusieurs fautes. L’esclavage étant aboli, cette branche n’est pas évaluée.',
    reflection: 'Non évaluée : situation historique.',
    reference: 'Coran 90:11-13',
  },
  {
    n: 31,
    title: 'Les expiations (kaffārāt)',
    theme: 'adoration',
    scope: 'personnel',
    explanation:
      'Acquitter les expiations prévues par le Coran et la Sunna : pour un serment rompu, pour le ẓihār, pour un homicide involontaire et pour un rapport conjugal en journée de Ramaḍān.',
    reflection: 'Si j’ai rompu un serment ou commis une faute qui l’exige, ai-je fait l’expiation ?',
    reference: 'Coran 5:89 ; 58:3-4 ; 4:92 ; Bukhārī 1936',
  },

  // ---------------- Conduite personnelle (32-48) ----------------
  {
    n: 32,
    title: 'Le respect des engagements',
    theme: 'conduite',
    scope: 'personnel',
    explanation: 'Tenir ses promesses, ses contrats et ses engagements envers Allah et envers les gens.',
    reflection: 'Est-ce que je tiens mes promesses et respecte mes rendez-vous ?',
    reference: 'Coran 5:1 ; 17:34',
  },
  {
    n: 33,
    title: 'La reconnaissance des bienfaits d’Allah',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Prendre conscience de la multitude des bienfaits d’Allah et L’en remercier par le cœur, la langue et les actes.',
    reflection: 'Est-ce que je remercie Allah chaque jour pour des bienfaits précis ?',
    reference: 'Coran 14:7 ; 14:34',
  },
  {
    n: 34,
    title: 'La préservation de la langue',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Garder sa langue de ce qui ne sert à rien et de ce qui est interdit (médisance, mensonge, calomnie) : dire du bien ou se taire.',
    reflection: 'Est-ce que je me tais quand je n’ai rien de bon à dire ?',
    reference: 'Bukhārī 6018 ; Muslim 47',
  },
  {
    n: 35,
    title: 'La restitution des dépôts',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Rendre ce qui nous a été confié (biens, secrets, responsabilités) à ceux à qui il appartient.',
    reflection: 'Est-ce que je rends ce que l’on m’a prêté et garde les secrets confiés ?',
    reference: 'Coran 4:58',
  },
  {
    n: 36,
    title: 'L’interdiction du meurtre',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Respecter la vie humaine, dont la violation est l’un des plus grands péchés, et s’abstenir de toute violence injuste.',
    reflection: 'Est-ce que je m’abstiens de toute violence et de ce qui y mène ?',
    reference: 'Coran 5:32 ; 17:33',
  },
  {
    n: 37,
    title: 'La chasteté',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Préserver sa chasteté, baisser le regard et s’éloigner de ce qui mène à la fornication.',
    reflection: 'Est-ce que je garde mon regard, y compris sur les écrans ?',
    reference: 'Coran 17:32 ; 24:30-31',
  },
  {
    n: 38,
    title: 'Le respect des biens d’autrui',
    theme: 'conduite',
    scope: 'personnel',
    explanation: 'Ne pas prendre le bien d’autrui : ni vol, ni fraude, ni appropriation injuste.',
    reflection: 'Est-ce que tout ce que je possède a été acquis de façon licite ?',
    reference: 'Coran 2:188 ; 5:38',
  },
  {
    n: 39,
    title: 'Le scrupule en matière de nourriture',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Veiller à ce que sa nourriture et ses revenus soient licites, car Allah n’accepte que ce qui est bon.',
    reflection: 'Est-ce que je vérifie la licéité de ce que je mange et de ce que je gagne ?',
    reference: 'Coran 2:168 ; Muslim 1015',
  },
  {
    n: 40,
    title: 'L’interdiction de certains vêtements et ustensiles',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'S’abstenir de ce que la Sunna interdit, comme la soie et l’or pour les hommes, et boire ou manger dans des récipients d’or ou d’argent.',
    reflection: 'Est-ce que je respecte ces interdits dans ma tenue et mes ustensiles ?',
    reference: 'Bukhārī et Muslim (hadith de Ḥudhayfa)',
  },
  {
    n: 41,
    title: 'L’abandon des jeux et divertissements interdits',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'S’abstenir des jeux de hasard et des divertissements contraires à la religion, et ne pas perdre son temps dans ce qui détourne d’Allah.',
    reflection: 'Mes loisirs m’éloignent-ils de la prière ou de mes devoirs ?',
    reference: 'Coran 5:90-91',
  },
  {
    n: 42,
    title: 'La modération dans les dépenses',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Dépenser avec mesure, sans avarice ni gaspillage, et ne pas consommer les biens des autres injustement.',
    reflection: 'Est-ce que je dépense sans gaspiller ni être avare ?',
    reference: 'Coran 25:67 ; 17:29 ; 2:188',
  },
  {
    n: 43,
    title: 'L’abandon de la rancune et de l’envie',
    theme: 'conduite',
    scope: 'personnel',
    explanation: 'Purifier son cœur de la rancune, de l’envie et de la haine envers les autres.',
    reflection: 'Y a-t-il quelqu’un envers qui je garde de la rancune ou de l’envie ?',
    reference: 'Bukhārī 6065 ; Muslim 2559',
  },
  {
    n: 44,
    title: 'Le respect de l’honneur des gens',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Ne pas porter atteinte à l’honneur des gens : ni moquerie, ni surnom blessant, ni médisance, ni espionnage.',
    reflection: 'Est-ce que je parle des absents comme je voudrais qu’on parle de moi ?',
    reference: 'Coran 49:11-12',
  },
  {
    n: 45,
    title: 'La sincérité envers Allah',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Accomplir ses actes pour Allah seul, et abandonner l’ostentation et la recherche du regard des gens.',
    reflection: 'Est-ce que j’agis de la même façon quand personne ne me voit ?',
    reference: 'Coran 98:5 ; Muslim 2985',
  },
  {
    n: 46,
    title: 'Se réjouir du bien, s’attrister du mal',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Être heureux de ses bonnes actions et attristé par ses mauvaises : c’est un signe de la foi.',
    reflection: 'Une faute me pèse-t-elle, et une bonne action me réjouit-elle ?',
    reference: 'Tirmidhī 2165',
  },
  {
    n: 47,
    title: 'Le repentir de chaque péché',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Se repentir de chaque faute : cesser, regretter, décider de ne pas y revenir, et rendre les droits des gens.',
    reflection: 'Est-ce que je me repens sans attendre après chaque faute ?',
    reference: 'Coran 66:8 ; 24:31',
  },
  {
    n: 48,
    title: 'Les sacrifices (offrandes)',
    theme: 'conduite',
    scope: 'personnel',
    explanation:
      'Offrir les sacrifices prévus par la religion, comme celui de l’Aïd al-Aḍḥā et celui de la naissance (ʿaqīqa), pour Allah seul.',
    reflection: 'Si j’en ai les moyens, est-ce que j’accomplis le sacrifice de l’Aïd ?',
    reference: 'Coran 108:2 ; 22:36-37',
  },

  // ---------------- Vie avec les autres (49-77) ----------------
  {
    n: 49,
    title: 'L’obéissance aux détenteurs de l’autorité',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Obéir aux autorités légitimes dans ce qui est bien ; il n’y a pas d’obéissance dans la désobéissance à Allah.',
    reflection: 'Est-ce que je respecte les règles justes de mon pays et de mon travail ?',
    reference: 'Coran 4:59 ; Bukhārī 7257 ; Muslim 1840',
  },
  {
    n: 50,
    title: 'L’attachement à la communauté',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Rester attaché à la communauté des croyants et éviter la division.',
    reflection: 'Est-ce que j’évite les disputes et les divisions entre musulmans ?',
    reference: 'Coran 3:103',
  },
  {
    n: 51,
    title: 'La justice',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Juger et trancher avec justice, même contre soi-même ou ses proches.',
    reflection: 'Est-ce que je suis juste, même envers ceux que je n’aime pas ?',
    reference: 'Coran 4:58 ; 5:8',
  },
  {
    n: 52,
    title: 'Ordonner le bien et interdire le mal',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Encourager le bien et s’opposer au mal selon ses moyens : par la main, sinon par la parole, sinon par le cœur.',
    reflection: 'Est-ce que je conseille avec douceur quand je vois un mal ?',
    reference: 'Coran 3:104 ; Muslim 49',
  },
  {
    n: 53,
    title: 'L’entraide dans la piété',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'S’entraider dans le bien et la piété, et non dans le péché et la transgression.',
    reflection: 'Est-ce que j’aide les autres à faire le bien ?',
    reference: 'Coran 5:2',
  },
  {
    n: 54,
    title: 'La pudeur (al-ḥayāʾ)',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'La pudeur retient de ce qui est laid et pousse à ce qui est beau ; le Prophète ﷺ l’a nommée comme une branche de la foi.',
    reflection: 'La pudeur m’empêche-t-elle de faire ou de dire ce qui est indécent ?',
    reference: 'Muslim 35 ; Bukhārī 9',
  },
  {
    n: 55,
    title: 'La bonté envers les parents',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Être bon envers ses parents, leur parler avec douceur, les servir et prier pour eux, de leur vivant et après leur mort.',
    reflection: 'Est-ce que je parle à mes parents avec douceur et prends de leurs nouvelles ?',
    reference: 'Coran 17:23-24',
  },
  {
    n: 56,
    title: 'Les liens de parenté',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Entretenir les liens avec sa famille, même avec ceux qui les rompent.',
    reflection: 'Y a-t-il un proche avec qui j’ai rompu le contact ?',
    reference: 'Coran 4:1 ; Bukhārī 5986 ; Bukhārī 5991',
  },
  {
    n: 57,
    title: 'Le bon caractère',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Avoir un bon caractère : maîtriser sa colère, pardonner, être doux et humble avec les gens.',
    reflection: 'Est-ce que je maîtrise ma colère et reste humble ?',
    reference: 'Coran 3:134 ; Bukhārī 6116 ; Muslim 2588',
  },
  {
    n: 58,
    title: 'La bonté envers ceux qui nous servent',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Bien traiter ceux qui sont sous notre responsabilité : « ce sont vos frères », a dit le Prophète ﷺ. Aujourd’hui, cela s’applique notamment aux personnes qui travaillent pour nous.',
    reflection: 'Est-ce que je traite avec respect et justice ceux qui travaillent pour moi ?',
    reference: 'Bukhārī 30',
  },
  {
    n: 59,
    title: 'Les devoirs du serviteur envers son maître',
    theme: 'societe',
    scope: 'historique',
    explanation:
      'Cette branche concerne les devoirs de l’esclave envers son maître dans la société de l’époque. L’esclavage étant aboli, elle n’est pas évaluée.',
    reflection: 'Non évaluée : situation historique.',
    reference: 'al-Bayhaqī, Shuʿab al-Īmān',
  },
  {
    n: 60,
    title: 'Les droits des enfants et de l’épouse',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Assurer les droits de sa famille : bonne compagnie, entretien, éducation religieuse et protection.',
    reflection: 'Est-ce que je suis bon et présent avec ma famille ?',
    reference: 'Coran 4:19 ; 66:6 ; Tirmidhī 3895',
  },
  {
    n: 61,
    title: 'L’affection envers les croyants',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Se rapprocher des croyants, les aimer et leur témoigner de l’affection : ils sont comme un seul corps.',
    reflection: 'Est-ce que je me soucie de mes frères et sœurs en religion ?',
    reference: 'Coran 49:10 ; Bukhārī 6011 ; Muslim 2586',
  },
  {
    n: 62,
    title: 'Répondre aux salutations',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Rendre le salut de façon égale ou meilleure, et répandre le salam.',
    reflection: 'Est-ce que je salue et réponds aux salutations ?',
    reference: 'Coran 4:86',
  },
  {
    n: 63,
    title: 'La visite du malade',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Rendre visite au malade, l’un des droits du musulman sur son frère.',
    reflection: 'Ai-je rendu visite à un malade récemment ?',
    reference: 'Bukhārī 1240 ; Muslim 2162',
  },
  {
    n: 64,
    title: 'La prière funéraire',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Prier sur le défunt et suivre son convoi, autre droit du musulman sur son frère.',
    reflection: 'Est-ce que je participe aux prières funéraires quand je le peux ?',
    reference: 'Bukhārī 1240 ; Muslim 945',
  },
  {
    n: 65,
    title: 'Répondre à celui qui éternue',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Quand celui qui éternue dit « al-ḥamdu li-Llāh », lui répondre « yarḥamuka-Llāh » (qu’Allah te fasse miséricorde).',
    reflection: 'Est-ce que je connais et pratique cette Sunna ?',
    reference: 'Bukhārī 6224',
  },
  {
    n: 66,
    title: 'S’éloigner des corrupteurs',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Ne pas s’asseoir là où l’on se moque de la religion et ne pas participer à la corruption des autres, tout en restant juste avec eux.',
    reflection: 'Est-ce que je quitte les assemblées où l’on se moque de la religion ?',
    reference: 'Coran 6:68 ; 4:140',
  },
  {
    n: 67,
    title: 'Honorer le voisin',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Honorer son voisin, ne pas lui nuire et prendre soin de lui.',
    reflection: 'Est-ce que mon voisin est à l’abri de ma nuisance ?',
    reference: 'Bukhārī 6019 ; Muslim 47',
  },
  {
    n: 68,
    title: 'Honorer l’invité',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Bien accueillir son invité et l’honorer.',
    reflection: 'Est-ce que j’accueille mes invités avec générosité ?',
    reference: 'Muslim 47',
  },
  {
    n: 69,
    title: 'Couvrir les fautes des autres',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Ne pas divulguer les fautes des gens : celui qui couvre un musulman, Allah le couvrira.',
    reflection: 'Est-ce que je garde pour moi les fautes des autres au lieu de les répandre ?',
    reference: 'Muslim 2699',
  },
  {
    n: 70,
    title: 'Le détachement et la réduction des espoirs',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Se détacher du bas monde et ne pas se perdre dans de longs espoirs : être dans ce monde comme un étranger ou un voyageur.',
    reflection: 'Est-ce que je vis en me rappelant que ce monde est un passage ?',
    reference: 'Bukhārī 6416',
  },
  {
    n: 71,
    title: 'La patience',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Patienter dans les épreuves, dans l’obéissance à Allah et face aux désirs de l’âme.',
    reflection: 'Est-ce que je supporte les épreuves sans me plaindre d’Allah ?',
    reference: 'Coran 2:155-157 ; 39:10',
  },
  {
    n: 72,
    title: 'La jalousie légitime (ghayra)',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Avoir une jalousie saine pour l’honneur de sa famille et pour les limites d’Allah, et rejeter les comportements qui banalisent la familiarité inconvenante entre hommes et femmes.',
    reflection: 'Est-ce que je protège l’honneur de ma famille, sans excès ni soupçon ?',
    reference: 'Bukhārī 5223 ; Coran 24:30-31',
  },
  {
    n: 73,
    title: 'Se détourner des propos vains',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Se détourner des paroles inutiles et futiles.',
    reflection: 'Est-ce que je passe beaucoup de temps en discussions inutiles ?',
    reference: 'Coran 23:3 ; 28:55',
  },
  {
    n: 74,
    title: 'La générosité',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Donner de ce que l’on aime, avec largesse et sans attendre de retour.',
    reflection: 'Est-ce que je donne régulièrement, même un peu ?',
    reference: 'Coran 2:261 ; 3:92',
  },
  {
    n: 75,
    title: 'La miséricorde envers les jeunes, le respect des aînés',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Être doux avec les enfants et respecter les personnes âgées : « n’est pas des nôtres » celui qui ne le fait pas.',
    reflection: 'Est-ce que je suis patient avec les enfants et respectueux des aînés ?',
    reference: 'Tirmidhī (ṣaḥīḥ selon al-Albānī)',
  },
  {
    n: 76,
    title: 'La réconciliation entre les gens',
    theme: 'societe',
    scope: 'personnel',
    explanation: 'Réconcilier ceux qui sont en conflit, ce qui fait partie des meilleures œuvres.',
    reflection: 'Ai-je aidé à réconcilier des personnes fâchées ?',
    reference: 'Coran 49:10 ; 4:114',
  },
  {
    n: 77,
    title: 'Aimer pour son frère ce que l’on aime pour soi',
    theme: 'societe',
    scope: 'personnel',
    explanation:
      'Aucun de vous ne croit vraiment tant qu’il n’aime pas pour son frère ce qu’il aime pour lui-même.',
    reflection: 'Est-ce que je me réjouis du bien qui arrive aux autres ?',
    reference: 'Bukhārī 13 ; Muslim 45',
  },
];
