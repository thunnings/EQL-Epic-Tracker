// The story of each class epic, shown at the bottom of the class page. Written in our own words from the steps in
// data.js (who sends you where, what you collect, what it becomes), not copied from the guides. The NPCs' actual
// dialog lives in the EQProgression guides, which the class page links to. Keys are the class keys from data.js.
// Each entry: { summary, chapters: [[title, text], ...] }. Keep chapters in quest order; if a quest step changes on
// Legends, change the sentence here too.
window.EQ_STORY = {
  bard: {
    summary: "Part footrace, part scavenger hunt. A torch relay across Antonica earns the first page of a lost symphony, a handful of errands and dragon parts earn the rest, and a pyramid in the Dreadlands turns the set into a sword.",
    chapters: [
      ["Page 24 Top: the torch relay", "Konia Swiftfoot in West Karana starts you on a timed relay. You carry a lit torch from Fajio Knejo in Misty Thicket to Andad Filla in the South Desert of Ro, then to Misty Tekcihta at the Lake Rathetear arena, and bring the Proof of Speed back to Konia for the first page."],
      ["Page 24 Bottom: the gnome errand", "Baenar Swiftsong sends you after a mining company invoice. That leads to a mechanical doll in Solusek's Eye, a note delivered underwater to Serra at the Estate of Unrest, and a charmed talk with Maligar, whose head you bring back for Mahlin's Mystical Bongos. Konia trades the bongos for the second page."],
      ["Page 25: three dragon guts", "Blackwing in the Rathe Mountains, the wurms Nezekezena and Phurzikon in the Burning Woods, and Eldrig the Old in the Skyfire Mountains each drop a gut. Kelkim Menkia in South Karana turns the three into the next page."],
      ["The Mystical Lute", "A horn from the cyclopes of Seafury Island goes by way of a note in Butcherblock to Forpar Fizfla in the Steamfont Mountains. Forpar builds the lute from a head (a backbone, a tendril and a skull), a body (white and red dragon scales and metal bits) and strings from Trakanon's undead gut."],
      ["Final turn-in", "Baldric Slezaf, in a pyramid by the wizard spires in the Dreadlands, takes all three pages and the lute and gives you the Singing Short Sword."]
    ]
  },
  beastlord: {
    summary: "A spirit-walk epic: earn the trust of Shar Vahl's elders, bring back totems from six animal spirits, gather rare materials for the tribe's weaponsmith, and finish with a fight against a melee-proof beast. On Legends many steps have moved to Kunark zones, but where isn't confirmed yet.",
    chapters: [
      ["Start", "Captain Necin in Grimling Forest begins it with a Copper Medal of War, which Elder Animist Dumul in Shar Vahl exchanges for the Official Seal of the Khati Sha and a chest."],
      ["Six spirit totems", "Six scouts each show you a spirit to defeat: the gorilla, ice bear, spider, wolf, watcher and alligator. The six wrapped totems go in the chest and back to Dumul."],
      ["The shards and the sack", "Scout Sihmoj in Timorous Deep trades a Black Silk Sack for six Shards of Broken Glass, which come from six Images on the islands nearby."],
      ["The weaponsmith's materials", "Historian Qua's receipt opens Rahoul's Collection Box. You fill it with two Gems of the Void, fungal padding and perfect acrylia ore, and Rahoul makes two Jagged Claws of Rending."],
      ["Draz Nurakk and the claws", "Scout Halmia sends you after Draz Nurakk, who shrugs off ordinary weapons; the claws are the way through. Both claws, the Seal of War and his head are combined in the gilded box, and Dumul gives you the Claws of the Savage Spirit."]
    ]
  },
  berserker: {
    summary: "Keras McArik at Lake of Ill Omen puts you through six trials, and each one pays out a medal. The medals pass through a chain of NPCs and hunts until the last trial leaves you with a dangerous goblin event and the Kerasian Axe of Ire.",
    chapters: [
      ["Blood and Mirages", "Bore axes of the spirit and a throwing axe earn a Medal of Blood, and a bloodbeast tooth turns it into the Medal of Mirages."],
      ["Strategy", "A sealed note takes you to Mardic Crimsonsteel in the Field of Bone, where you fight the Berserker's Image alone for an axe and image essence. Keras turns the essence into the Medal of Strategy."],
      ["Fervid Rage", "A note for Treanik leads to his tarnished axe and a bone trinket in Dagnor's Cauldron, and Keras swaps the trinket for the Medal of Fervid Rage."],
      ["Hunting", "A Burning Essence of Rage from the Plane of Fear earns the Medal of Hunting."],
      ["Mastery", "A liver, a kobold paw, a scent gland and a translocation philter go into McArik's reagent satchel to make a bag of image essence dust. After the goblinmaster event in Warsliks Woods yields a garbled tome, Keras gives you the Kerasian Axe of Ire."]
    ]
  },
  cleric: {
    summary: "Three orbs of water, each built from its own errand chain, and a last turn-in that calls up an Avatar of Water. Most of it happens around Lake Rathetear and Timorous Deep, with a few trips into dungeons for goblin and giant parts.",
    chapters: [
      ["Orb of Frozen Water", "Shmendrik Lavawalker, a goblin crown, Natasha Whitewater, a coral statue and a priest's bloody robe in the Temple of Solusek Ro lead Omat Vastsea to the first orb."],
      ["Orb of Clear Water", "A goblin's signet ring from Solusek's Eye brings a second shell and a message for Natasha, then Ixiblat Fer's sceptre and a scroll from Chardok. Omat combines the sceptre and scroll into the second orb."],
      ["Orb of Vapor", "Natasha's shimmering pearl, Zordak Ragefire, four pearlescent fragments from Skyfire and Warder Cecilia make a heart that Omat turns into the last orb and a meeting with Jhassad Oceanson."],
      ["Final turn-in", "Jhassad takes all three orbs and calls the Avatar of Water at Lake Rathetear. Hand it the orb of the triumvirate to receive the Water Sprinkler of Nem Ankh."]
    ]
  },
  druid: {
    summary: "A nature-spirit epic. A trail of amulets and scrolls from Telin Darkforest sets you foraging across Antonica, building a clay bowl and glowing stones, and finally freeing three spirits of three continents for Xanuusus. On Legends the Venril Sathir encounter has been replaced by the raid boss Drusilla.",
    chapters: [
      ["The amulet chain", "A worn note and coin pass through Faelin, Giz X'Tin, Althele, Sionae, Nuien and Teloa. A fight with a dark elf corruptor and two reavers ends with an earth-stained note."],
      ["The foraged mixture", "Tundra root, heartfruit, a molded mushroom and mudroot, from four zones, are combined in a tin bowl from Ella Foodcrafter."],
      ["The runecrested bowl", "A pot, a grocery list and an ancient pattern come from Felwithe and Timorous Deep; a rose, a painting, a locket and a platinum powder around the Surefall Glade and the Frontier Mountains; a jade reaver from the City of Mist goes to Kinlo for clay."],
      ["Stones and scimitar", "The glowing stones follow the bowl and the Drusilla fight, ending with the Elaborate Scimitar."],
      ["The three spirits", "Spirits of Antonica, Faydwer and Kunark are each freed by their own chain of tainted creatures and trades."],
      ["Final turn-in", "Xanuusus in North Karana joins the three spirits and the scimitar into the Nature Walker's Scimitar."]
    ]
  },
  enchanter: {
    summary: "A scholar's errand. After a proof of your skill with a pen and a seal from a sarnak imitator, you collect four staff pieces from four far-flung NPCs, each by filling a special sack, and the sarnak joins the staff.",
    chapters: [
      ["Jeb's Seal", "Reania Jukle in Qeynos sends you for ink, a metallic robe, a pen, a scrap of parchment and paper, which Stofo Olan copies into notes. A sarnak imitator in Burning Woods rewards the notes with Jeb's Seal."],
      ["First piece: Modani Qu'Loni", "Show the seal to get a sack, fill it with a rod, a word, a chalice and snow blossoms, and Modani gives the first piece in the Overthere."],
      ["Second piece: Clockwork VIIX", "A spoon, a key, a scroll and a book, from the Desert of Ro to the Plane of Sky, fill the second sack."],
      ["Third piece: Nadia Starfeast", "Four dull gems are enchanted in four dangerous places before Nadia gives up her piece."],
      ["Fourth piece: Polzin Mrid", "A serpent's head, a vampire's essence, sands and a ghost's essence open the way in The Hole."],
      ["Final turn-in", "The four pieces go into a bundle, and the sarnak imitator gives you the Staff of the Serpent."]
    ]
  },
  magician: {
    summary: "Four elements, four hunts. Rykas at Lake Rathetear sends you to collect powers and ancient pages, which grow into an Element of Fire, Wind, Earth and Water. The final reward is a spell that summons your Orb of Mastery.",
    chapters: [
      ["Power of the Elements", "Four Powers, from Mistmoore, Solusek's Eye, the Lesser Faydark and Kaesora, go to Walnan."],
      ["Words of Mastery and Magi'kot", "Four torn pages from Najena's magicians and three pages from Kithicor, the Estate of Unrest and Lower Guk give the two Words."],
      ["Power of the Orb", "Rykas combines the Powers and both Words."],
      ["The four Elements", "Fire needs embers, a wand and the Torch of the Elements from Neh'Ashiir. Wind needs a crown, a feathered cloak and a binder. Earth needs a staff, dirt, a shovel and a broom. Water needs rain, a staff and tears."],
      ["Final turn-in", "The Master of Elements on the Plane of Sky takes the four Elements and teaches Summon Orb, which you cast to receive the Orb of Mastery."]
    ]
  },
  monk: {
    summary: "A monastic quest that runs from the Dreadlands to the Overthere and back. A robe worn by the Whistling Fists opens the way to a book, and demon fangs plus that book earn the Celestial Fists from Kaiaren. You choose at the top of the class page whether to get the Robe of the Lost Circle from a brother or craft it.",
    chapters: [
      ["The Robe of the Whistling Fists", "Brother Balatin wants a Robe of the Lost Circle and two metal pipes, one from Karnor's Castle and one from Chardok. The robe comes from Brother Zephyl or Brother Qwinn, or you sew it yourself."],
      ["The Demon Fangs", "A charred scale from Eejag, Gwan's breath, Trunt's head and the Astral Projection in the Overthere lead to a fight at Lake of Ill Omen against Vorash, Deep and the stronger Xenevorash."],
      ["The Celestial Fists book", "Skyfire's immortals give Danl's Reference. Lheao in Timorous Deep trades it, with the robe, for the book."],
      ["Final turn-in", "In Trakanon's Teeth, a crazy Kaiaren takes the book and runs, and the real Kaiaren in the hut turns the book and fangs into the Celestial Fists."]
    ]
  },
  necromancer: {
    summary: "An apprentice's trial that moves from Lake Rathetear to the Plane of Sky. A head and a symbol start it, a serpent line of symbols and herbs builds it, and a box of dark reagents is the last test before Kazen Fecae hands over the scythe.",
    chapters: [
      ["The apprentice", "Sir Edwin Motte's head goes to Kazen Fecae for a symbol, which Venenzi Oberzendi in Nektulos Forest twists."],
      ["The serpent", "A black robe and moss from Venenzi, a scaled symbol from Ssessthrass in the Swamp of No Hope, a manisi herb from Chardok and a symbol of testing lead to a fight with a bone golem, a failed apprentice and a tortured soul."],
      ["The reagents", "Drendico Metalbones wants a journal and a cloak of Spiroc feathers (a cape, a disc and feathers from the Plane of Sky), plus slime blood and an eye of Innoruuk."],
      ["Final turn-in", "Kazen Fecae takes the prepared reagent box and gives you the Scythe of the Shadowed Soul."]
    ]
  },
  paladin: {
    summary: "The longest road to a single sword. You earn SoulFire from a chain through the Freeports and the Commonlands, win Ghoulbane, and combine them into the Fiery Avenger on the Plane of Sky. A long loop of faction work and cleansed armor then turns it into the Fiery Defender. On Legends, Dason Goldblade takes the platinum Dirkog used to ask for.",
    chapters: [
      ["SoulFire", "The Mistmoore hilt, a Sword of Faith and Testimony from the Halls of Truth and a note from Brother Hayle in Splitpaw combine into SoulFire."],
      ["Ghoulbane", "Joren Nobleheart, a froglok shin lord or a quest in West Karana gives Ghoulbane."],
      ["Fiery Avenger", "Rineval Talyas's Book of Scale leads to Miragul's robe and head, and the Plane of Sky's Inte Akera grants two blessings, one for SoulFire and one for Ghoulbane."],
      ["Mark of Atonement", "Three tainted darksteel pieces are purified, then made into crested armor by Elia the Pure in Felwithe and Reklon Gnallen in Erudin."],
      ["Final turn-in", "Irak Altil on the Plane of Fear takes the mark and the Fiery Avenger and gives you the Fiery Defender."]
    ]
  },
  ranger: {
    summary: "Two weapons from one long chain. It begins like the Druid's, with amulets, foraged mixtures and glowing stones from Telin Darkforest, then splits into a longsword that becomes Swiftwind and a pair of hammers that become Earthcaller.",
    chapters: [
      ["The shared start", "Telin Darkforest's amulet chain, the foraged mixture, the runecrested bowl and the three glowing stones are the same as the Druid's. The pulsing green stone now comes from Drusilla on Legends."],
      ["Swiftwind", "Telin turns a warm stone into an ancient longsword, Usbak the Old refines it with mithril ore from Kinlo, and Faelin gives you Swiftwind."],
      ["Hammers", "Jaeil the Insane gives the Soulbound Hammer. Mairee Silentone in Erudin turns it, with a swirling sphere from the Plane of Sky, into the Hammer of the Ancients."],
      ["Earthcaller", "Kinlo's mithril ore becomes a refined blade, and with a shattered emerald from the Plane of Hate, Xanuusus gives you Earthcaller."]
    ]
  },
  rogue: {
    summary: "A smuggler's tale in Highpass Hold. Anson McBale and Stanos Herkanor set you pickpocketing, translating and fetching; two big side quests, robes for a Cazic quill and weapons for a diamond dagger, feed the final order.",
    chapters: [
      ["The parchments", "Stained parchment halves from pickpockets in Kaladim and Neriak are joined, milked and translated, with a book of souls from the Plane of Hate, into a sealed box for Stanos Herkanor."],
      ["General V'ghera", "A dark elf at the Kithicor cabin takes the box and leads to the General, who hands over a pouch."],
      ["Cazic Quill", "Four robes (Kedge, Ishva, a ghoul's, the Oracle's) go to Vilnius the Small in West Karana."],
      ["Jagged Diamond Dagger", "Four weapons, Fleshripper, Painbringer, a mithril two-hander and a giant zweihander, go to Vilnius too."],
      ["Final turn-in", "Stanos Herkanor takes the quill, the pouch and the dagger and gives you Ragebringer."]
    ]
  },
  shadowknight: {
    summary: "An evil errand-boy's epic that ends in a boss fight. Darkforge armor buys Kurron Ni's word, Duriek Bloodpool in Paineel needs favors, a blade is reforged, a heart and a head are collected, and Lhranc in the City of Mist decides it.",
    chapters: [
      ["Darkforge armor", "Decayed armor and militia helms are taken to the undead knights in the Temple of Solusek Ro, who turn them into Darkforge pieces for Kurron Ni's price."],
      ["Duriek's errands", "A letter, a cough elixir from Smaka, a dusty tome and a blade of abrogation from the Plane of Sky."],
      ["Corrupted Ghoulbane", "Ghoulbane, Soul Leech and a sheath made from a drake spine, a hide and a platinum bar are combined by Duriek."],
      ["Heart of the Innocent", "A cell key, a trip to The Hole to kill Caradon and Kyrenna, and Marl Kastane's dark shroud lead to the heart and a soulcase."],
      ["Glohnor", "A ghost in a revenant tower and the Mummy of Glohnor give a head and wrappings."],
      ["Final fight", "Lhranc, in the City of Mist, takes the four ingredients and fights. Marl Kastane then gives you Innoruuk's Curse."]
    ]
  },
  shaman: {
    summary: "A spirit's reputation grind. The Spirit Sentinel in the Emerald Jungle collects reports from the City of Mist, a pelt from Mistmoore and a long list of faction-earning gems, until a dread and a sentinel finish the Spear of Fate.",
    chapters: [
      ["Gems", "Small gems from three zones and a wandering spirit's promise, envy and woe make the sparkling gem."],
      ["The Black Dire", "A Mistmoore pelt turns into an ancient journal."],
      ["City of Mist report", "Six pages found in the City of Mist (a scroll, a letter, a diary, an announcement, a log) fill the journal and go back to the Spirit Sentinel."],
      ["Lord Ghiosk and Neh'Ashiir", "Three books and an icon from Lord Ghiosk's area, an engraved ring from The Hole and Neh'Ashiir's diary are won from the City of Mist's bosses."],
      ["Final", "A child's tear from the Plane of Fear and an Iksar scale from Rak'ashiir make the Spear of Fate at the lake."]
    ]
  },
  warrior: {
    summary: "A blade in two halves and two hilts. Kargek Redblade and his brother Tenal send you across Antonica and Kunark for scales, a lute, totems and an ancient sword, and you finish by combining everything in the Red Scabbard.",
    chapters: [
      ["The Red Scabbard", "A tiny lute from Feerrott, the Redblade's Legacy and Tenal's totems, with dragon scales and the Hand of the Maestro, earn Tenal's note, and Kargek pays you in a scabbard when you bring a Spiroc wingblade."],
      ["Ancient Sword Blade", "Kill Denkin Strongpick for it, or take the trade route: Rebreathers, a Block of Permafrost and a Keg of Vox Tail Ale."],
      ["Dragon Head Hilts", "Wenden Blackhammer makes two hilts, one from a damaged hilt with ore and an everliving golem's ball, the other from an unjeweled hilt and three gems."],
      ["Ancient Blade", "Queen Velazul Di'Zok in Chardok drops the second blade; you need a lockpicker to reach her."],
      ["Assembly", "Combine both blades and both hilts in the Red Scabbard for the Jagged Blade of War."]
    ]
  },
  wizard: {
    summary: "A chain of go-betweens that starts and ends with Solomen in the Temple of Solusek Ro. A Ro's Breath is bought and emptied, and three staves go into a bag: one built from golem oil, one from Phinigel and one from Venril Sathir.",
    chapters: [
      ["Staff of Gabstik", "A note to Camin and an empty Ro's Breath lead through Dargon, Arantir and Challice to a gnome sprocket, and golem oil from the Plane of Fear, which Kandin Firepot turns into the Staff of Gabstik."],
      ["The other staves", "Phinigel Autropos in Kedge Keep drops the Blue Crystal Staff, and Venril Sathir in Karnor's Castle drops the Gnarled Staff."],
      ["Final turn-in", "Dargon's bag takes the three staves, and Solomen at the Temple of Solusek Ro gives you the Staff of the Four."]
    ]
  }
};
