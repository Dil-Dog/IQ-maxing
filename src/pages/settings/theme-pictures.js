/* ABOUT THIS FILE
   Settings > Theme: a small picture of each theme, 96 by 128. Lab and Greek are the top of the real Today screen on an ordinary day, down to its whole Up next tile (assets/themes/, made by make/pictures.py there);
   Lab's red is a layer of its own, so it follows the accent. A theme still to come is a statue under a cloth. The look: theme-pictures.css. faceplates.js puts them on the theme keys.
*/
const themePicture = (() => {
  const CLOTH = "M47 14C58 13 64 21 64 31c0 6-2 9-1 13 2 6 11 8 14 18 3 11 2 24 5 37-4 4-7 1-10-1-4 5-8 4-11 0-4 5-9 5-13 1-4 4-9 4-13-1-4 4-8 4-11 0-3 3-6 4-10 1 3-13 2-26 5-37 3-10 12-12 14-18 1-4-1-7-1-13 0-10 5-17 15-17z";
  // a theme that is not made yet: a thing on a plinth under a cloth. That there is one to come, and nothing about how it will look.
  // It stands in a dark room, so the cloth is seen. Light from the upper left: a bright rim down that side, one deep fold where the cloth falls in, small ones beside it
  const soon = () => `<defs><linearGradient id="tpcl" x1="0" x2="1" y1="0" y2=".25"><stop class="c0"/><stop offset=".42" class="c1"/><stop offset="1" class="c2"/></linearGradient><linearGradient id="tpfd" x1="0" x2="1"><stop class="f0"/><stop offset=".3" class="f0"/><stop offset="1" class="f1"/></linearGradient></defs>
    <path class="fl" d="M0 112h96v16H0z"/><ellipse class="fs" cx="48" cy="117" rx="40" ry="4"/><path class="fr" d="M21 118h54l-4 10H25z"/><path class="pt" d="M22 96h52l5 5H17z"/><path class="pe" d="M17 101h62v5H17zM21 106h54v11H21z"/>
    <path fill="url(#tpcl)" d="${CLOTH}"/>
    <path class="cs" d="M57 17c5 3 7 8 7 14 0 6-2 9-1 13 2 6 11 8 14 18 3 11 2 24 5 37-4 4-7 1-10-1-2-15-3-31-10-41-5-8-6-12-4-20 1-7 1-13-1-20zM31 58c-2 13-3 27-7 40-2 2-4 2-6 1 4-12 6-28 13-41z"/>
    <path fill="url(#tpfd)" d="M44 44c6 5 8 14 9 24 1 11 1 22 0 33-3 1-7 1-10-2 3-13 5-24 5-34 0-8-1-15-4-21z"/><path class="cs" d="M37 57c-1 14-3 28-7 41l-3.500 1.500c5-14 7-28 10.500-42.500zM66 66c4 10 5 21 7 33l-4 .8c-1-12-1.500-23-3-33.800zM35 34c6 6 18 7 26 1-6 9-20 9-26-1z"/><path class="ch" d="M31.500 66c-1.500 12-3.500 22-6.500 32l-2.400.6c3.500-11 6-21 8.900-32.600zM40.500 60c0 13-1.500 26-4 38l-2.500.8c3-13 5-26 6.500-38.800zM64 63c3 12 4 24 5 36l-2 .6c-.5-13-1.500-25-3-36.600zM41 18c-3 6-3 14-1 22-4-7-4-16 1-22z"/><path class="ch" d="M53.500 66c1.500 12 1.500 24 .3 35l3-.6c1-13 .3-25-3.300-34.400z"/>
    <path class="rim" d="M46 14.800C36 15.500 32.800 23 32.800 31c0 6 2 9 1 13-2 6-11 8-14 18-3 11-2.200 22-4.600 34"/><path class="rim2" d="M63.800 27c.4 7-2 12-1 17 2 6 11 8 14 18 2.600 10 2 21 4.200 33"/>`;
  return k => k === "soon" ? `<svg class="tp soon" viewBox="0 0 96 128" aria-hidden="true">${soon()}</svg>` : `<span class="tp ${k}" aria-hidden="true"></span>`;
})();
