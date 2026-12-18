export const WA_NUMBER = '242057982871';
export const WA_DISPLAY = '+242 05 798 28 71';

export function buildWaUrl(message: string): string {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function formatFcfa(amount: number): string {
  return `${amount.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} FCFA`;
}

export interface PainPointScenario {
  id: 'missed-call' | 'remade-dish' | 'dm-menu';
  indexLabel: string;
  shortTitle: string;
  headline: string;
  lossMetric: string;
  beforeTitle: string;
  beforeDetail: string;
  beforeImpact: string;
  afterTitle: string;
  afterDetail: string;
  afterImpact: string;
  solutionBadge: string;
  waMessage: string;
}

export const PAIN_POINTS: PainPointScenario[] = [
  {
    id: 'missed-call',
    indexLabel: '01',
    shortTitle: 'Appel manqué',
    headline: '20h15 en plein coup de feu : le téléphone sonne dans le vide.',
    lossMetric: 'Commandes perdues chaque soir',
    beforeTitle: 'Appels manqués pendant le service',
    beforeDetail:
      'La salle est pleine, l’équipe est débordée. Le client raccroche après 4 sonneries et commande chez le concurrent.',
    beforeImpact: 'Client perdu à vie',
    afterTitle: 'Commande encaissée 24h/24 sur ton site',
    afterDetail:
      'Le client parcourt tes plats avec photos, ajoute au panier et envoie sa commande déjà rédigée sur ton WhatsApp.',
    afterImpact: '100% des commandes captées',
    solutionBadge: 'Vitrine Web 24/7',
    waMessage:
      'Bonjour DARGAN, je perds des commandes par appel manqué. Je veux une solution sur-mesure pour mon restaurant.',
  },
  {
    id: 'remade-dish',
    indexLabel: '02',
    shortTitle: 'Plat refait',
    headline: '« Je voulais sans piment et avec alloco, pas des frites. »',
    lossMetric: 'Marge cuisine gaspillée',
    beforeTitle: 'Malentendu au téléphone ou en salle',
    beforeDetail:
      'Note griffonnée à la hâte ou vocal WhatsApp peu clair. La cuisine prépare le mauvais plat, il faut tout refaire.',
    beforeImpact: 'Double coût matière + retard',
    afterTitle: 'Ticket clair validé par le client',
    afterDetail:
      'Chaque option (accompagnement, sauce, cuisson, livraison ou sur place) est cochée avant l’envoi sur WhatsApp.',
    afterImpact: 'Zéro plat jeté, cuisine sereine',
    solutionBadge: 'Panier Zéro Erreur',
    waMessage:
      'Bonjour DARGAN, je veux éviter les erreurs de commande et plats refaits avec une solution adaptée.',
  },
  {
    id: 'dm-menu',
    indexLabel: '03',
    shortTitle: 'Menu en DM',
    headline: '« Bonjour, vous avez le menu ? C’est combien le poulet ? »',
    lossMetric: '45 min / jour perdues',
    beforeTitle: 'Envoyer les mêmes photos 30 fois par jour',
    beforeDetail:
      'Pendant que tu réponds aux DM Instagram et WhatsApp avec des captures floues, le client refroidit et part ailleurs.',
    beforeImpact: 'Temps gâché · Taux de fuite élevé',
    afterTitle: '1 lien + 1 QR Code qui convertit seul',
    afterDetail:
      'Un clic en bio ou un scan sur table : menu toujours à jour, bouton WhatsApp direct et carte de fidélité intégrée.',
    afterImpact: 'Réponse instantanée · Clients fidélisés',
    solutionBadge: 'QR Code & Wallet',
    waMessage:
      'Bonjour DARGAN, je veux arrêter d’envoyer mon menu en DM. Discutons de la solution pour mon commerce.',
  },
];

export interface OfferPackage {
  id: 'site' | 'qr' | 'combo';
  number: string;
  name: string;
  subtitle: string;
  pricingMode: string;
  highlightNote: string;
  features: string[];
  waMessage: string;
}

export const OFFER_PACKAGES: OfferPackage[] = [
  {
    id: 'site',
    number: '01',
    name: 'Vitrine Web & Panier WhatsApp',
    subtitle: 'Ta vitrine digitale ouverte 24h/24 qui prend les commandes sans appel manqué.',
    pricingMode: 'Devis sur-mesure selon ta carte',
    highlightNote: 'Démo gratuite avec tes vraies photos',
    features: [
      'Menu interactif avec tes plats, photos et options sans erreur',
      'Panier intelligent envoyé en 1 clic sur ton WhatsApp',
      'Localisation Google Maps Pointe-Noire et horaires en direct',
      'Adapté à la taille et aux besoins réels de ton restaurant',
    ],
    waMessage:
      'Bonjour DARGAN, je veux une Vitrine Web & Panier WhatsApp sur-mesure. Voici mon besoin :',
  },
  {
    id: 'qr',
    number: '02',
    name: 'QR Code Table & Fidélité Wallet',
    subtitle: 'Transforme chaque visiteur de passage en client régulier qui revient.',
    pricingMode: 'Tarif adapté au nombre de tables',
    highlightNote: 'Compatible Apple Wallet & Google Wallet',
    features: [
      'Chevalets QR Code premium conçus pour tes tables et comptoir',
      'Carte à tampons digitale jamais perdue dans le téléphone',
      'Notifications directes pour remplir tes jours calmes',
      'Accès immédiat au menu et aux avis Google en 1 scan',
    ],
    waMessage:
      'Bonjour DARGAN, je veux des QR Codes intelligents et la carte de fidélité digitale pour mon établissement.',
  },
  {
    id: 'combo',
    number: '03',
    name: 'Système Complet Restaurant',
    subtitle: 'La vitrine web + les QR Codes tables + la fidélité réunis dans une seule solution.',
    pricingMode: 'Solution complète sur devis WhatsApp',
    highlightNote: 'Démo personnalisée offerte avant tout engagement',
    features: [
      'Site web vendeur + prise de commande WhatsApp 24h/24',
      'QR Codes tables intelligents & carte de fidélité Wallet',
      'Zéro appel manqué, zéro plat refait, zéro DM répétitif',
      'Accompagnement direct et ajustements sur-mesure',
    ],
    waMessage:
      'Bonjour DARGAN, je veux le Système Complet Restaurant (Site + QR Code + Fidélité). Parlons-en sur WhatsApp.',
  },
];

export const COMMERCE_TYPES = [
  'Restaurant / Grill',
  'Fast-food / Burger',
  'Lounge / Glacier',
  'Traiteur / Pâtisserie',
] as const;

export const PRIORITY_GOALS = [
  'Stopper les appels manqués',
  'Éviter les plats refaits',
  'Automatiser les menus DM',
] as const;
