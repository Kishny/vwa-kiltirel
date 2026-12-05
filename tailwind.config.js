/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        vwa: {
          background: "#F5EEE4",

          // Fond de page, posé uniquement sur <body>.
          //
          // Distinct de `background`, qui sert aussi de couleur de
          // bordure et de texte à près de 190 endroits : l'éclaircir
          // aurait délavé tous les filets et tous les libellés clairs
          // posés sur fond sombre.
          //
          // Valeur = #F5EEE4 éclairci de 55 % vers le blanc. Le
          // filigrane est peint par-dessus ce fond (il est en -z-10,
          // donc au-dessus de l'arrière-plan du body et sous le
          // contenu) : il reste donc entièrement visible, là où un
          // voile blanc posé par-dessus l'aurait terni.
          page: "#FBF7F3",
          primary: "#1D5B6B", // bleu pétrole
          accent: "#C78C3B", // or / ocre
          dark: "#3B261D", // marron profond
          terracotta: "#C44B34",
          green: "#4B7A3D",
          blueSoft: "#2F7188",

          // >>> ajout pour les tags / badges
          primarySoft: "rgba(29, 91, 107, 0.08)",
          primarySoftHover: "rgba(29, 91, 107, 0.12)",
        },
      },
    },
  },
  plugins: [],
};
