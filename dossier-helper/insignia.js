/* Rank insignia data.
 * Source album: https://img.storp.org/album/Starfleet.XU2
 *
 * Each faction has:
 *   name     display name
 *   aliases  other ways it might be written in a "Faction" line
 *   icons    faction emblems (not used in the markup yet)
 *   ranks    lowest to highest. code = album grade, abbr = what prints in the dossier,
 *            aliases = other spellings to match from the "Rank" line in the plaintext.
 */

const IMG_BASE = 'https://img.storp.org/images/2026/11/29/';

const INSIGNIA = {
  starfleet: {
    name: 'Starfleet',
    aliases: ['SF', 'Starfleet', 'Star Fleet'],
    icons: {
      default:  IMG_BASE + 'SF_Icon939d7e33740dd667.png',
      command:  IMG_BASE + 'SF_Icon_Cmdc6bfb8334552bf98.png',
      science:  IMG_BASE + 'SF_Icon_Sci46aab853e1559a2b.png',
      engineering: IMG_BASE + 'SF_Icon_Eng0688e7be36ce2c4d.png',
      enlisted: IMG_BASE + 'SF_Enlisted1f9e19be6a314b46.png',
    },
    ranks: [
      { code: 'CDT1', abbr: 'CDT',  name: 'Cadet, 1st Year', url: IMG_BASE + 'SF_CDT13110528fc45d77d3.png' },
      { code: 'CDT2', abbr: 'CDT',  name: 'Cadet, 2nd Year', url: IMG_BASE + 'SF_CDT2a2a79c335f44702b.png' },
      { code: 'CDT3', abbr: 'CDT',  name: 'Cadet, 3rd Year', url: IMG_BASE + 'SF_CDT3bbe6a695ce715b09.png' },
      { code: 'CDT4', abbr: 'CDT',  name: 'Cadet, 4th Year', url: IMG_BASE + 'SF_CDT4724d090b832f76eb.png' },

      { code: 'E1', abbr: 'CRW',  name: 'Crewman',                  url: IMG_BASE + 'SF_E1_CRW8dd655333bebdd84.png', aliases: ['CRMN'] },
      { code: 'E5', abbr: 'PO2',  name: 'Petty Officer 2nd Class',  url: IMG_BASE + 'SF_E5_PO26a3f4cf4845c5d1d.png' },
      { code: 'E6', abbr: 'PO1',  name: 'Petty Officer 1st Class',  url: IMG_BASE + 'SF_E6_PO1a5688a848e42904b.png' },
      { code: 'E7', abbr: 'CPO',  name: 'Chief Petty Officer',      url: IMG_BASE + 'SF_E7_CPOf533c7983ed1f655.png' },
      { code: 'E8', abbr: 'SCPO', name: 'Senior Chief Petty Officer', url: IMG_BASE + 'SF_E8_SCPO70e23e78d11371b1.png' },
      { code: 'E9', abbr: 'MCPO', name: 'Master Chief Petty Officer', url: IMG_BASE + 'SF_E9_MCPOb66a670fe6544b9b.png' },

      { code: 'W1', abbr: 'WO1',  name: 'Warrant Officer',          url: IMG_BASE + 'SF_W1_WO19a12d91f8ccfc5cb.png', aliases: ['WO'] },
      { code: 'W2', abbr: 'CWO2', name: 'Chief Warrant Officer 2',  url: IMG_BASE + 'SF_W2_CWO24dff03ad5e95c23a.png' },
      { code: 'W3', abbr: 'CWO3', name: 'Chief Warrant Officer 3',  url: IMG_BASE + 'SF_W3_CWO3d840d7a22fe0853b.png' },
      { code: 'W4', abbr: 'CWO4', name: 'Chief Warrant Officer 4',  url: IMG_BASE + 'SF_W4_CWO4dfa73f10854564b6.png' },
      { code: 'W5', abbr: 'CWO5', name: 'Chief Warrant Officer 5',  url: IMG_BASE + 'SF_W5_CWO5f7e771a28be60d8e.png' },

      { code: 'O1',  abbr: 'ENS',  name: 'Ensign',                  url: IMG_BASE + 'SF_O1_ENS971877906cbade0d.png' },
      { code: 'O2',  abbr: 'LTJG', name: 'Lieutenant Junior Grade', url: IMG_BASE + 'SF_O2_LTJG4afca937c8feab48.png', aliases: ['LT JG', 'LT(JG)', 'Lieutenant (JG)'] },
      { code: 'O3',  abbr: 'LT',   name: 'Lieutenant',              url: IMG_BASE + 'SF_O3_LT12f175f9fb5e06d9.png' },
      { code: 'O4',  abbr: 'LCDR', name: 'Lieutenant Commander',    url: IMG_BASE + 'SF_O4_LCDR0f817a32d5a825b7.png', aliases: ['LTCDR', 'LT CMDR'] },
      { code: 'O5',  abbr: 'CMDR', name: 'Commander',               url: IMG_BASE + 'SF_O5_CMDR4abbb84473c02a49.png', aliases: ['CDR'] },
      { code: 'O6',  abbr: 'CAPT', name: 'Captain',                 url: IMG_BASE + 'SF_O6_CAPT96125fd4b2d6414e.png', aliases: ['CPT'] },
      { code: 'O7',  abbr: 'RDML', name: 'Rear Admiral Lower Half', url: IMG_BASE + 'SF_O7_RDMLad2df726d19b358c.png', aliases: ['COMM', 'Commodore'] },
      { code: 'O8',  abbr: 'RADM', name: 'Rear Admiral',            url: IMG_BASE + 'SF_O8_RADM9e5381902dced243.png', aliases: ['Rear Admiral Upper Half'] },
      { code: 'O9',  abbr: 'VADM', name: 'Vice Admiral',            url: IMG_BASE + 'SF_O9_VADM4b09025a49ae1009.png' },
      { code: 'O10', abbr: 'ADM',  name: 'Admiral',                 url: IMG_BASE + 'SF_O10_ADM90ad7e47ac6b530f.png' },
      { code: 'O11', abbr: 'FADM', name: 'Fleet Admiral',           url: IMG_BASE + 'SF_O11_FADM6eab992f0fc7c1ea.png' },
    ],
  },

  // Source album: https://img.storp.org/album/KDF.vLM
  kdf: {
    name: 'Klingon Defense Force',
    aliases: ['KDF', 'Klingon', 'Klingon Defence Force'],
    icons: {
      default:     IMG_BASE + 'KDF_Icon23633ac2647173f1.png',
      command:     IMG_BASE + 'KDF_Icon_CMDaa023ad7a23428b2.png',
      science:     IMG_BASE + 'KDF_Icon_Sci9d5b37df79454478.png',
      engineering: IMG_BASE + 'KDF_Icon_Eng2021d3811cad2ce6.png',
      enlisted:    IMG_BASE + 'KDF_Enlisted8e2d835c7674769c.png',
    },
    ranks: [
      { code: 'O1',  abbr: 'ENS',    name: 'Ensign',               url: IMG_BASE + 'KDF_O1_ENSaf2d2462e780ae92.png' },
      { code: 'O3',  abbr: 'LT',     name: 'Lieutenant',           url: IMG_BASE + 'KDF_O3_LT52e13db574bdd9f7.png' },
      { code: 'O4',  abbr: 'LCDR',   name: 'Lieutenant Commander', url: IMG_BASE + 'KDF_O4_LCDRc25a8c89c8bc6ba5.png', aliases: ['LTCDR', 'LT CMDR'] },
      { code: 'O5',  abbr: 'CMDR',   name: 'Commander',            url: IMG_BASE + 'KDF_O5_CMDRf21c147dd25e6990.png', aliases: ['CDR'] },
      { code: 'O6',  abbr: 'CAPT',   name: 'Captain',              url: IMG_BASE + 'KDF_O6_CAPTf24854ada01af413.png', aliases: ['CPT'] },
      { code: 'O7',  abbr: 'BGEN',   name: 'Brigadier General',    url: IMG_BASE + 'KDF_O7_BGEN074232908752b309.png', aliases: ['BG', 'BRIGGEN'] },
      { code: 'O8',  abbr: 'MAJGEN', name: 'Major General',        url: IMG_BASE + 'KDF_O8_MAJGEN89d39d3b836ae95b.png', aliases: ['MG'] },
      { code: 'O9',  abbr: 'LTGEN',  name: 'Lieutenant General',   url: IMG_BASE + 'KDF_O9_LTGENeef350277a601b4c.png', aliases: ['LG'] },
      { code: 'O10', abbr: 'GEN',    name: 'General',              url: IMG_BASE + 'KDF_O10_GENe7e407c0ae4937d4.png' },
      { code: 'O11', abbr: 'FADM',   name: 'Fleet Admiral',        url: IMG_BASE + 'KDF_O11_FADM16587e091a3ea9d8.png' },
    ],
  },

  // Source album: https://img.storp.org/album/RRF.vQN
  rrf: {
    name: 'Romulan Republic',
    aliases: ['RRF', 'RR', 'Romulan', 'Romulan Republic Fleet'],
    icons: {
      default:     IMG_BASE + 'RRF_Icon06b4f690af19757a.png',
      command:     IMG_BASE + 'RRF_Icon_CMD864a4547984137e9.png',
      science:     IMG_BASE + 'RRF_Icon_Scie41c1a7a08830cfb.png',
      engineering: IMG_BASE + 'RRF_Icon_Eng056ae2834e411697.png',
      enlisted:    IMG_BASE + 'RRF_Enlistedeeeab8094dc38367.png',
    },
    ranks: [
      { code: 'O1',  abbr: 'ENS',    name: 'Ensign',          url: IMG_BASE + 'RRF_O1_ENS1d435e5c415ef90a.png' },
      { code: 'O2',  abbr: 'SUBLT',  name: 'Sub-Lieutenant',  url: IMG_BASE + 'RRF_O2_SUBLTc85b36e56015a35c.png' },
      { code: 'O3',  abbr: 'LT',     name: 'Lieutenant',      url: IMG_BASE + 'RRF_O3_LT4917a010f867c20d.png' },
      { code: 'O4',  abbr: 'CENT',   name: 'Centurion',       url: IMG_BASE + 'RRF_O4_CENTfcd839dd4d3d204c.png' },
      { code: 'O5',  abbr: 'SCDR',   name: 'Sub-Commander',   url: IMG_BASE + 'RRF_O5_SCDR91e3f23b1f6a7a19.png', aliases: ['SUBCDR', 'SUBCMDR'] },
      { code: 'O6',  abbr: 'CDR',    name: 'Commander',       url: IMG_BASE + 'RRF_O6_CDRca010a2997096c54.png', aliases: ['CMDR'] },
      { code: 'O7',  abbr: 'WCDR',   name: 'Wing Commander',  url: IMG_BASE + 'RRF_O7_WCDRc431818f7c3f1e9e.png', aliases: ['WCMDR'] },
      { code: 'O8',  abbr: 'SUBADM', name: 'Sub-Admiral',     url: IMG_BASE + 'RRF_O8_SUBADM472ebffdf3b09e26.png' },
      { code: 'O9',  abbr: 'ADM',    name: 'Admiral',         url: IMG_BASE + 'RRF_O9_ADMcc8ed4a5db0d38ad.png' },
      { code: 'O10', abbr: 'SrADM',  name: 'Senior Admiral',  url: IMG_BASE + 'RRF_O10_SrADM50126924d7023cdf.png', aliases: ['SRADM', 'SADM'] },
      { code: 'O11', abbr: 'FADM',   name: 'Fleet Admiral',   url: IMG_BASE + 'RRF_O11_FADM60f4b25b2305d18a.png' },
    ],
  },

  maco: {
    name: 'MACO',
    aliases: ['MACO', 'M.A.C.O.', 'Military Assault Command Operations'],
    icons: {},
    ranks: [
      { code: 'O7',  abbr: 'BGEN',   name: 'Brigadier General', url: IMG_BASE + 'MACO_O7_BGEN4c2aafe7addc163f.png', aliases: ['BG', 'BRIGGEN'] },
      { code: 'O8',  abbr: 'MAJGEN', name: 'Major General',     url: IMG_BASE + 'MACO_O8_MAJGEN90f8d35da1e635fa.png', aliases: ['MG'] },
      { code: 'O9',  abbr: 'LTGEN',  name: 'Lieutenant General', url: IMG_BASE + 'MACO_O9_LTGEN1fd7393b194a5202.png', aliases: ['LG'] },
      { code: 'O10', abbr: 'GEN',    name: 'General',           url: IMG_BASE + 'MACO_O10_GENd356586b5cf65eef.png' },
    ],
  },

  fdc: {
    name: 'Federation Diplomatic Corps',
    aliases: ['FDC', 'Diplomatic Corps', 'Federation Diplomatic Corps'],
    icons: {},
    ranks: [
      { code: '1', abbr: 'Attaché',    name: 'Attaché',    url: IMG_BASE + 'FDC_1_Attachee6debb6b9b5e025a.png', aliases: ['Attache'] },
      { code: '2', abbr: 'Consul',     name: 'Consul',     url: IMG_BASE + 'FDC_2_Consul0570bb37c60fb6c3.png' },
      { code: '3', abbr: 'Envoy',      name: 'Envoy',      url: IMG_BASE + 'FDC_3_Envoy254dba2f6ddbced6.png' },
      { code: '4', abbr: 'Ambassador', name: 'Ambassador', url: IMG_BASE + 'FDC_4_Ambassador979a2313045ac412.png' },
    ],
  },
};

// ---------- Lookup helpers ----------

// Uppercase and drop spaces, periods, parentheses and hyphens so "Lt. (jg)" == "LTJG".
const normRank = (s) => (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toUpperCase().replace(/[\s.()\-_]/g, '');

function findFaction(text) {
  const n = normRank(text);
  if (!n) return null;
  for (const [key, f] of Object.entries(INSIGNIA)) {
    if (normRank(key) === n || normRank(f.name) === n || (f.aliases || []).some(a => normRank(a) === n)) return key;
  }
  return null;
}

function findRank(factionKey, text) {
  const f = INSIGNIA[factionKey];
  const n = normRank(text);
  if (!f || !n) return null;
  return f.ranks.find(r =>
    [r.abbr, r.name, r.code, ...(r.aliases || [])].some(x => normRank(x) === n)) || null;
}

function rankByCode(factionKey, code) {
  const f = INSIGNIA[factionKey];
  return f ? f.ranks.find(r => r.code === code) || null : null;
}

if (typeof module !== 'undefined') module.exports = { INSIGNIA, findFaction, findRank, rankByCode };