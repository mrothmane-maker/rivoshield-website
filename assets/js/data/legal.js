/**
 * Legal pages: privacy, terms of use, terms of sale, legal notice, cookies, accessibility.
 * One entry per page and per language. Rendered by pages.legal() and listed in tools/build.mjs.
 *
 * Text conventions:
 *   {email} {phone} {site}   replaced with the values in config.js
 *   [[...]]                  a fact only the owner can give (company number, address...). It is shown
 *                            on the page as "À compléter : ..." so nothing invented is published.
 * Sections: { id, h, lead (line before the list), ul: [items], p: [paragraphs after] }. Paragraphs and items are plain text.
 *
 * Laws cited (Kingdom of Morocco):
 *   Loi 09-08 (personal data, CNDP) and décret 2-09-165; Loi 31-08 (consumer protection, distance
 *   selling); Loi 53-05 (electronic exchange of legal data); Dahir des obligations et contrats (DOC).
 * TODO-VERIFY: have a Moroccan lawyer read these pages before relying on them.
 */

export { LEGAL_PAGES, LEGAL_PATHS } from './legal-index.js';

const fr = {
  updated: 'Dernière mise à jour : 10 décembre 2026',
  toc: 'Sur cette page', others: 'Informations légales', more: 'Autres documents légaux', todo: 'À compléter',
  privacy: {
    label: 'Confidentialité', title: 'Confidentialité & vos données',
    metaTitle: 'Politique de confidentialité | RIVOSHIELD',
    desc: 'Les données que RIVOSHIELD collecte, pourquoi, combien de temps, et comment exercer vos droits selon la loi 09-08.',
    intro: 'Cette politique explique quelles données personnelles RIVOSHIELD traite quand vous utilisez {site}, pourquoi, et quels sont vos droits. Elle applique la loi marocaine 09-08 relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel.',
    sections: [
      { id: 'controller', h: 'Responsable du traitement', p: ['RIVOSHIELD, [[raison sociale et forme juridique]], [[adresse du siège]], Ben Guerir, Maroc. Contact pour toute question sur vos données : {email} ou WhatsApp {phone}.', 'Déclaration auprès de la Commission nationale de contrôle de la protection des données à caractère personnel (CNDP) : [[numéro de récépissé ou d’autorisation CNDP]].'] },
      { id: 'collect', h: 'Ce que nous collectons', ul: [
        'Compte : nom, adresse e-mail et photo de profil, reçus quand vous créez un compte ou vous connectez avec Google, Microsoft ou Facebook. Nous ne recevons ni vos contacts, ni vos publications, ni votre mot de passe social.',
        'Commande : nom, téléphone, ville, adresse de livraison si vous choisissez la livraison, modèle et couleur du pick-up, pièces choisies, mode de paiement, message, ainsi que le numéro de commande, son prix et son suivi (étapes et messages de l’atelier). La commande est liée à votre compte.',
        'Compteur de visites : à chaque page vue, nous ajoutons 1 au total du jour. Pour afficher combien de personnes sont sur le site en ce moment, l’onglet ouvert envoie au plus une fois toutes les 4 minutes un identifiant tiré au hasard, l’adresse de la page et l’heure. Cet identifiant reste dans l’onglet (sessionStorage) et disparaît quand vous le fermez. Nous n’enregistrons ni votre adresse IP, ni votre compte, ni votre navigateur, et la ligne est effacée au plus tard une heure après votre départ.',
        'Sur votre appareil seulement : pick-up choisi, configuration, brouillon de commande, pièces enregistrées, langue et thème. Ils restent dans le stockage de votre navigateur (voir la politique de cookies).',
        'Ce que nous ne collectons pas : aucune donnée bancaire (rien n’est payé sur le site, le paiement se fait en espèces), aucun outil de mesure d’audience tiers, aucun pixel publicitaire.',
      ] },
      { id: 'why', h: 'Pourquoi et sur quelle base', ul: [
        'Vous connecter et retrouver votre compte : exécution du service que vous demandez.',
        'Préparer, fabriquer, livrer et suivre votre commande, et vous envoyer le devis : exécution du contrat et mesures précontractuelles à votre demande.',
        'Tenir la comptabilité des ventes : obligation légale.',
        'Compter les visites, sans identifier personne : intérêt légitime de RIVOSHIELD à savoir si le site est utilisé (article 4 de la loi 09-08).',
        'Vous envoyer une offre ou une actualité : seulement avec votre consentement préalable, comme le prévoit l’article 10 de la loi 09-08. Vous pouvez le retirer à tout moment.',
      ], p: ['Nous ne vendons pas vos données et ne les partageons pas avec des annonceurs.'] },
      { id: 'recipients', h: 'Qui y a accès', lead: ['L’équipe RIVOSHIELD qui traite votre commande, et nos prestataires techniques, uniquement pour faire fonctionner le service :'], ul: [
        'Firebase Authentication (Google Cloud), pour les comptes.',
        'Cloud Firestore (Google Cloud), pour les commandes, le suivi et le compteur de visites.',
        'GitHub Pages (GitHub, Inc.), pour l’hébergement du site. Il reçoit l’adresse IP de chaque visite, comme tout hébergeur.',
        'WhatsApp (Meta) ou votre service e-mail, quand vous choisissez de nous écrire par ce canal.',
      ] },
      { id: 'transfer', h: 'Transfert hors du Maroc', p: ['Firebase et GitHub peuvent stocker les données sur des serveurs situés hors du Maroc, notamment dans l’Union européenne et aux États-Unis. Ces transferts sont encadrés par les articles 43 et 44 de la loi 09-08. Autorisation ou déclaration de transfert CNDP : [[référence CNDP du transfert]].'] },
      { id: 'retention', h: 'Combien de temps', ul: [
        'Compte : tant qu’il existe. Il est supprimé sous 30 jours après votre demande.',
        'Commandes annulées ou sans suite : 3 ans après le dernier échange, puis supprimées.',
        'Commandes livrées, factures et pièces comptables : 10 ans, durée imposée par le Code de commerce.',
        'Compteur « en ce moment » : effacé au plus tard une heure après votre départ. Les totaux par jour ne contiennent aucune donnée personnelle.',
        'Données de votre navigateur : jusqu’à ce que vous les effaciez (bouton dans votre compte, ou réglages du navigateur).',
      ] },
      { id: 'rights', h: 'Vos droits', p: ['La loi 09-08 vous donne le droit d’être informé (article 5), d’accéder à vos données (article 7), de les faire corriger ou effacer (article 8) et de vous opposer à leur traitement pour un motif légitime ou à toute prospection (article 9). Écrivez à {email} depuis l’adresse liée à votre compte. Nous répondons sous 30 jours.', 'Vous pouvez aussi télécharger vos données depuis votre compte, et adresser une réclamation à la CNDP (www.cndp.ma).'] },
      { id: 'delete', h: 'Supprimer votre compte', p: ['Envoyez un e-mail à {email} ou un message WhatsApp au {phone} avec l’objet « Supprimer mon compte », depuis l’adresse utilisée pour vous connecter. Nous supprimons votre compte et ce qui y est lié sous 30 jours et vous le confirmons. Si vous vous êtes connecté avec Facebook, vous pouvez aussi retirer RIVOSHIELD dans Paramètres Facebook, Applications et sites web.'] },
      { id: 'security', h: 'Sécurité', p: ['Le site est servi uniquement en HTTPS. Les mots de passe sont gérés par Firebase et ne nous sont jamais visibles. L’accès aux demandes est limité aux personnes qui les traitent.'] },
      { id: 'changes', h: 'Modifications', p: ['Nous datons chaque version de cette politique en haut de page. En cas de changement important, nous le signalons en haut de cette page.'] },
    ],
  },
  terms: {
    label: 'Conditions d’utilisation', title: 'Conditions générales d’utilisation',
    metaTitle: 'Conditions générales d’utilisation | RIVOSHIELD',
    desc: 'Les règles d’utilisation du site RIVOSHIELD, du compte client et du configurateur.',
    intro: 'Ces conditions encadrent l’utilisation du site {site}. En naviguant sur le site ou en créant un compte, vous les acceptez. Les ventes sont régies par les conditions générales de vente.',
    sections: [
      { id: 'service', h: 'Le service', p: ['Le site présente les pièces RIVOSHIELD pour pick-up (pare-chocs, hard-tops, galeries et racks de benne), permet de vérifier leur compatibilité, de préparer une configuration, de passer commande avec un compte et de suivre cette commande. Le site est gratuit. Rien n’y est payé : le paiement se fait en espèces, à l’atelier ou à la livraison.'] },
      { id: 'account', h: 'Votre compte', ul: [
        'Le compte est réservé aux personnes majeures ou autorisées par leur représentant légal.',
        'Vous donnez des informations exactes et gardez vos accès confidentiels. Toute action faite depuis votre compte est réputée faite par vous.',
        'Vous pouvez fermer votre compte à tout moment (voir la politique de confidentialité). Nous pouvons le suspendre en cas d’usage frauduleux ou contraire à ces conditions, après vous en avoir informé sauf urgence.',
      ] },
      { id: 'use', h: 'Usage autorisé', lead: ['Vous vous engagez à ne pas :'], ul: [
        'perturber le fonctionnement du site ou tenter d’accéder à des données qui ne sont pas les vôtres ;',
        'extraire le catalogue de façon automatisée ou le reproduire à des fins commerciales ;',
        'envoyer des demandes fausses, ou des contenus illicites ou injurieux.',
      ] },
      { id: 'info', h: 'Informations du site', p: ['Les dimensions, compatibilités et photos sont données de bonne foi. Les rendus 3D et illustrations montrent le principe de la pièce. La compatibilité exacte avec votre pick-up et le prix sont confirmés dans le devis, avant toute fabrication.'] },
      { id: 'ip', h: 'Propriété intellectuelle', p: ['La marque et le logo RIVOSHIELD, les plans, photos, rendus 3D, textes et le code du site appartiennent à RIVOSHIELD ou à leurs auteurs. Toute reproduction sans accord écrit est interdite. Les marques des constructeurs automobiles citées appartiennent à leurs titulaires et servent seulement à indiquer la compatibilité.', 'La police Synth est utilisée sous la licence 1001Fonts Free For Commercial Use (Taras Pasternak). Les extraits vidéo d’ambiance viennent de Mixkit (licence gratuite Mixkit).'] },
      { id: 'liability', h: 'Responsabilité', p: ['Nous faisons notre possible pour que le site soit disponible et exact, sans pouvoir garantir l’absence d’interruption. RIVOSHIELD n’est pas responsable des dommages liés à un usage du site contraire à ces conditions, ni du contenu des sites externes vers lesquels il renvoie.'] },
      { id: 'electronic', h: 'Échanges électroniques', p: ['Conformément à la loi 53-05, les échanges par e-mail, WhatsApp et depuis votre compte ont valeur de preuve entre nous, au même titre qu’un écrit.'] },
      { id: 'law', h: 'Droit applicable', p: ['Ces conditions sont régies par le droit marocain. En cas de litige, nous cherchons d’abord une solution amiable. À défaut, les tribunaux compétents sont ceux désignés par la loi ; pour un professionnel, le tribunal de commerce de [[ville du tribunal compétent]].'] },
    ],
  },
  sale: {
    label: 'Conditions de vente', title: 'Conditions générales de vente',
    metaTitle: 'Conditions générales de vente | RIVOSHIELD',
    desc: 'Devis, prix, fabrication sur mesure, paiement, livraison, garanties et rétractation pour les pièces RIVOSHIELD.',
    intro: 'Ces conditions s’appliquent à toute commande de pièces RIVOSHIELD passée à partir du site, par WhatsApp ou par e-mail. Elles respectent la loi 31-08 édictant des mesures de protection du consommateur.',
    sections: [
      { id: 'seller', h: 'Le vendeur', p: ['RIVOSHIELD, [[raison sociale]], [[adresse]], Ben Guerir, Maroc. RC [[numéro RC]], ICE [[numéro ICE]]. Contact : {email}, WhatsApp {phone}.'] },
      { id: 'order', h: 'Comment se passe une commande', ul: [
        '1. Connecté à votre compte, vous passez commande depuis le site : pick-up, pièces, mode de paiement, ville. Vous recevez un numéro (RS-…) et une page de suivi. Vous pouvez aussi commander par WhatsApp ou par e-mail.',
        '2. Si toutes les pièces ont un prix affiché, la commande est passée à ce prix. Sinon, nous fixons le prix des pièces « sur devis » et vous l’envoyons dans votre page de suivi, avec un devis PDF : pièces, finitions, prix total en dirhams toutes taxes comprises, frais de livraison ou de pose, délai.',
        '3. Nous vous appelons pour vérifier les cotes de votre pick-up. Quand vous avez accepté le prix (en ligne ou par écrit) et que nous passons la commande à l’étape « Confirmée », le contrat est formé.',
        '4. Vous suivez ensuite chaque étape dans votre compte : reçue, confirmée, en fabrication, terminée, livrée.',
        '5. Tant que la commande est à l’étape « Reçue », vous pouvez l’annuler vous-même depuis votre page de suivi, sans frais.',
      ], p: ['Le devis est valable [[durée de validité du devis, par exemple 30 jours]].'] },
      { id: 'price', h: 'Prix', p: ['Les prix affichés sur le site sont en dirhams marocains (DH), toutes taxes comprises. Un prix indiqué « sur devis » dépend du modèle de pick-up et des options. Le prix applicable est celui du devis accepté.'] },
      { id: 'payment', h: 'Paiement', p: ['Aucun paiement n’est demandé sur le site. Le paiement se fait en espèces, à l’atelier de Ben Guerir ou à la livraison, selon le choix indiqué dans la commande. Acompte à la commande : [[montant ou pourcentage de l’acompte, s’il y en a un]]. Le solde est dû à la remise des pièces ou à la pose.'] },
      { id: 'delivery', h: 'Délai, livraison et pose', p: ['Le délai de fabrication et de livraison est indiqué dans le devis. En cas de retard, nous vous prévenons avec une nouvelle date. Si le délai n’est pas tenu, vous pouvez annuler la commande et être remboursé des sommes versées, dans les conditions prévues par la loi 31-08.', 'Livraison : [[zones et frais de livraison]]. Pose à l’atelier de Ben Guerir : [[conditions de pose]]. Vérifiez les pièces à la réception et signalez par écrit tout dommage visible sous [[délai de signalement, par exemple 48 heures]].'] },
      { id: 'withdrawal', h: 'Droit de rétractation', p: ['Pour une vente à distance, la loi 31-08 vous donne 7 jours à compter de la réception pour vous rétracter sans motif. Les sommes versées sont alors remboursées dans les 15 jours, les frais de retour restant à votre charge.', 'Exception : ce droit ne s’applique pas aux pièces fabriquées selon vos spécifications ou nettement personnalisées (article 38 de la loi 31-08). La plupart de nos pièces sont découpées aux cotes de votre pick-up : le devis indique clairement si la pièce est sur mesure, avant que vous l’acceptiez.'] },
      { id: 'warranty', h: 'Garanties', p: ['Toutes nos pièces bénéficient de la garantie légale contre les défauts cachés prévue par le Dahir des obligations et contrats et la loi 31-08. Garantie commerciale RIVOSHIELD : [[durée et étendue de la garantie atelier]].', 'Ne sont pas couverts : l’usure normale, un mauvais usage, une surcharge au-delà de la charge indiquée, une modification ou une pose faite par un tiers.'] },
      { id: 'claims', h: 'Réclamations et litiges', p: ['Écrivez-nous à {email} ou sur WhatsApp au {phone}. Nous répondons sous [[délai de réponse, par exemple 7 jours ouvrés]]. À défaut d’accord amiable, vous pouvez saisir les tribunaux compétents selon le droit marocain.'] },
    ],
  },
  notice: {
    label: 'Mentions légales', title: 'Mentions légales',
    metaTitle: 'Mentions légales | RIVOSHIELD',
    desc: 'Éditeur, responsable de publication et hébergeur du site RIVOSHIELD.',
    intro: 'Informations sur l’éditeur et l’hébergeur du site {site}.',
    sections: [
      { id: 'publisher', h: 'Éditeur', ul: [
        'Nom commercial : RIVOSHIELD',
        'Raison sociale et forme juridique : [[raison sociale, forme juridique, capital]]',
        'Siège : [[adresse complète]], Ben Guerir, Maroc',
        'Registre du commerce : [[numéro RC et tribunal]]',
        'ICE : [[numéro ICE]] · IF : [[identifiant fiscal]] · Patente : [[numéro de taxe professionnelle]]',
        'Téléphone et WhatsApp : {phone} · E-mail : {email}',
        'Responsable de la publication : [[nom du responsable de publication]]',
      ] },
      { id: 'host', h: 'Hébergement', ul: [
        'Site : GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.',
        'Comptes clients : Firebase Authentication, Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, États-Unis.',
      ] },
      { id: 'data', h: 'Données personnelles', p: ['Le traitement des données est décrit dans la politique de confidentialité. Déclaration CNDP : [[numéro CNDP]].'] },
      { id: 'credits', h: 'Crédits', p: ['Conception, plans et photos : RIVOSHIELD. Police d’affichage : Synth, de Taras Pasternak (Pasternak Fonts), licence 1001Fonts Free For Commercial Use. Police de texte : Readex Pro, titres arabes : Reem Kufi (SIL Open Font License). Vidéos d’ambiance : Mixkit.'] },
    ],
  },
  cookies: {
    label: 'Cookies', title: 'Cookies & stockage local',
    metaTitle: 'Politique de cookies | RIVOSHIELD',
    desc: 'RIVOSHIELD n’utilise ni cookie publicitaire ni mesure d’audience. Voici ce que le site garde dans votre navigateur.',
    intro: 'RIVOSHIELD n’utilise aucun cookie publicitaire, aucun outil de mesure d’audience tiers et aucun pixel de réseau social. Le site garde seulement dans votre navigateur ce qui sert à le faire fonctionner, et compte les visites sans cookie ni identifiant durable. C’est pourquoi nous ne vous affichons pas de bandeau de consentement.',
    sections: [
      { id: 'list', h: 'Ce qui est stocké', ul: [
        'rs-garage : le pick-up que vous avez choisi.',
        'rs-setup : votre configuration (pièces ajoutées).',
        'rs-lang et rs-theme : votre langue et votre apparence (clair ou sombre).',
        'rs-signed-in, rs-email-link : savoir si vous êtes connecté et terminer une connexion par lien e-mail.',
        'rs-order-draft : le formulaire de commande en cours, pour ne rien perdre si vous vous connectez au milieu.',
        'rs-sid (sessionStorage) : un identifiant tiré au hasard pour le compteur « en ce moment ». Il disparaît à la fermeture de l’onglet.',
        'Firebase (IndexedDB) : la session de votre compte, si vous vous connectez.',
      ], p: ['Ces éléments ne sont jamais lus par un tiers et ne servent pas à vous suivre d’un site à l’autre.'] },
      { id: 'third', h: 'Services tiers', p: ['Les polices sont hébergées sur notre propre site. Les boutons WhatsApp, Facebook et Instagram sont de simples liens : rien n’est chargé depuis ces services tant que vous ne cliquez pas. Si vous vous connectez avec Google, Microsoft ou Facebook, ce service peut déposer ses propres cookies pendant la connexion, selon sa propre politique.'] },
      { id: 'control', h: 'Garder le contrôle', p: ['Vous pouvez tout effacer avec le bouton « Effacer les données de cet appareil » dans votre compte, ou dans les réglages de votre navigateur. Le site fonctionne alors comme à votre première visite.', 'Si nous ajoutons un jour un outil de mesure d’audience tiers ou de publicité, nous vous demanderons votre accord avant, et nous mettrons cette page à jour.'] },
    ],
  },
  accessibility: {
    label: 'Accessibilité', title: 'Déclaration d’accessibilité',
    metaTitle: 'Déclaration d’accessibilité | RIVOSHIELD',
    desc: 'Le niveau d’accessibilité du site RIVOSHIELD selon les WCAG 2.2, les limites connues et comment nous les signaler.',
    intro: 'RIVOSHIELD veut que chacun puisse choisir et commander ses pièces, au clavier, avec un lecteur d’écran, sur mobile, en français, en arabe ou en anglais.',
    sections: [
      { id: 'status', h: 'État de conformité', p: ['Référentiel : WCAG 2.2, niveau AA (W3C). Le site est partiellement conforme : la plupart des critères sont respectés, avec les limites listées plus bas.'] },
      { id: 'done', h: 'Ce qui est en place', ul: [
        'Contrastes de texte d’au moins 4,5:1 dans le thème sombre et le thème clair.',
        'Navigation complète au clavier, lien « Aller au contenu », focus visible.',
        'Animations réduites quand votre appareil le demande (préférence « réduire les animations »).',
        'Arabe affiché de droite à gauche, langue déclarée sur chaque page.',
        'Zones tactiles d’au moins 44 pixels, pages lisibles à 200 % de zoom.',
      ] },
      { id: 'limits', h: 'Limites connues', ul: [
        'La police des grands titres n’existe qu’en alphabet latin : les titres arabes utilisent une autre police.',
        'Le fond animé et les rendus 3D sont décoratifs et sans équivalent textuel ; toutes les informations utiles sont aussi en texte.',
        'Certaines photos de produits n’ont pas encore une description détaillée.',
      ] },
      { id: 'method', h: 'Comment nous avons vérifié', p: ['Tests automatiques axe-core sur chaque type de page, dans les deux thèmes, puis vérifications manuelles au clavier et sur téléphone. Dernière évaluation : décembre 2026.'] },
      { id: 'contact', h: 'Signaler un problème', p: ['Une page vous bloque ? Écrivez à {email} ou sur WhatsApp au {phone} en indiquant la page et le problème. Nous vous répondons et vous proposons l’information ou le devis par un autre moyen.'] },
    ],
  },
};

