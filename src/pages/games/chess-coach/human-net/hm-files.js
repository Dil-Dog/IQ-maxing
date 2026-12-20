/* ABOUT THIS FILE
   Human move networks: where the file for each rating band is. Written by app-src/hm/pack.py; don't edit by hand.
*/
// The names carry a hash of the contents, so phones fetch a band again only when its network changes.
// HM1_FILE is the one network for every rating that picks the bots' moves (v173). The per-band files are still used by the review's game rating.
const HM1_FILE = "hm/hm-one-84deb7ea01.json";
const HM_FILES = {"400": "hm/hm-400-7ac591b7ed.json", "600": "hm/hm-600-32ad15404e.json", "800": "hm/hm-800-0511d8ba41.json", "1000": "hm/hm-1000-8a61608d8c.json", "1200": "hm/hm-1200-48aa7bfcea.json", "1400": "hm/hm-1400-fa6979d244.json", "1600": "hm/hm-1600-0c3acd4557.json", "1800": "hm/hm-1800-5b41223b25.json", "2000": "hm/hm-2000-e0cb82ddb5.json", "2200": "hm/hm-2200-3167eb9011.json", "2400": "hm/hm-2400-499d9f1d7e.json"};
