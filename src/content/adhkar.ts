import type { Dhikr } from '../domain/types';
import { INVOCATIONS } from './invocations';

/**
 * Formules d'évocation tirées des recueils de hadiths, via « La Citadelle du
 * musulman » (al-Qaḥṭānī) et « al-Adhkār » (al-Nawawī). Les traductions sont
 * des traductions de sens. `toVerify` signale un texte arabe à contrôler sur
 * une édition imprimée.
 */
const BASE_ADHKAR: Dhikr[] = [
  // ---------------- Après la prière ----------------
  {
    id: 'istighfar-salam',
    category: 'apres-priere',
    title: 'Demande de pardon et salutation',
    arabic:
      'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا)، اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Astaghfiru-Llāh (×3). Allāhumma anta al-salām wa minka al-salām, tabārakta dhā al-jalāli wa al-ikrām.',
    translation:
      '« Je demande pardon à Allah (trois fois). Ô Allah, Tu es la Paix et de Toi vient la paix ; béni sois-Tu, ô Détenteur de la majesté et de la générosité. »',
    countLabel: '×3 puis ×1',
    reference: 'Muslim 591',
  },
  {
    id: 'tahlil-mulk',
    category: 'apres-priere',
    title: 'L’unicité et la souveraineté d’Allah',
    arabic:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ',
    transliteration:
      'Lā ilāha illā-Llāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd, wa huwa ʿalā kulli shayʾin qadīr. Allāhumma lā māniʿa li-mā aʿṭayt, wa lā muʿṭiya li-mā manaʿt, wa lā yanfaʿu dhā al-jaddi minka al-jadd.',
    translation:
      '« Nulle divinité sauf Allah, Seul, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose. Ô Allah, nul ne retient ce que Tu donnes, nul ne donne ce que Tu retiens, et la fortune du fortuné ne lui sert à rien auprès de Toi. »',
    reference: 'Bukhārī 844 ; Muslim 593',
  },
  {
    id: 'subhanallah-33',
    category: 'apres-priere',
    title: 'Gloire à Allah',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'Subḥāna-Llāh.',
    translation: '« Gloire à Allah » : Il est exempt de tout défaut.',
    count: 33,
    reference: 'Muslim 596',
  },
  {
    id: 'hamdulillah-33',
    category: 'apres-priere',
    title: 'Louange à Allah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Al-ḥamdu li-Llāh.',
    translation: '« Louange à Allah » : à Lui revient tout éloge.',
    count: 33,
    reference: 'Muslim 596',
  },
  {
    id: 'allahuakbar-34',
    category: 'apres-priere',
    title: 'Allah est plus grand',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu akbar.',
    translation:
      '« Allah est plus grand. » Variante authentique : 33 fois, puis la formule d’unicité ; les fautes sont pardonnées, « fussent-elles comme l’écume de la mer » (Muslim 597).',
    count: 34,
    reference: 'Muslim 596 ; Muslim 597',
  },
  {
    id: 'ayat-kursi',
    category: 'apres-priere',
    title: 'Le verset du Trône (āyat al-kursī)',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    translation:
      '« Allah ! Nulle divinité sauf Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent. À Lui ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il connaît ce qui est devant eux et derrière eux, et ils n’embrassent de Sa science que ce qu’Il veut. Son Trône déborde les cieux et la terre, dont la garde ne Lui coûte aucune peine. Il est le Très-Haut, l’Immense. »',
    merit:
      'Rien n’empêche celui qui le lit après chaque prière d’entrer au Paradis, sinon la mort.',
    reference:
      'Coran 2:255 ; al-Nasāʾī, al-Sunan al-kubrā ; ṣaḥīḥ selon al-Albānī (Ṣaḥīḥ al-Jāmiʿ 6464)',
  },
  {
    id: 'muawwidhat-priere',
    category: 'apres-priere',
    title: 'Al-Ikhlāṣ, al-Falaq et al-Nās',
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration: 'Qul huwa-Llāhu aḥad. Allāhu al-ṣamad. Lam yalid wa lam yūlad. Wa lam yakun lahu kufuwan aḥad.',
    translation:
      '« Dis : Il est Allah, Unique. Allah, Celui vers qui tous se tournent dans le besoin. Il n’engendre pas et n’a pas été engendré, et nul n’est égal à Lui. » Puis al-Falaq (113) et al-Nās (114).',
    reference: 'Abū Dāwūd 1523 ; Tirmidhī 2903 ; ṣaḥīḥ selon al-Albānī',
  },
  {
    id: 'aide-adoration',
    category: 'apres-priere',
    title: 'Demande d’aide pour l’adoration',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    transliteration: 'Allāhumma aʿinnī ʿalā dhikrika wa shukrika wa ḥusni ʿibādatik.',
    translation: '« Ô Allah, aide-moi à T’invoquer, à Te remercier et à bien T’adorer. »',
    reference: 'Abū Dāwūd 1522 ; ṣaḥīḥ selon al-Albānī',
  },

  // ---------------- Matin et soir ----------------
  {
    id: 'sayyid-istighfar',
    category: 'matin-soir',
    title: 'Le maître des demandes de pardon (sayyid al-istighfār)',
    arabic:
      'اللَّهُمَّ أَنْتَ رَبِّي، لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration:
      'Allāhumma anta rabbī, lā ilāha illā ant, khalaqtanī wa anā ʿabduk, wa anā ʿalā ʿahdika wa waʿdika mā-staṭaʿt, aʿūdhu bika min sharri mā ṣanaʿt, abūʾu laka bi-niʿmatika ʿalayya wa abūʾu laka bi-dhanbī, fa-ghfir lī, fa-innahu lā yaghfiru al-dhunūba illā ant.',
    translation:
      '« Ô Allah, Tu es mon Seigneur, nulle divinité sauf Toi. Tu m’as créé et je suis Ton serviteur ; je tiens à Ton pacte et à Ta promesse autant que je le peux. Je cherche refuge auprès de Toi contre le mal que j’ai fait. Je reconnais Ton bienfait envers moi et je reconnais mon péché : pardonne-moi, car nul ne pardonne les péchés sauf Toi. »',
    countLabel: 'matin et soir',
    merit:
      'Celui qui la dit le jour avec certitude et meurt avant le soir est des gens du Paradis ; de même pour la nuit.',
    reference: 'Bukhārī 6306',
  },
  {
    id: 'bismillah-la-yadurr',
    category: 'matin-soir',
    title: 'Au nom d’Allah avec le nom duquel rien ne nuit',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismi-Llāhi alladhī lā yaḍurru maʿa-smihi shayʾun fī al-arḍi wa lā fī al-samāʾ, wa huwa al-samīʿ al-ʿalīm.',
    translation:
      '« Au nom d’Allah, avec le nom duquel rien ne nuit sur la terre ni dans le ciel ; Il est Celui qui entend, Celui qui sait. »',
    count: 3,
    reference: 'Abū Dāwūd 5088 ; Tirmidhī 3388 ; ṣaḥīḥ selon al-Albānī',
  },
  {
    id: 'asbahna',
    category: 'matin-soir',
    title: 'Nous voici au matin, et la royauté appartient à Allah',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ',
    translation:
      '« Nous voici au matin, et la royauté appartient à Allah ; louange à Allah ; nulle divinité sauf Allah, Seul, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose. Seigneur, je Te demande le bien de ce jour et de ce qui le suit, et je cherche refuge auprès de Toi contre le mal de ce jour et de ce qui le suit. Seigneur, je cherche refuge auprès de Toi contre la paresse et les maux de la vieillesse, contre un châtiment dans le Feu et un châtiment dans la tombe. » Le soir : « amsaynā wa amsā al-mulku li-Llāh… cette nuit ».',
    reference: 'Muslim 2723 (version du soir ; le hadith précise qu’on dit la même chose au matin en remplaçant « soir » par « matin »)',
  },
  {
    id: 'bika-asbahna',
    category: 'matin-soir',
    title: 'Par Toi nous voici au matin',
    arabic:
      'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ ۝ اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ',
    transliteration:
      'Matin : Allāhumma bika aṣbaḥnā, wa bika amsaynā, wa bika naḥyā, wa bika namūt, wa ilayka al-nushūr. Soir : Allāhumma bika amsaynā, wa bika naḥyā, wa bika namūt, wa ilayka al-nushūr.',
    translation:
      'Le matin : « Ô Allah, c’est par Toi que nous voici au matin, par Toi que nous voici au soir, par Toi que nous vivons et mourons, et vers Toi est la résurrection. » Le soir : « Ô Allah, c’est par Toi que nous voici au soir, par Toi que nous vivons et mourons, et vers Toi est la résurrection. »',
    reference: 'Abū Dāwūd 5068 (texte retenu) ; Tirmidhī 3391 (ḥasan, avec « wa ilayka al-maṣīr » à la fin de la formule du matin)',
  },
  {
    id: 'alim-al-ghayb',
    category: 'matin-soir',
    title: 'Ô Connaisseur de l’invisible et du visible',
    arabic:
      'اللَّهُمَّ عَالِمَ الْغَيْبِ وَالشَّهَادَةِ، فَاطِرَ السَّمَاوَاتِ وَالْأَرْضِ، رَبَّ كُلِّ شَيْءٍ وَمَلِيكَهُ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي، وَمِنْ شَرِّ الشَّيْطَانِ وَشِرْكِهِ',
    translation:
      '« Ô Allah, Connaisseur de l’invisible et du visible, Créateur des cieux et de la terre, Seigneur et Possesseur de toute chose, j’atteste qu’il n’y a de divinité que Toi ; je cherche refuge auprès de Toi contre le mal de mon âme, et contre le mal de Satan et de ce à quoi il invite. »',
    reference: 'Tirmidhī 3392 (ḥasan ṣaḥīḥ, texte retenu) ; Abū Dāwūd 5067 (« fāṭir » avant « ʿālim »)',
    merit: 'Le Prophète ﷺ a dit à Abū Bakr de la dire le matin, le soir et en se couchant.',
  },
  {
    id: 'afiya',
    category: 'matin-soir',
    title: 'La demande de préservation (al-ʿāfiya)',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اللَّهُمَّ اسْتُرْ عَوْرَاتِي، وَآمِنْ رَوْعَاتِي، اللَّهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ، وَمِنْ خَلْفِي، وَعَنْ يَمِينِي، وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
    translation:
      '« Ô Allah, je Te demande la préservation dans ce monde et dans l’autre. Ô Allah, je Te demande le pardon et la préservation dans ma religion, ma vie, ma famille et mes biens. Ô Allah, couvre mes défauts et apaise mes craintes. Ô Allah, protège-moi par-devant, par-derrière, à ma droite, à ma gauche et d’en haut ; et je cherche refuge en Ta grandeur contre le fait d’être attaqué par en bas. »',
    reference: 'Abū Dāwūd 5074 (ṣaḥīḥ selon al-Albānī) ; Ibn Mājah 3871 commence par « al-ʿafwa wa al-ʿāfiya » dès la première phrase',
  },
  {
    id: 'kalimat-tammat',
    category: 'matin-soir',
    title: 'Les paroles parfaites d’Allah (le soir)',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'Aʿūdhu bi-kalimāti-Llāhi al-tāmmāti min sharri mā khalaq.',
    translation: '« Je cherche refuge dans les paroles parfaites d’Allah contre le mal de ce qu’Il a créé. »',
    count: 3,
    reference: 'Muslim 2709',
  },
  {
    id: 'ya-hayy',
    category: 'matin-soir',
    title: 'Ô Vivant, ô Subsistant',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration:
      'Yā Ḥayyu yā Qayyūm, bi-raḥmatika astaghīth, aṣliḥ lī shaʾnī kullah, wa lā takilnī ilā nafsī ṭarfata ʿayn.',
    translation:
      '« Ô Vivant, ô Subsistant, c’est Ta miséricorde que j’implore : améliore toute ma situation et ne me confie pas à moi-même, ne serait-ce que le temps d’un clin d’œil. »',
    reference: 'al-Nasāʾī, al-Sunan al-kubrā ; al-Ḥākim 2000 ; ḥasan selon al-Albānī (Ṣaḥīḥ al-Jāmiʿ 5820)',
    merit: 'Recommandée par le Prophète ﷺ à Fāṭima pour le matin et le soir.',
  },
  {
    id: 'subhanallah-wa-bihamdih',
    category: 'matin-soir',
    title: 'Gloire et louange à Allah',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
    transliteration: 'Subḥāna-Llāhi wa bi-ḥamdih.',
    translation: '« Gloire et louange à Allah. »',
    count: 100,
    merit: 'Ses fautes sont effacées, « fussent-elles comme l’écume de la mer ».',
    reference: 'Muslim 2692 ; Bukhārī 6405',
  },
  {
    id: 'tahlil-100',
    category: 'matin-soir',
    title: 'L’unicité (tahlīl)',
    arabic:
      'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Lā ilāha illā-Llāhu waḥdahu lā sharīka lah, lahu al-mulku wa lahu al-ḥamd, wa huwa ʿalā kulli shayʾin qadīr.',
    translation:
      '« Nulle divinité sauf Allah, Seul, sans associé ; à Lui la royauté et la louange, et Il est capable de toute chose. »',
    count: 100,
    merit: 'Comme affranchir dix esclaves, et une protection contre Satan ce jour-là.',
    reference: 'Bukhārī 3293 ; Muslim 2691',
  },

  // ---------------- Invocations ----------------
  {
    id: 'apres-wudu',
    occasion: 'Après les ablutions',
    category: 'ablutions-mosquee',
    title: 'Après les ablutions',
    arabic:
      'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ، وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ',
    transliteration:
      'Ash-hadu an lā ilāha illā-Llāhu waḥdahu lā sharīka lah, wa ash-hadu anna Muḥammadan ʿabduhu wa rasūluh. Allāhumma-jʿalnī mina al-tawwābīn, wa-jʿalnī mina al-mutaṭahhirīn.',
    translation:
      '« J’atteste qu’il n’y a de divinité qu’Allah, Seul, sans associé, et j’atteste que Muḥammad est Son serviteur et Son messager. Ô Allah, fais de moi l’un de ceux qui se repentent et l’un de ceux qui se purifient. »',
    reference:
      'Muslim 234 (témoignage) ; Tirmidhī 55 (fin de la formule : ṣaḥīḥ selon al-Albānī, ḍaʿīf selon Zubayr ʿAlī Zaʾī)',
  },
  {
    id: 'apres-adhan',
    occasion: 'Après l’appel à la prière',
    category: 'ablutions-mosquee',
    title: 'Après l’appel à la prière',
    arabic:
      'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
    transliteration:
      'Allāhumma rabba hādhihi al-daʿwati al-tāmmah, wa al-ṣalāti al-qāʾimah, āti Muḥammadan al-wasīlata wa al-faḍīlah, wa-bʿath-hu maqāman maḥmūdan alladhī waʿadtah.',
    translation:
      '« Ô Allah, Seigneur de cet appel parfait et de cette prière qui va être accomplie, accorde à Muḥammad la wasīla et l’excellence, et élève-le à la station digne de louange que Tu lui as promise. »',
    merit: 'L’intercession du Prophète ﷺ lui est acquise le Jour de la Résurrection.',
    reference: 'Bukhārī 614',
  },
  {
    id: 'muqallib-al-qulub',
    occasion: 'Pour la constance',
    category: 'generales',
    title: 'Ô Toi qui retournes les cœurs',
    arabic: 'يَا مُقَلِّبَ الْقُلُوبِ، ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    transliteration: 'Yā muqalliba al-qulūb, thabbit qalbī ʿalā dīnik.',
    translation: '« Ô Toi qui retournes les cœurs, affermis mon cœur sur Ta religion. »',
    reference: 'Tirmidhī 2140',
  },
  {
    id: 'istikhara',
    occasion: 'Avant une décision',
    category: 'generales',
    title: 'La prière de consultation (istikhāra)',
    arabic:
      'اللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ، اللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ، وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ',
    translation:
      '« Ô Allah, je Te demande de choisir pour moi par Ta science, je Te demande de m’en rendre capable par Ta puissance, et je Te demande de Ton immense grâce. Car Tu peux et je ne peux pas, Tu sais et je ne sais pas, et Tu es Celui qui connaît parfaitement l’invisible. Ô Allah, si Tu sais que cette affaire est un bien pour moi dans ma religion, ma vie et l’issue de mon affaire, décrète-la pour moi, facilite-la-moi, puis bénis-la pour moi. Et si Tu sais que cette affaire est un mal pour moi dans ma religion, ma vie et l’issue de mon affaire, détourne-la de moi et détourne-moi d’elle, décrète pour moi le bien où qu’il soit, puis rends-moi satisfait de lui. »',
    merit: 'Après deux rakʿa surérogatoires, quand on hésite à entreprendre une affaire permise.',
    reference: 'Bukhārī 1162 (le narrateur hésite entre « ʿāqibati amrī » et « ʿājili amrī wa ājilih »)',
  },
];

/** Toutes les formules : adhkār réguliers puis invocations par occasion. */
export const ADHKAR: Dhikr[] = [...BASE_ADHKAR, ...INVOCATIONS];

export const DHIKR_CATEGORIES: { id: Dhikr['category']; label: string }[] = [
  { id: 'apres-priere', label: 'Après la prière' },
  { id: 'matin-soir', label: 'Matin et soir' },
  { id: 'sommeil', label: 'Sommeil et réveil' },
  { id: 'ablutions-mosquee', label: 'Ablutions et mosquée' },
  { id: 'maison-repas', label: 'Maison et repas' },
  { id: 'voyage-nature', label: 'Voyage, pluie, vent' },
  { id: 'epreuves', label: 'Épreuves' },
  { id: 'relations', label: 'Relations' },
  { id: 'generales', label: 'Invocations générales' },
];

export function isDhikrCategory(value: string | null): value is Dhikr['category'] {
  return DHIKR_CATEGORIES.some((c) => c.id === value);
}