const en = {
  updated: 'Last updated: 10 December 2026',
  toc: 'On this page', others: 'Legal information', more: 'Other legal documents', todo: 'To be completed',
  privacy: {
    label: 'Privacy', title: 'Privacy & your data',
    metaTitle: 'Privacy policy | RIVOSHIELD',
    desc: 'The data RIVOSHIELD collects, why, for how long, and how to use your rights under Moroccan law 09-08.',
    intro: 'This policy explains which personal data RIVOSHIELD processes when you use {site}, why, and what your rights are. It follows Moroccan law 09-08 on the protection of individuals with regard to the processing of personal data.',
    sections: [
      { id: 'controller', h: 'Data controller', p: ['RIVOSHIELD, [[legal name and company form]], [[registered address]], Ben Guerir, Morocco. Questions about your data: {email} or WhatsApp {phone}.', 'Filing with the national data protection authority (CNDP): [[CNDP receipt or authorisation number]].'] },
      { id: 'collect', h: 'What we collect', ul: [
        'Account: name, email address and profile picture, received when you create an account or sign in with Google, Microsoft or Facebook. We never receive your contacts, posts or social password.',
        'Order: name, phone, city, delivery address if you choose delivery, pickup model and colour, chosen parts, payment method, message, plus the order number, its price and its tracking (steps and workshop messages). The order is linked to your account.',
        'Visit counter: each page view adds 1 to the day’s total. To show how many people are on the site right now, an open tab sends, at most once every 4 minutes, a random id, the page address and the time. That id stays in the tab (sessionStorage) and is gone when you close it. We store no IP address, no account and no browser details, and the row is erased at most one hour after you leave.',
        'On your device only: chosen pickup, configuration, order draft, saved parts, language and theme. They stay in your browser storage (see the cookie policy).',
        'What we do not collect: no bank details (nothing is paid on the site, payment is in cash), no third-party analytics, no advertising pixel.',
      ] },
      { id: 'why', h: 'Why, and on what basis', ul: [
        'Signing you in and keeping your account: performing the service you ask for.',
        'Preparing, building, delivering and tracking your order, and sending you the quote: performing the contract and pre-contract steps at your request.',
        'Keeping sales accounts: legal obligation.',
        'Counting visits without identifying anyone: RIVOSHIELD’s legitimate interest in knowing whether the site is used (article 4 of law 09-08).',
        'Sending you an offer or news: only with your prior consent, as article 10 of law 09-08 requires. You can withdraw it at any time.',
      ], p: ['We do not sell your data or share it with advertisers.'] },
      { id: 'recipients', h: 'Who can see it', lead: ['The RIVOSHIELD team handling your order, and our technical providers, only to run the service:'], ul: [
        'Firebase Authentication (Google Cloud), for accounts.',
        'Cloud Firestore (Google Cloud), for orders, tracking and the visit counter.',
        'GitHub Pages (GitHub, Inc.), to host the site. Like any host, it receives the IP address of each visit.',
        'WhatsApp (Meta) or your email provider, when you choose to write to us that way.',
      ] },
      { id: 'transfer', h: 'Transfers outside Morocco', p: ['Firebase and GitHub may store data on servers outside Morocco, including in the European Union and the United States. These transfers fall under articles 43 and 44 of law 09-08. CNDP transfer reference: [[CNDP transfer reference]].'] },
      { id: 'retention', h: 'How long we keep it', ul: [
        'Account: as long as it exists. It is deleted within 30 days of your request.',
        'Cancelled or abandoned orders: 3 years after the last exchange, then deleted.',
        'Delivered orders, invoices and accounting records: 10 years, as the Commercial Code requires.',
        '"Right now" counter: erased at most one hour after you leave. Daily totals hold no personal data.',
        'Data in your browser: until you clear it (button in your account, or browser settings).',
      ] },
      { id: 'rights', h: 'Your rights', p: ['Law 09-08 gives you the right to be informed (article 5), to access your data (article 7), to have it corrected or erased (article 8), and to object to its processing on legitimate grounds or to any marketing (article 9). Write to {email} from the address linked to your account. We answer within 30 days.', 'You can also download your data from your account, and complain to the CNDP (www.cndp.ma).'] },
      { id: 'delete', h: 'Delete your account', p: ['Send an email to {email} or a WhatsApp message to {phone} with the subject "Delete my account", from the address you sign in with. We delete your account and everything linked to it within 30 days and confirm it to you. If you signed in with Facebook, you can also remove RIVOSHIELD in Facebook Settings, Apps and websites.'] },
      { id: 'security', h: 'Security', p: ['The site is served over HTTPS only. Passwords are handled by Firebase and are never visible to us. Access to requests is limited to the people who handle them.'] },
      { id: 'changes', h: 'Changes', p: ['Each version of this policy is dated at the top of the page. If something important changes, we say so at the top of this page.'] },
    ],
  },
  terms: {
    label: 'Terms of use', title: 'Terms of use',
    metaTitle: 'Terms of use | RIVOSHIELD',
    desc: 'The rules for using the RIVOSHIELD website, customer account and configurator.',
    intro: 'These terms govern the use of {site}. By browsing the site or creating an account, you accept them. Sales are governed by the terms of sale.',
    sections: [
      { id: 'service', h: 'The service', p: ['The site presents RIVOSHIELD pickup parts (bumpers, hard-tops, bed racks and luggage racks), lets you check fitment, prepare a configuration, place an order with an account and track that order. The site is free. Nothing is paid on it: payment is in cash, at the workshop or on delivery.'] },
      { id: 'account', h: 'Your account', ul: [
        'Accounts are for adults, or minors authorised by their legal guardian.',
        'You give accurate information and keep your access private. Anything done from your account is treated as done by you.',
        'You can close your account at any time (see the privacy policy). We may suspend it in case of fraud or use against these terms, after telling you unless it is urgent.',
      ] },
      { id: 'use', h: 'Acceptable use', lead: ['You agree not to:'], ul: [
        'disrupt the site or try to reach data that is not yours;',
        'scrape the catalogue automatically or copy it for commercial use;',
        'send false requests, or unlawful or abusive content.',
      ] },
      { id: 'info', h: 'Information on the site', p: ['Dimensions, fitment and photos are given in good faith. 3D renders and drawings show how a part works. Exact fitment on your pickup and the price are confirmed in the quote, before anything is made.'] },
      { id: 'ip', h: 'Intellectual property', p: ['The RIVOSHIELD name and logo, drawings, photos, 3D renders, text and site code belong to RIVOSHIELD or their authors. Copying them without written permission is not allowed. Vehicle brands named on the site belong to their owners and are used only to show fitment.', 'The Synth typeface is used under the 1001Fonts Free For Commercial Use licence (Taras Pasternak). Background video clips come from Mixkit (Mixkit free licence).'] },
      { id: 'liability', h: 'Liability', p: ['We do our best to keep the site available and accurate, but cannot promise it will never be interrupted. RIVOSHIELD is not liable for damage caused by use of the site against these terms, or for the content of external sites it links to.'] },
      { id: 'electronic', h: 'Electronic messages', p: ['Under law 53-05, messages by email, WhatsApp and from your account count as evidence between us, just like a written document.'] },
      { id: 'law', h: 'Governing law', p: ['These terms are governed by Moroccan law. In a dispute, we first look for a friendly solution. Failing that, the courts designated by law have jurisdiction; for a business customer, the commercial court of [[court city]].'] },
    ],
  },
  sale: {
    label: 'Terms of sale', title: 'Terms of sale',
    metaTitle: 'Terms of sale | RIVOSHIELD',
    desc: 'Quotes, prices, made-to-measure parts, payment, delivery, warranties and withdrawal for RIVOSHIELD parts.',
    intro: 'These terms apply to every order of RIVOSHIELD parts placed from the site, on WhatsApp or by email. They follow Moroccan consumer protection law 31-08.',
    sections: [
      { id: 'seller', h: 'The seller', p: ['RIVOSHIELD, [[legal name]], [[address]], Ben Guerir, Morocco. Trade register (RC) [[RC number]], ICE [[ICE number]]. Contact: {email}, WhatsApp {phone}.'] },
      { id: 'order', h: 'How an order works', ul: [
        '1. Signed in to your account, you order on the site: pickup, parts, payment method, city. You get an order number (RS-…) and a tracking page. You can also order on WhatsApp or by email.',
        '2. If every part has a listed price, the order is placed at that price. If not, we price the "on quote" parts and send the price to your tracking page, with a PDF quote: parts, finishes, total price in dirhams including taxes, delivery or fitting costs, lead time.',
        '3. We call you to check your pickup’s measurements. Once you have accepted the price (online or in writing) and we move the order to "Confirmed", the contract is formed.',
        '4. You then follow each step in your account: received, confirmed, in production, finished, delivered.',
        '5. While the order is "Received", you can cancel it yourself from your tracking page, free of charge.',
      ], p: ['The quote is valid for [[quote validity, for example 30 days]].'] },
      { id: 'price', h: 'Prices', p: ['Prices shown on the site are in Moroccan dirhams (DH), taxes included. "Price on quote" means the price depends on the pickup model and options. The price that applies is the one in the accepted quote.'] },
      { id: 'payment', h: 'Payment', p: ['No payment is taken on the site. You pay in cash, at the Ben Guerir workshop or on delivery, as chosen in the order. Deposit on order: [[deposit amount or percentage, if any]]. The balance is due when the parts are handed over or fitted.'] },
      { id: 'delivery', h: 'Lead time, delivery and fitting', p: ['The build and delivery time is stated in the quote. If we are late, we tell you and give a new date. If the lead time is not met, you can cancel and get back what you paid, under the conditions of law 31-08.', 'Delivery: [[delivery areas and costs]]. Fitting at the Ben Guerir workshop: [[fitting terms]]. Check the parts on arrival and report any visible damage in writing within [[reporting time, for example 48 hours]].'] },
      { id: 'withdrawal', h: 'Right of withdrawal', p: ['For a distance sale, law 31-08 gives you 7 days from receipt to withdraw without giving a reason. What you paid is refunded within 15 days; return costs are yours.', 'Exception: this right does not apply to parts made to your specifications or clearly personalised (article 38 of law 31-08). Most of our parts are cut to your pickup\'s dimensions: the quote says clearly whether a part is made to measure, before you accept it.'] },
      { id: 'warranty', h: 'Warranties', p: ['All parts carry the legal warranty against hidden defects under the Code of Obligations and Contracts and law 31-08. RIVOSHIELD workshop warranty: [[warranty length and scope]].', 'Not covered: normal wear, misuse, loads above the stated limit, modification, or fitting by a third party.'] },
      { id: 'claims', h: 'Complaints and disputes', p: ['Write to {email} or on WhatsApp at {phone}. We answer within [[reply time, for example 7 working days]]. If no friendly agreement is reached, you can go to the competent courts under Moroccan law.'] },
    ],
  },
  notice: {
    label: 'Legal notice', title: 'Legal notice',
    metaTitle: 'Legal notice | RIVOSHIELD',
    desc: 'Publisher, publication manager and host of the RIVOSHIELD website.',
    intro: 'Information about the publisher and host of {site}.',
    sections: [
      { id: 'publisher', h: 'Publisher', ul: [
        'Trade name: RIVOSHIELD',
        'Legal name and form: [[legal name, company form, share capital]]',
        'Registered office: [[full address]], Ben Guerir, Morocco',
        'Trade register: [[RC number and court]]',
        'ICE: [[ICE number]] · Tax ID (IF): [[tax ID]] · Business tax: [[business tax number]]',
        'Phone and WhatsApp: {phone} · Email: {email}',
        'Publication manager: [[name of the publication manager]]',
      ] },
      { id: 'host', h: 'Hosting', ul: [
        'Website: GitHub Pages, GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.',
        'Customer accounts: Firebase Authentication, Google LLC, 1600 Amphitheatre Parkway, Mountain View, CA 94043, USA.',
      ] },
      { id: 'data', h: 'Personal data', p: ['Data processing is described in the privacy policy. CNDP filing: [[CNDP number]].'] },
      { id: 'credits', h: 'Credits', p: ['Design, drawings and photos: RIVOSHIELD. Display typeface: Synth by Taras Pasternak (Pasternak Fonts), 1001Fonts Free For Commercial Use licence. Text typeface: Readex Pro and Reem Kufi for Arabic headings (SIL Open Font License). Background videos: Mixkit.'] },
    ],
  },
  cookies: {
    label: 'Cookies', title: 'Cookies & local storage',
    metaTitle: 'Cookie policy | RIVOSHIELD',
    desc: 'RIVOSHIELD uses no advertising cookies and no analytics. Here is what the site keeps in your browser.',
    intro: 'RIVOSHIELD uses no advertising cookies, no third-party analytics and no social media pixel. The site keeps in your browser only what it needs to work, and counts visits with no cookie and no lasting id. That is why we do not show you a consent banner.',
    sections: [
      { id: 'list', h: 'What is stored', ul: [
        'rs-garage: the pickup you chose.',
        'rs-setup: your configuration (parts added).',
        'rs-lang and rs-theme: your language and appearance (light or dark).',
        'rs-signed-in, rs-email-link: whether you are signed in, and finishing an email-link sign-in.',
        'rs-order-draft: the order form in progress, so nothing is lost if you sign in halfway.',
        'rs-sid (sessionStorage): a random id for the "right now" counter. It is gone when you close the tab.',
        'Firebase (IndexedDB): your account session, if you sign in.',
      ], p: ['None of this is read by a third party or used to follow you across sites.'] },
      { id: 'third', h: 'Third-party services', p: ['Fonts are served from our own site. WhatsApp, Facebook and Instagram buttons are plain links: nothing loads from those services until you click. If you sign in with Google, Microsoft or Facebook, that service may set its own cookies during sign-in, under its own policy.'] },
      { id: 'control', h: 'Staying in control', p: ['You can clear everything with the "Clear data on this device" button in your account, or in your browser settings. The site then behaves as on your first visit.', 'If we ever add third-party analytics or advertising, we will ask for your consent first and update this page.'] },
    ],
  },
  accessibility: {
    label: 'Accessibility', title: 'Accessibility statement',
    metaTitle: 'Accessibility statement | RIVOSHIELD',
    desc: 'How accessible the RIVOSHIELD website is under WCAG 2.2, known limits, and how to report a problem.',
    intro: 'RIVOSHIELD wants everyone to be able to choose and order parts: by keyboard, with a screen reader, on a phone, in French, Arabic or English.',
    sections: [
      { id: 'status', h: 'Conformance status', p: ['Standard: WCAG 2.2, level AA (W3C). The site is partially conformant: most criteria are met, with the limits listed below.'] },
      { id: 'done', h: 'What is in place', ul: [
        'Text contrast of at least 4.5:1 in both the dark and light themes.',
        'Full keyboard navigation, a "Skip to content" link, visible focus.',
        'Less motion when your device asks for it (the "reduce motion" setting).',
        'Arabic shown right to left, language declared on every page.',
        'Touch targets of at least 44 pixels, pages readable at 200% zoom.',
      ] },
      { id: 'limits', h: 'Known limits', ul: [
        'The headline typeface covers the Latin alphabet only: Arabic headlines use another typeface.',
        'The animated background and 3D renders are decorative and have no text equivalent; all useful information is also in text.',
        'Some product photos do not yet have a detailed description.',
      ] },
      { id: 'method', h: 'How we checked', p: ['Automated axe-core tests on every page type, in both themes, then manual checks by keyboard and on a phone. Last review: December 2026.'] },
      { id: 'contact', h: 'Report a problem', p: ['Is a page blocking you? Write to {email} or on WhatsApp at {phone} with the page and the problem. We answer and give you the information or quote another way.'] },
    ],
  },
};

