// Narrow re-export of the trystero surface LocalTransfer uses.
//
// A bare `import('trystero')` hands the whole module namespace to the dynamic
// import, which defeats tree-shaking and ships every optional feature (~70 kB
// extra). Re-exporting only these two functions keeps the lazy chunk at the
// same size the static import used to produce.
export {getRelaySockets, joinRoom} from 'trystero';
