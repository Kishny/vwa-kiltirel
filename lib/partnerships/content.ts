// lib/partnerships/content.ts
// =========================================================
// Contenu éditorial de la page Partenaires & Mécènes.
//
// Tout est rédigé à partir du cahier des charges de
// l'association : aucun partenaire, témoignage, chiffre ou
// avantage fiscal n'est inventé ici. Les éléments qui dépendent
// de données réelles (partenaires, indicateurs, documents,
// témoignages) viennent de la base, pas de ce fichier.
// =========================================================

import type { SupportType } from "@/lib/partnerships/constants";

export type SupportOffer = {
  type: SupportType;
  title: string;
  description: string;
  examples: string[];
};

export const SUPPORT_OFFERS: SupportOffer[] = [
  {
    type: "mecenat_financier",
    title: "Mécénat financier",
    description:
      "Soutenir financièrement les projets culturels, les ateliers, les événements et les actions de transmission.",
    examples: [
      "Financer un atelier de danse ou de musique sur une saison",
      "Prendre en charge la location d'une salle ou d'une scène",
      "Soutenir la création d'un spectacle",
    ],
  },
  {
    type: "mecenat_competences",
    title: "Mécénat de compétences",
    description:
      "Mettre à disposition des connaissances et des compétences professionnelles au service de l'association.",
    examples: [
      "Accompagnement en communication ou en design",
      "Conseil juridique ou comptable",
      "Captation photo et vidéo de nos événements",
    ],
  },
  {
    type: "mecenat_nature",
    title: "Mécénat en nature",
    description:
      "Fournir du matériel, des costumes, des instruments, des équipements, des supports d'impression ou des espaces.",
    examples: [
      "Prêt d'instruments ou de matériel de sonorisation",
      "Dons de tissus et de costumes traditionnels",
      "Impression d'affiches et de programmes",
    ],
  },
  {
    type: "sponsoring",
    title: "Sponsoring événementiel",
    description:
      "Accompagner un événement culturel dans le cadre d'une collaboration comprenant des contreparties commerciales définies contractuellement.",
    examples: [
      "Visibilité de votre marque sur un événement",
      "Présence sur les supports de communication",
      "Espace dédié lors d'une manifestation",
    ],
  },
  {
    type: "institutionnel",
    title: "Partenariat institutionnel",
    description:
      "Collaborer avec des collectivités, des établissements publics, des organismes culturels et des institutions.",
    examples: [
      "Conventionnement avec une collectivité",
      "Co-construction d'actions sur un territoire",
      "Accueil de l'association dans un équipement public",
    ],
  },
  {
    type: "culturel",
    title: "Partenariat culturel et artistique",
    description:
      "Construire des projets communs avec des artistes, des compagnies, des associations, des écoles et des structures culturelles.",
    examples: [
      "Création partagée entre artistes et bénévoles",
      "Résidence ou atelier commun",
      "Programmation croisée entre structures",
    ],
  },
];

export type ValueCard = { title: string; description: string };

export const VISION_VALUES: ValueCard[] = [
  {
    title: "Préservation culturelle",
    description:
      "Protéger des savoir-faire, des répertoires et des gestes qui ne survivent que s'ils continuent d'être pratiqués.",
  },
  {
    title: "Transmission intergénérationnelle",
    description:
      "Créer les occasions où les aînés transmettent, et où les plus jeunes s'approprient à leur tour.",
  },
  {
    title: "Diversité et inclusion",
    description:
      "Ouvrir nos rendez-vous à tous les publics, quels que soient l'origine, l'âge ou le parcours.",
  },
  {
    title: "Engagement collectif",
    description:
      "Avancer avec des bénévoles, des artistes, des familles et des structures qui portent le projet ensemble.",
  },
];

export const WHY_SUPPORT: ValueCard[] = [
  {
    title: "Des patrimoines préservés",
    description:
      "Danses, musiques, langues et tenues traditionnelles continuent d'exister parce que des lieux et des moments leur sont consacrés.",
  },
  {
    title: "Une transmission réelle",
    description:
      "Nos ateliers mettent en relation celles et ceux qui savent et celles et ceux qui apprennent.",
  },
  {
    title: "Une dynamique locale",
    description:
      "Les actions se déroulent à Tours et en Touraine, au bénéfice des habitants du territoire.",
  },
  {
    title: "Un accès ouvert à la culture",
    description:
      "Plusieurs rendez-vous sont gratuits ou à tarif réduit, afin que le coût ne soit pas un obstacle.",
  },
  {
    title: "Des rencontres interculturelles",
    description:
      "Nos événements réunissent des publics qui, sans cela, se croiseraient peu.",
  },
  {
    title: "Des projets identifiables",
    description:
      "Vous soutenez une action précise, dont vous pouvez suivre la réalisation.",
  },
];