const ar = {
  updated: 'آخر تحديث: 10 دجنبر 2026',
  toc: 'في هذه الصفحة', others: 'معلومات قانونية', more: 'وثائق قانونية أخرى', todo: 'يُستكمل لاحقاً',
  privacy: {
    label: 'الخصوصية', title: 'الخصوصية وبياناتك',
    metaTitle: 'سياسة الخصوصية | RIVOSHIELD',
    desc: 'البيانات التي تجمعها RIVOSHIELD، ولماذا، ومدة الاحتفاظ بها، وكيف تمارس حقوقك وفق القانون 09-08.',
    intro: 'توضح هذه السياسة البيانات الشخصية التي تعالجها RIVOSHIELD عند استخدامك {site}، والغرض منها، وحقوقك. وهي تطبق القانون المغربي 09-08 المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي.',
    sections: [
      { id: 'controller', h: 'المسؤول عن المعالجة', p: ['RIVOSHIELD، [[الاسم القانوني والشكل القانوني]]، [[عنوان المقر]]، ابن جرير، المغرب. للتواصل بخصوص بياناتك: {email} أو واتساب {phone}.', 'التصريح لدى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP): [[رقم وصل أو إذن CNDP]].'] },
      { id: 'collect', h: 'ما نجمعه', ul: [
        'الحساب: الاسم والبريد الإلكتروني وصورة الملف، نتلقاها عند إنشاء حساب أو تسجيل الدخول عبر Google أو Microsoft أو Facebook. لا نتلقى جهات اتصالك ولا منشوراتك ولا كلمة مرورك.',
        'الطلبية: الاسم والهاتف والمدينة وعنوان التسليم إذا اخترت التوصيل، وطراز البيك أب ولونه، والقطع المختارة، وطريقة الأداء، والرسالة، إضافة إلى رقم الطلبية وثمنها وتتبعها (المراحل ورسائل الورشة). الطلبية مرتبطة بحسابك.',
        'عداد الزيارات: كل صفحة تُفتح تضيف 1 إلى مجموع اليوم. ولعرض عدد الزوار في هذه اللحظة، يرسل كل تبويب مفتوح، مرة كل 4 دقائق على الأكثر، معرّفاً عشوائياً وعنوان الصفحة والوقت. يبقى هذا المعرّف داخل التبويب (sessionStorage) ويختفي عند إغلاقه. لا نسجل عنوان IP ولا الحساب ولا بيانات المتصفح، ويُمسح السطر بعد ساعة على الأكثر من مغادرتك.',
        'على جهازك فقط: البيك أب المختار والتجهيز ومسودة الطلبية والقطع المحفوظة واللغة والمظهر. تبقى في ذاكرة متصفحك (انظر سياسة ملفات تعريف الارتباط).',
        'ما لا نجمعه: لا بيانات بنكية (لا يتم أي دفع على الموقع، والأداء نقداً)، ولا أدوات قياس زيارات تابعة للغير، ولا وسوم إعلانية.',
      ] },
      { id: 'why', h: 'لماذا وعلى أي أساس', ul: [
        'تسجيل دخولك والاحتفاظ بحسابك: تنفيذ الخدمة التي تطلبها.',
        'تحضير طلبيتك وصنعها وتسليمها وتتبعها، وإرسال عرض السعر: تنفيذ العقد والإجراءات السابقة له بطلب منك.',
        'مسك محاسبة المبيعات: التزام قانوني.',
        'عدّ الزيارات دون التعرف على أي شخص: المصلحة المشروعة لـ RIVOSHIELD في معرفة مدى استعمال الموقع (المادة 4 من القانون 09-08).',
        'إرسال عرض أو خبر إليك: فقط بموافقتك المسبقة كما تنص المادة 10 من القانون 09-08، ويمكنك سحبها في أي وقت.',
      ], p: ['لا نبيع بياناتك ولا نشاركها مع المعلنين.'] },
      { id: 'recipients', h: 'من يطّلع عليها', lead: ['فريق RIVOSHIELD الذي يعالج طلبيتك، ومزودونا التقنيون، فقط لتشغيل الخدمة:'], ul: [
        'Firebase Authentication (Google Cloud) للحسابات.',
        'Cloud Firestore (Google Cloud) للطلبيات وتتبعها وعداد الزيارات.',
        'GitHub Pages (GitHub, Inc.) لاستضافة الموقع، ويتلقى عنوان IP لكل زيارة مثل أي مستضيف.',
        'واتساب (Meta) أو خدمة بريدك الإلكتروني، عندما تختار مراسلتنا عبرها.',
      ] },
      { id: 'transfer', h: 'النقل خارج المغرب', p: ['قد تخزن Firebase وGitHub البيانات على خوادم خارج المغرب، منها الاتحاد الأوروبي والولايات المتحدة. يخضع هذا النقل للمادتين 43 و44 من القانون 09-08. مرجع CNDP للنقل: [[مرجع CNDP للنقل]].'] },
      { id: 'retention', h: 'مدة الاحتفاظ', ul: [
        'الحساب: ما دام موجوداً، ويُحذف خلال 30 يوماً من طلبك.',
        'الطلبيات الملغاة أو التي لم تكتمل: 3 سنوات بعد آخر تواصل، ثم تُحذف.',
        'الطلبيات المسلّمة والفواتير والوثائق المحاسبية: 10 سنوات كما تفرض مدونة التجارة.',
        'عداد «الآن»: يُمسح بعد ساعة على الأكثر من مغادرتك. ولا تحتوي المجاميع اليومية على أي معطيات شخصية.',
        'بيانات متصفحك: إلى أن تمسحها (زر في حسابك أو إعدادات المتصفح).',
      ] },
      { id: 'rights', h: 'حقوقك', p: ['يمنحك القانون 09-08 الحق في الإخبار (المادة 5)، والولوج إلى بياناتك (المادة 7)، وتصحيحها أو حذفها (المادة 8)، والتعرض على معالجتها لسبب مشروع أو على أي استقطاب تجاري (المادة 9). راسلنا على {email} من العنوان المرتبط بحسابك، ونرد خلال 30 يوماً.', 'يمكنك أيضاً تنزيل بياناتك من حسابك، وتقديم شكاية إلى CNDP (www.cndp.ma).'] },
      { id: 'delete', h: 'حذف حسابك', p: ['أرسل بريداً إلى {email} أو رسالة واتساب إلى {phone} بعنوان «حذف حسابي» من العنوان الذي تسجل به الدخول. نحذف حسابك وكل ما يرتبط به خلال 30 يوماً ونؤكد لك ذلك. إذا سجلت الدخول عبر Facebook يمكنك أيضاً إزالة RIVOSHIELD من إعدادات Facebook، التطبيقات والمواقع.'] },
      { id: 'security', h: 'الأمان', p: ['يُقدَّم الموقع عبر HTTPS فقط. تدير Firebase كلمات المرور ولا نطّلع عليها أبداً. يقتصر الولوج إلى الطلبات على من يعالجها.'] },
      { id: 'changes', h: 'التعديلات', p: ['نؤرخ كل نسخة من هذه السياسة أعلى الصفحة. وعند أي تغيير مهم نشير إليه أعلى هذه الصفحة.'] },
    ],
  },
  terms: {
    label: 'شروط الاستخدام', title: 'الشروط العامة للاستخدام',
    metaTitle: 'الشروط العامة للاستخدام | RIVOSHIELD',
    desc: 'قواعد استخدام موقع RIVOSHIELD وحساب الزبون وأداة التجهيز.',
    intro: 'تنظم هذه الشروط استخدام {site}. بتصفحك الموقع أو إنشائك حساباً فإنك تقبلها. تخضع المبيعات للشروط العامة للبيع.',
    sections: [
      { id: 'service', h: 'الخدمة', p: ['يعرض الموقع قطع RIVOSHIELD للبيك أب (واقيات الصدمات، الأغطية الصلبة، حوامل الصندوق والأمتعة)، ويتيح التحقق من التوافق وتحضير تجهيز وتقديم طلبية بحساب وتتبعها. الموقع مجاني ولا يتم أي دفع عليه: الأداء نقداً في الورشة أو عند التسليم.'] },
      { id: 'account', h: 'حسابك', ul: [
        'الحساب مخصص للراشدين أو للقاصرين بإذن من وليهم القانوني.',
        'تقدم معلومات صحيحة وتحافظ على سرية ولوجك. كل ما يتم من حسابك يُعتبر صادراً عنك.',
        'يمكنك إغلاق حسابك في أي وقت (انظر سياسة الخصوصية). ويمكننا تعليقه في حالة الاحتيال أو مخالفة هذه الشروط بعد إخبارك إلا في حالة الاستعجال.',
      ] },
      { id: 'use', h: 'الاستخدام المسموح', lead: ['تلتزم بألا:'], ul: [
        'تعطل عمل الموقع أو تحاول الوصول إلى بيانات ليست لك؛',
        'تستخرج الكتالوج آلياً أو تنسخه لأغراض تجارية؛',
        'ترسل طلبات كاذبة أو محتوى غير قانوني أو مسيئاً.',
      ] },
      { id: 'info', h: 'معلومات الموقع', p: ['تُقدَّم المقاسات والتوافق والصور بحسن نية. توضح الصور ثلاثية الأبعاد والرسوم مبدأ القطعة. يُؤكَّد التوافق الدقيق مع البيك أب والسعر في عرض السعر قبل أي تصنيع.'] },
      { id: 'ip', h: 'الملكية الفكرية', p: ['اسم وشعار RIVOSHIELD والتصاميم والصور والصور ثلاثية الأبعاد والنصوص وشيفرة الموقع ملك لـ RIVOSHIELD أو لأصحابها. يُمنع نسخها دون إذن كتابي. علامات السيارات المذكورة ملك لأصحابها وتُستعمل فقط لبيان التوافق.', 'يُستعمل خط Synth وفق رخصة 1001Fonts Free For Commercial Use (Taras Pasternak). مقاطع الفيديو الخلفية من Mixkit (رخصة Mixkit المجانية).'] },
      { id: 'liability', h: 'المسؤولية', p: ['نبذل جهدنا ليبقى الموقع متاحاً ودقيقاً دون أن نضمن عدم انقطاعه. لا تتحمل RIVOSHIELD مسؤولية الأضرار الناتجة عن استخدام مخالف لهذه الشروط، ولا مسؤولية محتوى المواقع الخارجية المرتبطة.'] },
      { id: 'electronic', h: 'المبادلات الإلكترونية', p: ['وفق القانون 53-05، للمراسلات عبر البريد الإلكتروني وواتساب ومن حسابك قوة الإثبات بيننا مثل الوثيقة المكتوبة.'] },
      { id: 'law', h: 'القانون المطبق', p: ['تخضع هذه الشروط للقانون المغربي. عند النزاع نبحث أولاً عن حل ودي، وإلا فالمحاكم المختصة هي التي يحددها القانون؛ وبالنسبة للمهنيين، المحكمة التجارية بـ [[مدينة المحكمة المختصة]].'] },
    ],
  },
  sale: {
    label: 'شروط البيع', title: 'الشروط العامة للبيع',
    metaTitle: 'الشروط العامة للبيع | RIVOSHIELD',
    desc: 'عروض الأسعار والأثمنة والتصنيع حسب المقاس والأداء والتسليم والضمان والتراجع لقطع RIVOSHIELD.',
    intro: 'تطبق هذه الشروط على كل طلبية لقطع RIVOSHIELD تتم من الموقع أو عبر واتساب أو البريد الإلكتروني، وهي تحترم القانون 31-08 القاضي بتحديد تدابير لحماية المستهلك.',
    sections: [
      { id: 'seller', h: 'البائع', p: ['RIVOSHIELD، [[الاسم القانوني]]، [[العنوان]]، ابن جرير، المغرب. السجل التجاري [[رقم السجل التجاري]]، ICE [[رقم ICE]]. للتواصل: {email}، واتساب {phone}.'] },
      { id: 'order', h: 'كيف تتم الطلبية', ul: [
        '1. بعد تسجيل الدخول إلى حسابك، تقدّم طلبيتك من الموقع: البيك أب والقطع وطريقة الأداء والمدينة. تتلقى رقماً (RS-…) وصفحة تتبع. ويمكنك أيضاً الطلب عبر واتساب أو البريد الإلكتروني.',
        '2. إذا كان لكل القطع ثمن معروض، تتم الطلبية بهذا الثمن. وإلا نحدد ثمن القطع «حسب عرض السعر» ونرسله إلى صفحة التتبع مع عرض سعر PDF: القطع والتشطيبات والثمن الإجمالي بالدرهم شاملاً الضرائب ومصاريف التسليم أو التركيب والأجل.',
        '3. نتصل بك للتحقق من مقاسات البيك أب. عندما تقبل الثمن (على الموقع أو كتابة) وننقل الطلبية إلى مرحلة «مؤكدة»، يُبرم العقد.',
        '4. تتابع بعد ذلك كل مرحلة في حسابك: مستلمة، مؤكدة، قيد الصنع، جاهزة، مسلّمة.',
        '5. ما دامت الطلبية في مرحلة «مستلمة»، يمكنك إلغاؤها بنفسك من صفحة التتبع دون مصاريف.',
      ], p: ['عرض السعر صالح لمدة [[مدة صلاحية عرض السعر، مثلاً 30 يوماً]].'] },
      { id: 'price', h: 'الأثمنة', p: ['الأثمنة المعروضة على الموقع بالدرهم المغربي شاملة جميع الضرائب. عبارة «السعر عند الطلب» تعني أن السعر يتوقف على طراز البيك أب والخيارات. الثمن المطبق هو ثمن العرض المقبول.'] },
      { id: 'payment', h: 'الأداء', p: ['لا يُطلب أي أداء على الموقع. يتم الأداء نقداً في ورشة بنجرير أو عند التسليم، حسب الاختيار المحدد في الطلبية. التسبيق عند الطلب: [[مبلغ أو نسبة التسبيق إن وُجد]]. ويُستحق الباقي عند تسليم القطع أو تركيبها.'] },
      { id: 'delivery', h: 'الأجل والتسليم والتركيب', p: ['يُحدَّد أجل التصنيع والتسليم في عرض السعر. عند أي تأخير نخبرك بتاريخ جديد. إذا لم يُحترم الأجل يمكنك إلغاء الطلبية واسترجاع ما دفعته وفق الشروط المنصوص عليها في القانون 31-08.', 'التسليم: [[مناطق ومصاريف التسليم]]. التركيب في ورشة ابن جرير: [[شروط التركيب]]. افحص القطع عند الاستلام وبلّغ كتابةً عن أي ضرر ظاهر خلال [[أجل التبليغ، مثلاً 48 ساعة]].'] },
      { id: 'withdrawal', h: 'حق التراجع', p: ['في البيع عن بعد، يمنحك القانون 31-08 أجل 7 أيام من الاستلام للتراجع دون تبرير، وتُرد المبالغ المدفوعة خلال 15 يوماً وتبقى مصاريف الإرجاع على عاتقك.', 'استثناء: لا يطبق هذا الحق على القطع المصنوعة وفق مواصفاتك أو المخصصة بشكل واضح (المادة 38 من القانون 31-08). تُقص معظم قطعنا حسب مقاسات البيك أب الخاص بك، ويوضح عرض السعر ما إذا كانت القطعة حسب المقاس قبل قبولك له.'] },
      { id: 'warranty', h: 'الضمانات', p: ['تستفيد جميع قطعنا من الضمان القانوني للعيوب الخفية المنصوص عليه في قانون الالتزامات والعقود والقانون 31-08. ضمان ورشة RIVOSHIELD: [[مدة ونطاق ضمان الورشة]].', 'لا يشمل الضمان: التآكل العادي، وسوء الاستعمال، والحمولة الزائدة عن الحد المبين، والتعديل أو التركيب من طرف الغير.'] },
      { id: 'claims', h: 'الشكايات والنزاعات', p: ['راسلنا على {email} أو عبر واتساب {phone}، ونرد خلال [[أجل الرد، مثلاً 7 أيام عمل]]. وفي غياب اتفاق ودي يمكنك اللجوء إلى المحاكم المختصة وفق القانون المغربي.'] },
    ],
  },
  notice: {
    label: 'إشعار قانوني', title: 'الإشعار القانوني',
    metaTitle: 'الإشعار القانوني | RIVOSHIELD',
    desc: 'ناشر موقع RIVOSHIELD ومدير النشر والمستضيف.',
    intro: 'معلومات عن ناشر ومستضيف {site}.',
    sections: [
      { id: 'publisher', h: 'الناشر', ul: [
        'الاسم التجاري: RIVOSHIELD',
        'الاسم والشكل القانوني: [[الاسم القانوني، الشكل القانوني، رأس المال]]',
        'المقر: [[العنوان الكامل]]، ابن جرير، المغرب',
        'السجل التجاري: [[رقم السجل التجاري والمحكمة]]',
        'ICE: [[رقم ICE]] · التعريف الضريبي: [[رقم التعريف الضريبي]] · الرسم المهني: [[رقم الرسم المهني]]',
        'الهاتف وواتساب: {phone} · البريد الإلكتروني: {email}',
        'مدير النشر: [[اسم مدير النشر]]',
      ] },
      { id: 'host', h: 'الاستضافة', ul: [
        'الموقع: GitHub Pages، GitHub, Inc.، 88 Colin P. Kelly Jr. Street، San Francisco، CA 94107، الولايات المتحدة.',
        'حسابات الزبناء: Firebase Authentication، Google LLC، 1600 Amphitheatre Parkway، Mountain View، CA 94043، الولايات المتحدة.',
      ] },
      { id: 'data', h: 'المعطيات الشخصية', p: ['معالجة المعطيات موضحة في سياسة الخصوصية. تصريح CNDP: [[رقم CNDP]].'] },
      { id: 'credits', h: 'الاعتمادات', p: ['التصميم والرسوم والصور: RIVOSHIELD. خط العناوين: Synth لـ Taras Pasternak (Pasternak Fonts)، رخصة 1001Fonts Free For Commercial Use. خط النصوص: Readex Pro، وخط العناوين العربية: Reem Kufi (رخصة SIL Open Font License). مقاطع الفيديو الخلفية: Mixkit.'] },
    ],
  },
  cookies: {
    label: 'ملفات تعريف الارتباط', title: 'ملفات تعريف الارتباط والتخزين المحلي',
    metaTitle: 'سياسة ملفات تعريف الارتباط | RIVOSHIELD',
    desc: 'لا تستعمل RIVOSHIELD ملفات إعلانية ولا أدوات قياس الزيارات. هذا ما يحفظه الموقع في متصفحك.',
    intro: 'لا تستعمل RIVOSHIELD أي ملفات تعريف ارتباط إعلانية ولا أداة قياس زيارات تابعة للغير ولا وسوم شبكات التواصل. يحفظ الموقع في متصفحك فقط ما يحتاجه ليعمل، ويعدّ الزيارات دون ملف تعريف ارتباط ولا معرّف دائم، ولهذا لا نعرض عليك شريط موافقة.',
    sections: [
      { id: 'list', h: 'ما يتم حفظه', ul: [
        'rs-garage: البيك أب الذي اخترته.',
        'rs-setup: تجهيزك (القطع المضافة).',
        'rs-lang وrs-theme: لغتك ومظهر الموقع (فاتح أو داكن).',
        'rs-signed-in وrs-email-link: معرفة ما إذا كنت متصلاً وإتمام الدخول عبر رابط البريد.',
        'rs-order-draft: استمارة الطلبية الجارية، حتى لا يضيع شيء إذا سجلت الدخول في منتصفها.',
        'rs-sid (sessionStorage): معرّف عشوائي لعداد «الآن»، يختفي عند إغلاق التبويب.',
        'Firebase (IndexedDB): جلسة حسابك إذا سجلت الدخول.',
      ], p: ['لا يقرأ أي طرف ثالث هذه العناصر ولا تُستعمل لتتبعك بين المواقع.'] },
      { id: 'third', h: 'خدمات الغير', p: ['الخطوط مستضافة على موقعنا. أزرار واتساب وFacebook وInstagram مجرد روابط ولا يُحمَّل منها شيء إلا عند النقر. إذا سجلت الدخول عبر Google أو Microsoft أو Facebook، قد تضع تلك الخدمة ملفاتها أثناء الدخول وفق سياستها.'] },
      { id: 'control', h: 'تحكم في بياناتك', p: ['يمكنك مسح كل شيء بزر «مسح بيانات هذا الجهاز» في حسابك أو من إعدادات المتصفح، فيعمل الموقع كما في زيارتك الأولى.', 'إذا أضفنا يوماً أداة قياس تابعة للغير أو إعلاناً فسنطلب موافقتك أولاً ونحدّث هذه الصفحة.'] },
    ],
  },
  accessibility: {
    label: 'إمكانية الوصول', title: 'تصريح إمكانية الوصول',
    metaTitle: 'تصريح إمكانية الوصول | RIVOSHIELD',
    desc: 'مستوى إمكانية الوصول لموقع RIVOSHIELD وفق WCAG 2.2، والحدود المعروفة، وكيف تبلغنا عن مشكل.',
    intro: 'تريد RIVOSHIELD أن يتمكن الجميع من اختيار قطعهم وطلبها: بلوحة المفاتيح، بقارئ الشاشة، على الهاتف، بالفرنسية أو العربية أو الإنجليزية.',
    sections: [
      { id: 'status', h: 'حالة المطابقة', p: ['المرجع: WCAG 2.2 المستوى AA (W3C). الموقع مطابق جزئياً: معظم المعايير محترمة مع الحدود المذكورة أدناه.'] },
      { id: 'done', h: 'ما هو مطبق', ul: [
        'تباين النصوص 4.5:1 على الأقل في المظهرين الداكن والفاتح.',
        'تنقل كامل بلوحة المفاتيح، ورابط «الانتقال إلى المحتوى»، وتركيز ظاهر.',
        'حركة أقل عندما يطلب جهازك ذلك (خيار «تقليل الحركة»).',
        'العربية من اليمين إلى اليسار واللغة مصرح بها في كل صفحة.',
        'مناطق لمس لا تقل عن 44 بكسل، وصفحات مقروءة بتكبير 200٪.',
      ] },
      { id: 'limits', h: 'حدود معروفة', ul: [
        'خط العناوين الكبيرة لاتيني فقط، والعناوين العربية تستعمل خطاً آخر.',
        'الخلفية المتحركة والصور ثلاثية الأبعاد زخرفية دون مقابل نصي، وكل المعلومات المفيدة متوفرة نصاً.',
        'بعض صور المنتجات لم تحصل بعد على وصف مفصل.',
      ] },
      { id: 'method', h: 'كيف تحققنا', p: ['اختبارات آلية axe-core على كل نوع من الصفحات وفي المظهرين، ثم فحص يدوي بلوحة المفاتيح وعلى الهاتف. آخر تقييم: دجنبر 2026.'] },
      { id: 'contact', h: 'الإبلاغ عن مشكل', p: ['هل تعيقك صفحة ما؟ راسلنا على {email} أو عبر واتساب {phone} مع ذكر الصفحة والمشكل. نرد عليك ونقدم لك المعلومة أو عرض السعر بطريقة أخرى.'] },
    ],
  },
};

export const LEGAL = { fr, en, ar };
