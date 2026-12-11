/* Story text lives here. Edit the words between quotes to change a line. */
window.TreeStory = {
  title: 'Desiree & the Usual Suspects',
  episode: 'A Very Merry Cat-astrophe',
  opening: 'Something is skittering across the bathroom floor, beyond the open doorway. Jose stirs beside you.',
  rooms: {
    bedroomEmpty: 'The bluish-green comforter is rumpled. Jose is in bed. The sound is coming from beyond the open doorway.',
    bedroom: 'The bluish-green comforter is rumpled. Jose is in bed, and Tippie has made herself comfortable beside him.',
    bathroom: 'Max bats your gold St. Nicholas ornament across the linoleum. It is broken and cracked. You have had it since you were born. Arlo watches quietly.',
    kitchen: 'The glitter trail continues across the parquet floor, toward the living room.',
    living: 'The little tree has fallen from its cabinet. Lights, ornaments, decorations, and the tree gown cover the cream carpet.'
  },
  clues: {
    escape: { title: 'Max escapes with the ornament', caption: 'You pick up your broken gold St. Nicholas ornament. Its glitter catches the light.' },
    paws: { title: 'Max bats the ornament', caption: 'Gold glitter on Max’s paws. He squirms.' },
    gown: { title: 'Tippie pulls down the tree', caption: 'Bite marks in the tree gown! Tippie cannot reach the ornaments, but she can grab the gown at the base.' },
    nose: { title: 'The ornament lands on Tippie', caption: 'Glitter on Tippie’s face and nose.' }
  },
  clueSearch: '“Let’s look for clues about what happened. I’ll check every room and each rascally pet.”',
  mirrorJoke: 'I recognize that woman. She used to have intact Christmas decorations.',
  hookJoke: 'Excellent. The least breakable decoration survived.',
  squirrelChat: [['Jose','Should we question the squirrel?'],['Desiree','No. He’s already laughing at us.'],['Jose','Well, I have a theory about our furry suspects...'],['Jose','Tough crowd.']],
  kitchenArloJoke: 'Supervising, Arlo? Or has Max recruited you as his snack accomplice?',
  kitchenMaxJoke: 'Oh, now you’re helping? Funny how the clues always lead you to the fridge. Arlo, did Max put you up to this?',
  afterTippie: '“Oh, Max, have you been playing with my ornament?”',
  entranceYell: '“Max! Why?! You little rat!”',
  arlo: 'Prrrr…',
  arloObservation: 'Not a speck of glitter on Arlo. Bigger, fluffier, and so very mellow.',
  petSpeech: { max: 'Mrrr—MEOW!', tippie: 'Whiiiine…' },
  jokes: [
    { setup: 'Why isn’t Arlo in trouble?', reply: 'Why, Jose?', punchline: 'He’s just the purr-son who witnessed it.' },
    { setup: 'Why did Tippie pull down the tree?', reply: 'I don’t know. Why?', punchline: 'She wanted to branch out.' },
    { setup: 'I asked the cats to help decorate.', reply: 'And what did they say?', punchline: 'They had other purr-iorities.' }
  ],
  observations: {
   magnet: 'A little house magnet reads “Home Sweet Home.” It has survived the morning so far.',
   decoration: 'A stubborn little wreath. Even the decorations seem to have their own ideas.',
   hook: 'One empty metal ornament hook, miraculously still in one piece.',
   'kitchen-max': 'Max has suddenly appointed himself chief refrigerator inspector. Payment is accepted in snacks.',
   lights: 'A tangled string of Christmas lights. The pets clearly had an enthusiastic decorating committee.',
   desiree: 'Desiree has a heart full of love, a head full of clues, and pajamas full of pet hair. Even her most suspicious suspects know they’re adored.',
   portrait: 'A framed family portrait of Desiree, Jose, Max, Arlo, and Tippie. Everyone looks innocent in this picture!',
    tippie: 'Tippie is a white dog with little brown spots on her white ears. She watches the bathroom commotion and cocks her head.',
    escape: 'Your gold, glittery St. Nicholas ornament. You have had it since you were born. It is cracked and broken, lying beside Max. Left-click to pick it up.',
    paws: 'Max is the smaller, wilder black cat. He is watching the ornament, ready to bat it again. Pick him up with a left-click to check his paws.',
    arlo: 'Arlo is a mellow black cat, a little bigger and fluffier than Max. He is watching quietly. There is no glitter on his fur.',
    jose: 'Jose has thick brown hair, hazel eyes, and a warm smile. He is still in bed, looking rather pleased with himself. Left-click to talk to him.',
    trail: 'Tiny gold flecks sparkle across the floor. The trail runs between the bathroom and living room, through the open kitchen.',
    tree: 'The little Christmas tree used to stand on the cabinet, about four feet up. Now its lights and ornaments are scattered over the cream carpet.',
    bedroom: 'The master bedroom has cream carpet and a bluish-green comforter. The bathroom is through the open doorway ahead.',
    bathroom: 'A bathroom with linoleum flooring, a sink, and a mirror. The bedroom is to the left; the kitchen is to the right.',
    kitchen: 'Arlo has followed you into the kitchen. Parquet wood flooring joins the open kitchen to the living room on the right and the bathroom on the left.',
    living: 'Cream carpet covers the living room floor. The open kitchen is through the doorway on the left.',
    bedEmpty: 'A bed with a bluish-green comforter and cream pillows. Jose is tucked in.',
    bed: 'A bed with a bluish-green comforter and cream pillows. Jose is tucked in, with Tippie beside him.',
    doorway: 'An open doorway leads toward the bathroom. Beyond it, another door is almost closed, with a warm light on just outside it.',
    toilet: 'A white porcelain toilet sits beneath the window. Left-click to flush it.',
    faucet: 'A silver faucet. Left-click to turn the water on or off.',
    sink: 'A pale bathroom sink with a silver tap, above a cupboard.',
    mirror: 'A broad mirror hangs above the sink. Nothing glittery is hiding here.',
    fridge: 'A cream refrigerator stands beside the kitchen worktop.',
    counter: 'The kitchen cupboards and worktop are tidy. The glitter trail is down on the parquet floor.',
    cabinet: 'The wooden cabinet where the little tree stood. Its top is too high for Tippie to reach the ornaments.'
  },
  wrong: "hmm... I don't think that is right.",
  replay: [
    'Max bats the shiny gold ornament with his paw. Arlo watches.',
    'The ornament falls onto sleeping Tippie. Glitter dusts her face and nose. Arlo is still watching.',
    'Tippie wakes, grabs the tree gown, and pulls. Down comes the tree! Arlo watches the chaos.',
    'Max escapes with the ornament and takes it to the bathroom to play. Cute Arlo follows to watch.'
  ],
  ending: [['Desiree','“Oh, these fur-children!”'], ['Desiree','“Hey, Jose!”'], ['Jose','“What?”'], ['Desiree','“What do you call Max after this?”'], ['Jose','“I don’t know. What?”'], ['Desiree','“A cat-astrophe!”']],
  joseEnding: 'Jose is surprised in the best way. He laughs, smiling at Desiree. This is why he loves her.'
};