export type ProcessStep = { number: string; title: string; description: string };

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: "01",
    title: "Prise de contact",
    description:
      "Vous nous présentez vos motivations et le projet de collaboration que vous envisagez.",
  },
  {
    number: "02",
    title: "Échange et découverte",
    description:
      "Nous organisons un échange afin d'identifier nos objectifs communs et vos besoins.",
  },
  {
    number: "03",
    title: "Construction du partenariat",
    description:
      "Nous définissons ensemble les modalités de l'engagement et nous formalisons la collaboration.",
  },
  {
    number: "04",
    title: "Mise en œuvre et suivi",
    description:
      "Le partenariat se concrétise à travers des actions, des projets et un suivi adapté.",
  },
];

export type FaqItem = { question: string; answer: string };

/**
 * Les réponses juridiques et fiscales restent prudentes : tant que
 * l'éligibilité au mécénat n'est pas officiellement confirmée, aucune
 * réduction d'impôt n'est annoncée.
 */
export const PARTNERSHIP_FAQ: FaqItem[] = [
  {
    question: "Comment devenir partenaire de Vwa Kiltirèl ?",
    answer:
      "Remplissez le formulaire de cette page en décrivant votre structure et le type de soutien envisagé. Nous revenons vers vous pour en discuter et définir ensemble le cadre de la collaboration.",
  },
  {
    question: "Quelle est la différence entre un partenaire, un mécène et un sponsor ?",
    answer:
      "Un mécène apporte un soutien sans contrepartie commerciale directe. Un sponsor accompagne un événement dans le cadre d'une collaboration comprenant des contreparties définies contractuellement. Un partenaire, plus largement, construit un projet avec nous : cela peut être institutionnel, culturel, technique ou associatif.",
  },
  {
    question: "Une petite entreprise peut-elle soutenir l'association ?",
    answer:
      "Oui. La taille de la structure n'entre pas en compte. Un commerce de quartier qui imprime nos affiches ou qui prête un espace rend un service aussi réel qu'un soutien financier important.",
  },
  {
    question: "Un particulier peut-il devenir mécène ?",
    answer:
      "Oui. Un particulier peut apporter un soutien financier, matériel ou en compétences. Vous pouvez également passer par la page Don, ou devenir membre de l'association.",
  },
  {
    question: "Est-il possible de soutenir un seul événement ?",
    answer:
      "Tout à fait. Un partenariat peut porter sur une seule manifestation, sans engagement au-delà. Indiquez simplement l'événement concerné dans le formulaire.",
  },
  {
    question: "Puis-je proposer du matériel ou des compétences plutôt que de l'argent ?",
    answer:
      "Oui, et c'est souvent très précieux. Instruments, costumes, matériel de sonorisation, impression, photographie, conseil juridique ou comptable : ces apports répondent à des besoins concrets.",
  },
  {
    question: "Existe-t-il un montant minimum de soutien ?",
    answer:
      "Non. Il n'y a aucun seuil. Le champ « montant envisagé » du formulaire est facultatif et purement indicatif : il nous aide seulement à préparer l'échange.",
  },
  {
    question: "Comment les contributions sont-elles utilisées ?",
    answer:
      "Elles financent les actions culturelles de l'association : ateliers, événements, matériel, costumes, locations de salles et actions de transmission. Nous pouvons vous indiquer précisément l'affectation du soutien que vous apportez.",
  },
  {
    question: "Comment les partenaires sont-ils valorisés ?",
    answer:
      "Les organisations qui le souhaitent apparaissent sur cette page avec leur logo et une présentation de leur contribution. Aucun logo n'est publié sans votre autorisation écrite. Selon la nature du partenariat, une visibilité sur nos supports de communication peut également être prévue.",
  },
  {
    question: "Un partenariat peut-il être renouvelé ?",
    answer:
      "Oui. Nous faisons un point à l'échéance pour décider ensemble de poursuivre, de faire évoluer la collaboration ou d'y mettre fin.",
  },
  {
    question: "Les dons ouvrent-ils droit à une réduction fiscale ?",
    answer:
      "Nous ne communiquons pas d'information sur ce point tant que l'éligibilité de l'association au régime du mécénat n'a pas été officiellement confirmée. Dès que ce sera le cas, l'information figurera clairement ici et sur la page Don. Dans l'intervalle, les soutiens sont à considérer comme un engagement volontaire.",
  },
];
