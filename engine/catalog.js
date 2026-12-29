// What kind of thing each piece is, so the Add and List tabs can keep all the lamps together, all the chairs, and so on.
import { PACKTYPE, PACKCATS } from './packs.js';
import { STUDIO_CATS, STUDIO_WORDS } from './studio-pack.js';
export const CATS = { desks: 'Desks', chairs: 'Chairs', lamps: 'Lamps', storage: 'Storage', tables: 'Tables', tech: 'Tech and TVs', rugs: 'Rugs', walls: 'On the wall', window: 'Window', plants: 'Plants', decor: 'Decor', film: 'Filming', beds: 'Beds', kitchen: 'Kitchen and bath', ...PACKCATS };
const LISTS = {
  desks: 'canedesk lacdesk blackdesk reddesk peddesk oakdesk exec desk standing ldesk longdesk pilldesk reeddesk keydesk curvedesk bossdesk',
  chairs: 'tickchair tickbench wingchair rollchair curvestool ladderchair tuftchair stripechair shell cant strap puff puffchair chair stool lounge sofa tanchair velvetchair taskchair ironchair recliner bosschair',
  lamps: 'caramellamp greenlamp marblelamp balllamp tierlamp triplelamp chromedome paperlamp redlamp steelpend conelamp mushroom arc globe armlight floorlamp desklamp school pyramidlamp tiltlamp brasscone yellowlamp pinklantern pleatlamp brasslamp sconcepic',
  storage: 'steelcab ivy fluted cubbies credenza wallunit file shelves bookcase wallshelf greencase tealcase oaklib keyshelf barcart',
  tables: 'drum glass side coffee',
  tech: 'studio lofkeys lofmouse macstudio monitor dual laptop tv tv65 tv75 tvfloor tvfloor65 tvtop tvtop65 crt crtkeys dialphone deskphone',
  rugs: 'bluerug rug juterug striperug checkrug',
  walls: 'grayprint adprint linedraw checkart blueart darkpaint mirror shapes toaster swatches greenframe whiteboard frame desertart letterart corkcheck circleposter suitprint goldframe bigart',
  window: 'printcurtains vblinds roller curtains blinds redcurtains',
  plants: 'paradise twistytree umbrellatree monstera fernbowl pinebonsai crock twigs snake plant smallplant orchid palm',
  decor: 'penset briefcase ashstand woodbin deskpad candle floorvase bookstack bowl rolls cutmat goblet bin flipclock custom',
  film: 'camera softbox backdrop micarm panel',
};
export const CAT = { ...PACKTYPE, ...Object.fromEntries([...Object.entries(STUDIO_CATS), ...Object.entries(LISTS)].flatMap(([c, l]) => l.split(' ').map(t => [t, c]))) };
// Other words the owner might search for
export const WORDS = { sofa: 'couch', monitor: 'screen display', dual: 'screens displays', studio: 'monitor screen apple', macstudio: 'computer apple', laptop: 'computer', credenza: 'cabinet', steelcab: 'sideboard credenza', bookcase: 'bookshelf', shelves: 'bookshelf', arc: 'floor light', globe: 'ceiling light', file: 'filing cabinet drawers', deskpad: 'mat', palm: 'tree', plant: 'tree', camera: 'tripod', bin: 'trash can', twistytree: 'schefflera', umbrellatree: 'schefflera', monstera: 'swiss cheese', crock: 'planter vase', fernbowl: 'planter', paradise: 'planter banana', woodbin: 'trash can', custom: 'my own box anything', ...STUDIO_WORDS };
export const FLOOR_COLORS = { today: '#837464', oak: '#c6a47a', walnut: '#5a3f2d', teal: '#1f4a50', green: '#234234', navy: '#1e2a47', blue: '#6f9bb0', cream: '#cfc1a2', chambray: '#9db0cf', slate: '#4a5459', carpet: '#3a3938', herring: '#a5743f', oxblood: '#5e1719', inlay: '#c89b62', terrazzo: '#a3a69f', concrete: '#a5a29c', checker: '#cdbb9d', stone: '#d8c6a8', clay: '#b0653f', cork: '#b98a5a', white: '#ded2bf' };
// The part that touches the floor or desk, as a share of the full width and depth, then how far it sits off center. Measured from the models.
export const BASE = {
  paradise: [.31, .35], twistytree: [.43, .74], umbrellatree: [.38, .45], monstera: [.25, .26], fernbowl: [.47, .47], pinebonsai: [.52, .8], twigs: [.33, .33], snake: [.8, .8], plant: [.52, .52], smallplant: [.57, .57], orchid: [.4, .4], palm: [.42, .42], floorvase: [.44, .44],
  s_olive: [.4, .4], g_olive: [.4, .4], g_pampas: [.45, .45],
  greenlamp: [.72, .86, -.14, 0], marblelamp: [.46, .46], balllamp: [.66, .66], tierlamp: [.43, .43], triplelamp: [.4, .4], chromedome: [.43, .43], redlamp: [.64, .64], mushroom: [.34, .34], conelamp: [.37, .37], arc: [.64, .17, 0, -.41], floorlamp: [.75, .75], desklamp: [.9, .45, 0, -.27], pyramidlamp: [.28, .28], tiltlamp: [.55, .55], brasscone: [.48, .48], yellowlamp: [.29, .29], pleatlamp: [.43, .43], brasslamp: [.52, .52],
};
export const LEAFY = new Set(['floorvase', ...(LISTS.plants + ' s_olive g_olive g_pampas').split(' ').filter(t => BASE[t])]); // Leaves bend, so only the pot stops at a wall
