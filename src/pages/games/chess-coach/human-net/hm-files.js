/* ABOUT THIS FILE
   Human move network: where its file is.
*/
// The name carries a hash of the contents, so phones fetch it again only when the network changes.
// The older per-band files in hm/ are not used since v176; they stay there for phones still running an older version.
// HM1_FILE is the one network for every rating that picks the bots' moves (v173). The review's game rating uses it too (v176).
const HM1_FILE = "hm/hm-one-84deb7ea01.json";
