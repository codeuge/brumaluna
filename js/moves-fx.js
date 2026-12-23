// Un'animazione per ogni mossa. Una riga ciascuna: "id: ricetta"; la grammatica è spiegata in cima a js/fx.js.
// Prima di "!" la preparazione e il viaggio, dopo "!" l'impatto, che si ripete a ogni colpo delle mosse multiple.
// "id+" è il turno in cui una mossa a due turni si prepara.
(function (G) {
  const TXT = `
absorb: glow.grass!hue.grass drain.grass.8
appleacid: charge.toxic.14.6>throw.3.2.Apple.grass.arc.spin!splash.toxic.30 smoke.toxic.6 hue.toxic
chloroblast: tint.grass.3 aura.grass.26 swell.30>beam.grass.12.spiral kickback.18!boom.grass.34 flash.grass.6 quake.5 burst.Leaf.grass.14.60
energyball: charge.grass.26.9>ball.grass.10!boom.grass.22 ring.grass.1.40 quiver
frenzyplant: tint.grass.4 aura.grass quake.3>spikes.grass.9.40 quake.5!roots.grass.9.thorn lift.24 quake.7 burst.Leaf.grass.16.60
gigadrain: tint.grass.3 glow.grass!bind.grass.3 hue.grass drain.grass.20 sparkle.grass.6@300
grassknot: glow.grass>roots.grass.2*.7!slam bind.grass.1 burst.Leaf.grass.8 quake.3@260
grasspledge: rear pillar.grass.8.me>crawl.grass!pillar.grass.20 burst.Leaf.grass.10 quiver
leafstorm: tint.grass.3 orbit.Leaf.grass.10.1.spin gale.Leaf.grass.20>gale.Leaf.grass.44 stream.Leaf.grass.60.wide!twister.Leaf.grass.90 slash.grass.5.26 quiver.5
leaftornado: orbit.Leaf.grass.8.1.spin!twister.Leaf.grass.70 twirl.2 burst.Leaf.grass.8@400
magicalleaf: orbit.Leaf.rainbow.7.1.spin>throw.8.1.Leaf.rainbow.spin sparkle.rainbow!star.rainbow burst.Leaf.rainbow.10 quiver
matchagotcha: icon.Cup.tea.3 stretch>stream.tea.50!splash.tea.34 smoke.cream.5 drain.tea.10@200
megadrain: glow.grass aura.grass.10!hue.grass vortex.grass.14.in drain.grass.14
petaldance: spin.2 orbit.Petal.pink.10.1.spin>gale.Petal.pink.30!vortex.Petal.pink.20.38 star.pink.2 quiver
seedflare: tint.green.3 glow.green charge.green.40.4>ring.green.4.160.me flash.green.5!boom.green.36 burst.Seed.green.18.64 quake.5
solarbeam+: tint.sun.2 charge.sun.44.10 glow.sun
solarbeam: charge.sun.24.12*.7>beam.sun.11 flash.sun.3!boom.sun.28 burst.Leaf.grass.10 quiver.5
syrupbomb: charge.honey.12.7>throw.1.3.Bomb.honey.arc!splash.honey.36 stuck hue.honey powder.honey.14
branchpoke: lunge.50!hit.Needle.rust.1.3 burst.Leaf.grass.6.30 knock.7
bulletseed: rear*.6>throw.3.1.Seed.grass*.6!star.grass*.8 burst.Seed.grass.5.26*.8 quiver.2*.7
drumbeating: hop.2.8 icon.Drum.rust.3.me ring.grass.2.40.floor.me quake.3>spikes.grass.6.22!roots.grass.7 quake.4 quiver
flowertrick: rear icon.Flower.pink.2.me>throw.1.2.Flower.pink.arc.spin!boom.pink.24 burst.Petal.rainbow.18.56 flash.pink.4
grassyglide: tint.grass.3 lines.grass>dash!star.grass burst.Leaf.grass.10.40 knock.14
gravapple: rear float.1.2.Apple.blood*.6!drop.Apple.blood.5 squash@330 quake.4@330 tint.grass.2
hornleech: rear>lunge.52!hit.Horn.grass.1.4 drain.grass.12 knock.8
ivycudgel: levitate.20 orbit.Leaf.el.6.2.spin>leap.70!hit.Hammer.el.1.5.down boom.el.26 burst.Leaf.el.14 squash quake.5
leafage: rear*.6>throw.5.1.Leaf.grass.fan!burst.Leaf.grass.7.28 quiver.2
leafblade: glow.grass icon.Blade.grass.2.me*.7>dash!slash.grass.1.44.7.curve burst.Leaf.grass.6 knock
needlearm: rear>lunge.48!hit.Fist.grass.1.4 throw.5.1.Needle.grass*.5 burst.Needle.toxic.10.34 knock
petalblizzard: spin.3 vortex.Petal.pink.20.50.me>gale.Petal.pink.50 gale.white.16!burst.Petal.pink.20.60 slash.pink.3.24 quiver.4
powerwhip: rear*1.2!whip.grass.1.thorn slash.grass.1.46.8@160 quake.4@180 knock.16@180
razorleaf: orbit.Leaf.grass.5.1.spin*.6>throw.7.1.Leaf.grass.spin!slash.grass.3.18.2 burst.Leaf.grass.6.30 quiver.2
sappyseed: hop.1.18 icon.Seed.grass.3.me>throw.3.3.Seed.grass.arc.spin!roots.grass.7 burst.Leaf.grass.12 drain.grass.8@200
seedbomb: rear>throw.4.2.Seed.grass.arc!boom.grass.20 burst.Seed.grass.12.44 quake.2
snaptrap: burrow*.6 crawl.grass!bite.grass.3 roots.grass.4 squash quake.2
solarblade+: tint.sun.2 charge.sun.40.4 giant.Blade.sun.5.me
solarblade: icon.Blade.sun.5.me flash.sun.3>leap.60!cleave.sun.62 slash.sun.1.52.9 quake.4 burst.Leaf.grass.10
trailblaze: lines.grass gale.Leaf.grass.14>dash!star.orange burst.Leaf.grass.9.38 knock up.grass.3@200
tropkick: tumble!hit.Foot.orange.1.4 burst.Petal.pink.12.40 burst.Leaf.grass.6.30 knock.14 down.grass.3@160
vinewhip: rear*.7!whip.grass.1 star.grass@170 knock.7@170
woodhammer: rear*1.2>leap.66!hit.Hammer.rust.1.6.down burst.Leaf.grass.14.56 squash quake.6
aromatherapy: tint.pink.2 sparkle.green.8 emit.Flower.pink.6.1.me gale.Petal.pink.12
cottonguard: burst.white.20.30.me orbit.Ball.cream.10.2 swell.26>shield.cream.dome
cottonspore: rear>float.9.2.Ball.cream!powder.cream.30 down.white.4
forestscurse: tint.ghost.4 eyes.grass>rise.Tree.grass.5.2 fog.grass roots.grass.8 hue.grass
grasswhistle: sway.1 float.6.2.Note.grass>powder.grass.16 emit.Z.white.4.2 dizzy
grassyterrain: glow.grass ring.grass.3.160.floor.me>field.grass gale.Leaf.grass.16 rise.Leaf.grass.10
ingrain: roots.grass.8.me crouch>drain.green.8*.8 sparkle.grass.6
junglehealing: tint.grass.3 roots.grass.6.me>emit.Leaf.grass.8.1.me sparkle.green.14 halo.grass
leechseed: rear*.7>throw.3.1.Seed.toxic.arc!roots.grass.5.thorn hue.grass emit.Seed.toxic.4
sleeppowder: rear*.6 powder.teal.20.me>gale.teal.12*.6!powder.teal.44 emit.Z.white.3.2 dizzy
spicyextract: icon.Berry.blood.3.me>stream.blood.30.thin!splash.blood.24 hue.fire icon.Anger.blood.3 up.fire.4.foe
spikyshield: crouch shield.grass.dome>orbit.Needle.toxic.12.2.out
spore: swell.18 powder.toxic.18.me>float.10.2.Ball.toxic!powder.toxic.50 smoke.tea.7 emit.Z.white.4.2
strengthsap: eyes.grass!hue.toxic drain.toxic.16 down.blood.4 sparkle.green.8@300
stunspore: rear*.6 powder.gold.20.me>gale.gold.12*.6!powder.gold.40 sparks.elec.4 quiver.2
synthesis: orb.sun.20 halo.sun>sparkle.grass.14 emit.Leaf.grass.5.1.me glow.sun
worryseed: icon.Seed.violet.3.me>throw.1.3.Seed.violet.arc.spin!thought.Ask.violet.2.foe dizzy

accelerock: lines.rock glow.rock*.6>dash!burst.Pebble.rock.10.40 star.rock knock.12
diamondstorm: levitate.18 orbit.Crystal.ice.9.2>gale.Crystal.pink.26 gale.white.20!burst.Crystal.ice.16.58.2 sparkle.white.10.foe quiver.4
headsmash: rear*1.2 aura.rock.20>dash!boom.rock.34 burst.Rock.rock.16.66.2 flash quake.8 knock.22
mightycleave: icon.Sword.rock.4.me aura.rock.12>leap.50!cleave.rock.54 crack.rock burst.Pebble.rock.12 quake.4
rockblast: charge.rock.8.6*.5>throw.1.2.Rock.rock.spin*.6!star.rock*.8 burst.Pebble.rock.7.34*.8 quiver.3*.7
rockslide: quake.3 rear>fall.Rock.rock.10.2.wide.spin quake.4!smoke.rock.6 burst.Pebble.rock.8 squash
rockthrow: rear>throw.1.3.Rock.rock.arc.spin!star.rock burst.Pebble.rock.6.30 knock.7
rocktomb: hop.1.10 quake.2>fall.Rock.rust.6.3!rise.Rock.rust.5.2 cage.rock down.rock.3@200
rockwrecker: tint.rock.3 levitate.12 icon.Rock.rock.7.me quake.3>throw.1.8.Rock.rock.spin!boom.rock.36 burst.Rock.rock.14.70.3 quake.9 knock.24
rollout: swell.10*.6>roll.3!star.rock.2 burst.Pebble.rock.8.36 quake.3 knock.10
saltcure: rear emit.Salt.white.8.1.me>throw.9.1.Salt.white.fan!powder.white.30 facets.white hue.white
smackdown: rear>throw.1.4.Rock.orange.arc.spin!hit.Rock.orange.1.4.down slam quake.4@300
stoneaxe: icon.Blade.rust.4.me>dash!cleave.rock.50 burst.Shard.rock.12.50 rise.Needle.rock.4.1.point@160 quake.3
stoneedge: glow.rock quake.3>spikes.rock.6.34!rise.Shard.rock.7.4 lift.22 burst.Pebble.rock.10 quake.6
ancientpower: tint.rock.2 levitate.12 rise.Rock.rock.6.2.me>orbit.Rock.rock.6.2*.6 throw.5.2.Rock.rock!star.rock.2 burst.Pebble.rock.9 quiver
meteorbeam+: space.gold charge.rock.40.8 fall.Star.gold.6.1.me.trail
meteorbeam: glow.rock charge.gold.20.12*.7>beam.rock.12.spiral!boom.rock.30 burst.Rock.rock.12.54 quake.6
powergem: orbit.Crystal.pink.6.1 sparkle.pink>beam.pink.5 beam.gold.3@120!facets.rainbow star.pink sparkle.rainbow.8.foe
rockpolish: shiver.2 orbit.white.4 sparkle.white.12>glow.white up.rock.4
sandstorm: tint.sand.4 swell.12>gale.sand.60 fog.sand quiver.2
stealthrock: rear burst.Shard.rock.8.40.me>float.7.2.Shard.rock!rise.Shard.rock.6.2.point sparkle.rock.8.foe
tarshot: charge.black.12.8>shots.black.5.6!splash.black.34 hue.black down.dark.3 stuck
wideguard: crouch>shield.gold.3 ring.gold.2.90.me

acid: rear*.7>stream.toxic.24.thin!splash.toxic.20 smoke.poison.4 quiver.2
acidspray: rear>shots.toxic.9.4.wide!splash.toxic.34 hue.toxic down.toxic.4@160
belch: icon.Berry.poison.2.me swell.34>stream.poison.60.wide fog.toxic!boom.toxic.26 smoke.poison.9 quiver.5
clearsmog: sway.1>stream.white.44 fog.white!smoke.white.9 ring.poison.2.44 hue.white
malignantchain: tint.poison.4 glow.poison>throw.6.2.Link.poison thread.poison.2.3!bind.poison.5 burst.Skull.poison.6.40 hue.toxic
shellsidearm: crouch icon.Shell.poison.2.me charge.poison.18.8>ball.Shell.poison.12.sparks!boom.poison.24 splash.toxic.16 kickback.12
sludge: rear*.8>throw.3.2.Mud.poison.arc!splash.poison.24 hue.poison
sludgebomb: swell.20*.8>throw.4.3.Mud.poison.arc!boom.poison.24 splash.poison.30 quiver
sludgewave: tint.poison.2 rear>surf.poison.66!splash.poison.44 hue.poison quiver.4
smog: swell.14>stream.black.30 fog.poison!smoke.poison.10 quiver.2
venoshock: aura.poison.14>shots.violet.4.6 arc.poison.1@160!splash.violet.30 sparks.poison.7 hue.violet
barbbarrage: swell.16 orbit.Needle.poison.10.2.out>throw.12.1.Needle.poison.fan!burst.Needle.poison.12.36 hue.poison quiver.4
crosspoison: icon.Fang.poison.2.me>dash!cross.poison.36 splash.poison.14 knock.8
direclaw: eyes.toxic aura.poison.12>lunge.56!claw.toxic.3 burst.Skull.toxic.4.30 splash.poison.12 knock
gunkshot: rear*1.2 charge.poison.16.10>throw.1.6.Bag.poison.spin!boom.poison.30 burst.Can.steel.5.50 splash.toxic.30 quake.4
mortalspin: whirl.4!twister.poison.50 splash.toxic.22 star.poison.2 knock
noxioustorque: smoke.poison.6.me shiver.3>dash lines.poison!burst.Wheel.poison.4.40.2 smoke.toxic.8 quake.4 knock.16
poisonfang: lunge.50!bite.poison.2 splash.toxic.16 hue.poison
poisonjab: crouch*.6>lunge.56!hit.Palm.poison.1.3 burst.Needle.poison.8.30 knock.9
poisonsting: rear*.6>throw.1.2.Needle.poison*.7!star.poison splash.poison.8 quiver.2
poisontail: spin.1>lunge.46!hit.Tail.poison.1.5 slash.poison.1.36 splash.poison.12 knock
acidarmor: glow.violet squash.me shrink.30 splash.violet.20.me>shield.violet.dome up.violet.3
banefulbunker: crouch shield.poison.dome>orbit.Needle.violet.10.2.out smoke.poison.5.me
coil: sway.1 bind.poison.4.me stretch>up.poison.5 eyes.poison
corrosivegas: swell.18>stream.toxic.40 fog.toxic!smoke.toxic.10 emit.Bag.steel.1.2 hue.toxic
gastroacid: stretch>throw.1.4.Drop.toxic.arc!splash.toxic.40 icon.Cross.toxic.3 stuck
poisongas: swell.12 smoke.poison.5.me>gale.poison.24!smoke.poison.12 hue.poison
poisonpowder: rear*.6 powder.poison.20.me>gale.poison.10*.6!powder.poison.44 emit.Skull.poison.2.1
purify: glow.white>stream.white.24.thin!sparkle.white.12.foe hue.white emit.Plus.green.4.2 sparkle.green.8@200
toxic: tint.poison.3 rear>throw.5.2.Drop.violet.arc!splash.violet.26 icon.Skull.violet.3 smoke.violet.8 hue.violet
toxicspikes: rear*.8>throw.6.1.Needle.poison.arc!rise.Needle.poison.7.2.point smoke.poison.4
toxicthread: rear*.7>thread.poison.4.2!bind.poison.3 hue.toxic down.poison.3
venomdrench: rear>rain.violet.50 stream.violet.20!splash.violet.36 down.violet.5

acrobatics: hop.3.20>leap.70!star.fly.3 burst.Feather.fly.8.40 toss
aerialace: clones.3*.7>dash lines.fly!slash.fly.1.46.4.flat slash.fly.1.36.3@110 knock
beakblast: glow.fire icon.Horn.fire.3.me smoke.fire.4.me>dash!hit.Horn.fire.1.5 boom.fire.22 knock.12
bounce+: crouch>ascend ring.fly.2.40.floor.me
bounce: rush.fly dive!hit.Foot.fly.1.5.down squash quake.5 ring.fly.2.60.floor
bravebird: tint.blueflame.2 wings.blueflame.5 aura.blueflame.24>dash lines.blueflame!boom.blueflame.32 burst.Feather.fly.12.60 quake.6 knock.20
dragonascent: tint.green.3 ascend rush.green.up>dive rush.green!boom.green.36 rays.green.12 quake.8 squash
drillpeck: rear>lunge.40!drill.gold.1 burst.Feather.fly.6 quiver.4
dualwingbeat: wings.fly.4*.7>lunge.54*.7!hit.Wing.fly.1.4 slash.fly.1.30@80 knock.8
floatyfall: levitate.44 emit.Ball.rainbow.6.1.me>dive!star.sun.2 squash burst.Feather.white.8 bolt.elec.1.2
fly+: wings.fly.4*.7>ascend gale.fly.10
fly: rush.fly dive!star.fly burst.Feather.white.12.50 quake.4 slam
peck: nod*.6>lunge.50!hit.Horn.gold.1.2 star.white knock.5
pluck: nod*.6>lunge.52!hit.Horn.gold.1.3 emit.Berry.blood.2.2 drain.Berry.blood.1 knock.6
skyattack+: halo.sun glow.sun wings.sun.5 charge.sun.30.3
skyattack: wings.sun.5*.6 aura.sun>dash lines.sun!boom.sun.32 cross.white.40 burst.Feather.white.14.60 quake.6
skydrop+: dash>ascend lift.80
skydrop: rush.fly dive slam*1.4!quake.7 squash smoke.fly.8 star.white
wingattack: wings.white.4*.8>lunge.58!slash.white.1.42.7.curve burst.Feather.white.7 knock.10
aeroblast: levitate.20 wings.white.5 charge.fly.34.12>beam.fly.10.spiral lines.white!twister.white.90 burst.Feather.white.12 flash quake.5
aircutter: rear*.7>crescent.fly.3.12!slash.fly.3.24.2 quiver
airslash: spin.1*.7>crescent.white.1.26!slash.fly.1.46.6 ring.white.1.40 knock
bleakwindstorm: tint.ice.3 swell.18 fog.ice>gale.ice.50!twister.Snow.ice.80 quiver.4 down.ice.3@300
chatter: hop.3.6 icon.Notes.rainbow.2.me>wave.rainbow.5!emit.Notes.rainbow.5.1 dizzy
gust: wings.fly.3*.7>gale.fly.20!twister.fly.54 quiver.3
hurricane: tint.fly.4 wings.fly.5 gale.white.40>gale.fly.60 bolt.elec.1.2!twister.fly.110 toss quake.4
oblivionwing: tint.blood.4 wings.blood.6>beam.blood.9.wavy!boom.blood.26 burst.Feather.black.10 drain.blood.16
defog: wings.white.4>gale.white.50!smoke.white.6 ring.white.2.90 quiver.2
featherdance: wings.white.3 sway.1>fall.Feather.white.14.2.wide!down.fly.4 powder.white.10
mirrormove: icon.Mirror.fly.3.me>flash.fly.3 shield.fly burst.Feather.rainbow.8.40.me
roost: fall.Feather.white.8.1.me crouch>sparkle.white.12 emit.Plus.green.4.1.me
tailwind: wings.teal.4 lines.teal gale.teal.40>up.teal.5 gale.Feather.white.12

extremespeed: lines.white clones.5*.5>dash*.6!star.white.3 flash.white.3 knock.20
barrage: rear*.6>throw.1.2.Egg.cream.arc.spin*.7!star.normal*.8 quiver.3*.7
bide: shiver.2 aura.rust.16 glow.blood>shiver.4 charge.blood!boom.rust.30 star.blood.3 quake.6 knock.18
bind: lunge.60!bind.normal.4 squash
bodyslam: crouch*.6>leap.60!star.normal.2 squash quake.6 ring.normal.2.54.floor smoke.sand.4
chipaway: hop.1.8*.7>lunge.50!hit.Fist.normal.1.3 burst.Shard.normal.8.30 knock.6
cometpunch: crouch*.4>lunge.48*.6!hit.Fist.gold.1.2*.7 burst.Star.gold.3.26*.7 knock.5*.7
constrict: lunge.52!bind.rust.2 hands.rust.3 quiver.2
covet: sway.1 emit.Heart.pink.4.1.me>lunge.50!star.pink emit.Bag.gold.1.2 knock.5
crushclaw: rear>lunge.56!claw.rust.4 burst.Shard.normal.10.36 down.normal.2@160 knock
crushgrip: tint.rust.3 aura.gold.20>hands.gold.2.5!squash star.gold.2 quake.8 flash.gold.4
cut: icon.Blade.steel.2.me*.7>lunge.48!slash.white.1.38.4 knock.6
dizzypunch: spin.1*.7>lunge.52!hit.Fist.pink.1.4 orbit.Star.gold.5.1.flat.foe dizzy
doubleedge: aura.white.20 rear>dash lines.gold!boom.gold.30 star.white.3 quake.7 knock.22 kickback.20
doublehit: rear*.5>lunge.50*.7!hit.Tail.normal.1.4*.9 star.normal*.8 knock.8*.8
doubleslap: rear*.4>lunge.46*.6!hit.Palm.pink.1.3*.7 star.pink*.7 twirl.1*.6
eggbomb: hop.1.14>throw.1.5.Egg.white.arc.spin!boom.gold.26 burst.Egg.white.6.44 quake.3
endeavor: shiver.4 icon.Tear.water.2.me>dash!star.orange.3 hit.Fist.orange.2.3 quake.4 knock.14
explosion: glow.white shiver.5 charge.lava.40.16>boom.lava.60.me flash quake.10 ring.fire.3.200.me!boom.fire.44 smoke.black.12 quake.10 knock.26
facade: icon.Anger.blood.3.me aura.blood.14>lunge.58!hit.Fist.blood.1.4 star.gold.2 knock.12 quake.3
fakeout: hop.1.10*.4>dash*.7!hit.Palm.cream.2.3 icon.Bang.gold.3 knock.8
falseswipe: icon.Sword.steel.2.me*.7>dash!slash.steel.1.40.3.flat sparkle.white.5.foe quiver.2
feint: clones.2*.6>dash!facets.white star.normal knock.7
flail: shiver.6 tumble.2*.7>lunge.44!star.normal.4 quiver.5
frustration: icon.Anger.blood.4.me shiver.3>lunge.56!hit.Foot.blood.3.3 quake.3 knock.10
furyattack: nod*.4>lunge.52*.6!hit.Horn.normal.1.3*.7 star.gold*.7 quiver.2*.6
furyswipes: rear*.4>lunge.50*.6!claw.white.3*.7 quiver.3*.6
gigaimpact: tint.violet.4 aura.violet.26 glow.gold charge.violet>dash lines.violet!boom.violet.42 rays.gold.12 flash quake.10 knock.26
guillotine: tint.blood.4 icon.Crab.steel.5.me>lunge.60!bite.steel.4 slash.white.1.60.9.flat flash.blood.6 quake.6
headbutt: nod>lunge.56!star.gold hit.Ball.normal.1.4 knock.13 quake.2
headcharge: icon.Horn.rust.4.me aura.rust.14 smoke.sand.4.me>dash!star.rust.3 burst.sand.20 quake.6 knock.20
holdback: nod*.7>lunge.36!hit.Palm.normal.1.2 star.white*.8 quiver.1
hornattack: icon.Horn.cream.3.me*.7>lunge.56!hit.Horn.cream.1.4 star.white knock.10
horndrill: tint.gold.3 icon.Horn.gold.5.me shiver.2>dash!drill.gold.2 flash.gold.6 quake.6 lift.20
hyperdrill: glow.steel quake.2>lunge.54!drill.violet.1 facets.violet quake.5 quiver.5
hyperfang: rear*.8>lunge.54!bite.cream.4 star.gold knock.9
lastresort: orbit.Star.gold.8.2 glow.gold>dash!boom.gold.30 burst.Star.gold.12.60.2 flash.gold.4 quake.5
megakick: rear*1.2 aura.gold.12>leap.40!hit.Foot.gold.1.7 star.gold.3 flash.gold.3 quake.6 knock.24
megapunch: rear*1.2 aura.orange.12>lunge.60!hit.Fist.orange.1.7 star.orange.2 quake.5 knock.20
multiattack: aura.el.18 glow.el>dash!claw.el.5 burst.el.20 ring.el.2.50 knock.12
naturalgift: icon.Berry.el.4.me sparkle.el>throw.1.4.Berry.el.arc.spin!boom.el.24 burst.Leaf.grass.8 quiver
payday: icon.Coin.gold.3.me>throw.8.1.Coin.gold.fan.spin!star.gold emit.Coin.gold.6.2 quiver.2
populationbomb: clones.6*.5>dash*.5!star.white*.5 hit.Fist.normal.1.2*.5 quiver.2*.5
pound: hop.1.6*.6>lunge.48!hit.Palm.normal.1.3 star.white knock.6
present: icon.Bag.blood.3.me hop.1.12>throw.1.3.Bag.blood.arc!boom.rainbow.22 burst.Star.rainbow.10
quickattack: lines.white*.7 clones.2*.4>dash*.7!star.white knock.9
rage: icon.Anger.fire.3.me glow.fire shiver.3>lunge.52!hit.Fist.fire.2.3 knock.8 up.fire.2@160
ragingbull: smoke.el.5.me shiver.4 icon.Horn.el.4.me>dash!facets.el star.el.2 smoke.el.7 quake.6 knock.20
rapidspin: whirl.3!star.white.2 ring.white.2.44.floor burst.white.12 knock.8 twirl.1
retaliate: tint.blood.2 icon.Sword.blood.3.me*.8>dash!cross.gold.36 star.blood quake.4 knock.14
return: emit.Heart.pink.5.2.me>dash!star.pink.2 burst.Heart.pink.10.46 knock.12
rockclimb: hop.3.16 quake.2 rise.Rock.rock.4.2.me>leap.76!star.rock.2 burst.Rock.rock.10 quake.5 dizzy
scratch: rear*.6>lunge.48!claw.white.3 knock.5
secretpower: orbit.Ask.violet.4.2>lunge.52!boom.violet.18 sparkle.rainbow.8.foe knock
selfdestruct: icon.Bang.blood.4.me shiver.6 glow.blood>boom.fire.46.me flash quake.8!boom.lava.32 smoke.black.8 knock.22 quake.8
skullbash+: crouch*1.4 glow.steel up.steel.3
skullbash: rear icon.Skull.cream.3.me>dash lines.cream!hit.Skull.cream.1.6 star.gold.2 quake.6 knock.20
slam: spin.1*.8>lunge.52!hit.Tail.rust.1.5.down slam quake.4@380
slash: icon.Claw.steel.3.me*.7>dash!slash.steel.2.44.5 star.white*.7 knock.9
smellingsalts: icon.Salt.white.4.me*.8>lunge.50!hit.Palm.cream.2.4 powder.white.14 quiver.4
spikecannon: crouch*.5>throw.2.2.Needle.gold*.6!star.gold*.7 burst.Needle.gold.5.24*.8 quiver.3*.6
stomp: leap.70!hit.Boot.rust.1.4.down squash quake.4 smoke.sand.4
strength: aura.fight.14 swell.20>lunge.56!hit.Fist.normal.1.5 lift.30 star.gold knock.12
struggle: shiver.5 icon.Drop.water.2.me>lunge.40!star.normal quiver.3 kickback.12
superfang: eyes.blood>lunge.56!bite.white.5 squash flash.blood.3 facets.blood
tackle: crouch*.6>lunge.52!star.white knock.8
tailslap: spin.1*.5>lunge.46*.6!hit.Tail.cream.1.4*.7 star.cream*.7 twirl.1*.6
takedown: crouch>dash!star.normal.2 smoke.sand.5 quake.4 knock.16 kickback.12
thrash: icon.Anger.orange.3.me shiver.6 quake.2>lunge.54!hit.Fist.orange.4.3*1.5 quake.5*1.3 quiver.5*1.3
veeveevolley: emit.Heart.rust.6.2.me hop.2.14>dash!star.gold.3 burst.Heart.pink.12.60.2 burst.Star.gold.8 knock.16
visegrip: icon.Crab.rust.3.me>lunge.50!bite.rust.3 squash
wrap: sway.1*.7>lunge.58!bind.cream.5 squash quiver.1
bloodmoon: orb.blood.34.craters dark.black.5 eyes.blood>charge.blood.30.14>beam.blood.14 tint.blood.4!boom.blood.38 flash.blood.6 quake.8
boomburst: swell.34 tint.violet.2>ring.violet.4.170.me wave.white.6 quake.6!boom.violet.30 ring.white.3.70 quake.7 knock.18
echoedvoice: stretch float.3.2.Note.teal>wave.teal.6!ring.teal.4.50 emit.Note.teal.4 quiver.2
hyperbeam: tint.orange.3 charge.orange.44.16 shiver.2>beam.orange.14 flash.orange.4 kickback.20!boom.orange.40 rays.gold.10 quake.8 knock.20
hypervoice: swell.24>wave.gold.6 ring.gold.2.90.me!ring.gold.3.60 quiver.5 quake.3
judgment: tint.el.3 levitate.26 halo.gold>orb.el.26.foe skybeam.gold.8.me>fall.Disc.el.12.1.wide.trail!skybeam.el.24 boom.el.30 rays.gold.12 quake.6
razorwind+: spin.2 twister.white.60.me
razorwind: wings.white.3*.6>crescent.white.4.20!slash.white.4.32.3 gale.white.24 quiver
relicsong: sway.2 float.8.2.Note.gold tint.gold.2>wave.green.5!ring.gold.3.60 emit.Notes.green.5 dizzy
revelationdance: sway.3 orbit.Fan.el.6.1.spin>ball.el.11.rings spin.2!boom.el.26 burst.Petal.el.12 quiver
round: sway.1 orbit.Note.rainbow.6.1.flat>wave.pink.3.full!emit.Note.rainbow.6 ring.pink.2.46 quiver.2
snore: icon.Z.white.4.me swell.16>throw.4.2.Z.white.fan wave.white.3!ring.white.2.44 quiver.4
sonicboom: spin.1*.6>crescent.steel.1.20*.7!ring.steel.3.46 star.white quiver.3
spitup: swell.30 stretch>shots.cream.7.6!splash.cream.24 star.gold.2 knock.10
swift: orbit.Star.gold.6.1.spin>throw.10.1.Star.gold.spin.fan!star.gold burst.Star.gold.8.38 quiver.2
technoblast: glow.steel field.el*.8 charge.el.26.12>beam.el.11.twin beam.white.3!facets.el boom.el.26 static.el.10 quake.4
terablast: tint.el.3 orbit.Crystal.rainbow.6.2 charge.el.34.13>ball.el.14.rings lines.rainbow!facets.rainbow boom.el.30 burst.Crystal.el.12.56 flash quake.4
terastarstorm: space.rainbow orbit.Crystal.rainbow.10.2>rays.rainbow.14.120.me fall.Crystal.rainbow.16.2.wide.trail!boom.rainbow.40 facets.rainbow flash quake.9
terrainpulse: field.el>ball.el.11.rings ring.el.2.80.floor.me!ring.el.4.60 boom.el.20 quiver
triattack: orbit.Ball.rainbow.3.3>shots.fire.1.7 shots.ice.1.7@110 shots.elec.1.7@220!boom.fire.16 facets.ice sparks.elec.8 quiver.4
trumpcard: orbit.Card.gold.6.2.spin>throw.5.2.Card.white.fan.spin!slash.gold.3.26 burst.Card.gold.8.46 quiver
uproar: hop.4.8 icon.Notes.blood.3.me>wave.blood.6 quake.3!ring.orange.4.56 emit.Bang.blood.4 quiver.5
weatherball: levitate.20 charge.el.20.8 icon.Ball.el.4.me>ball.el.11.arc!boom.el.24 rain.el.24*.8 quiver
wringout: aura.blood.16>hands.blood.4.3!twirl.2 squash hue.blood drain.blood.4 quake.4
hiddenpower: orbit.Ball.el.8.1 glow.el>burst.Ball.el.8.50.me shots.el.8.5.wide!star.el.2 ring.el.2.44 quiver

acupressure: icon.Pin.gold.3.me shiver.1>star.gold.me*.8 up.gold.6
afteryou: nod*1.3 sparkle.cream.6>float.1.3.Arrow.gold!icon.Bang.white.2
assist: icon.Hand.gold.3.me.tilt hop.2.8>orbit.Star.gold.4.2 burst.Card.gold.6.50.me
attract: sway.1 emit.Heart.pink.4.2.me>float.7.2.Heart.pink!orbit.Heart.pink.6.1.foe hue.pink
batonpass: icon.Bone.gold.4.me.tilt>retreat burst.white.14.30.me
bellydrum: hop.3.8 icon.Drum.gold.4.me ring.gold.3.60.me quake.3>swell.30 aura.fire.20 up.fire.7
bestow: icon.Bag.gold.3.me nod>float.1.3.Bag.gold!sparkle.gold.8.foe
block: stretch>giant.Cross.blood.5.foe shield.rust.foe.2!icon.Lock.steel.2
camouflage: vanish powder.tea.24.me>glow.grass sparkle.tea.8
captivate: sway.1 icon.Lips.pink.3.me sparkle.pink>float.4.2.Heart.pink!hue.pink down.pink.4
celebrate: hop.3.18 icon.Cake.pink.4.me>rain.Star.rainbow.36 sparkle.rainbow.14
confide: sway.1 thought.Lips.pink.2>float.2.2.Notes.white!thought.Ask.ghost.2.foe down.violet.2
conversion: static.teal.10 facets.teal.me>twirl.1.me glow.teal orbit.Card.teal.5.1
conversion2: static.violet.12 facets.violet.me>glow.violet orbit.Card.violet.5.1 ring.violet.3.60.me
copycat: icon.Eye.white.3.me*.8>clones.2 icon.Mirror.pink.3.me
courtchange: field.gold spin.1>swap.Star.gold ring.gold.2.140.floor.me
defensecurl: shrink.30 harden.normal>shield.normal.dome
disable: eyes.violet>wave.violet.3!giant.Cross.blood.4 static.violet.8 stuck
doodle: icon.Paper.cream.3.me.tilt shiver.1>thread.black.2.2*.8 icon.Pin.black.3.foe>facets.cream.me glow.cream
doubleteam: clones.6 shiver.3>vanish*.6 clones.8*.7
encore: hop.2.10 hands.gold.2.2.me>emit.Notes.gold.4.2.foe spot.gold.foe!star.gold dizzy
endure: crouch aura.orange.20 shiver.2>harden.orange icon.Anger.orange.2.me
entrainment: sway.3 emit.Notes.pink.4.1.me>float.3.2.Notes.pink!dizzy emit.Notes.pink.4
filletaway: icon.Sword.steel.3.me>slash.steel.4.30.3.me emit.Fish.water.2.1.me>aura.blood.18 up.gold.7
flash: glow.white halo.white>rays.white.16.120.me flash.white.9!hue.white dizzy
focusenergy: charge.gold.30.2 crouch>aura.gold.22 icon.Eye.gold.2.me
followme: spot.gold.me hop.2.14>icon.Hand.gold.3.me.tilt!pull.10
foresight: icon.Lens.teal.3.me*.8>target.teal!giant.Eye.teal.4 sparkle.teal.6.foe
glare: dark.black.5 eyes.gold.6!hue.gold sparks.gold.5 stuck
growl: stretch*.7>wave.cream.3!quiver.2 down.normal.2
growth: swell.40 rise.Leaf.grass.6.1.me>up.grass.5 aura.toxic.12
happyhour: hop.3.14>rain.Coin.gold.40 sparkle.gold.14
harden: crouch*.7 harden.steel>sparkle.steel.6 up.steel.2
healbell: icon.Bell.gold.4.me.tilt>ring.gold.3.80.me emit.Note.gold.5.1.me sparkle.green.10
helpinghand: hands.cream.2.3.me*1.2>icon.Hand.gold.3.me up.gold.3
holdhands: hands.pink.2.3.me>emit.Heart.pink.6.1.me sway.1
howl: stretch halfmoon.moon.3>ring.gold.3.90.me aura.rust.14 up.rust.3
laserfocus: icon.Lens.blood.2.me charge.blood.20.2>beam.blood.1 target.blood
leer: eyes.white.5>flash.white.2!quiver.2 down.steel.2
lockon: target.steel>target.blood lines.steel!icon.Bang.blood.3
lovelykiss: sway.1 icon.Lips.blood.3.me>float.1.3.Lips.blood!star.pink emit.Heart.blood.4 emit.Z.white.3.2 dizzy
luckychant: fall.Star.gold.8.1.me>shield.gold.dome orbit.Star.gold.5.1
meanlook: dark.violet.7 giant.Eye.blood.6.me>eyes.blood.6!stuck icon.Lock.dark.3
mefirst: lines.gold clones.2*.6>dash*.7 icon.Bang.gold.3.me
metronome: icon.Hand.white.3.me.tilt sway.2>orbit.Ask.rainbow.7.1 sparkle.rainbow
milkdrink: icon.Cup.white.4.me.tilt stretch>splash.white.12.me emit.Plus.green.4.1.me sparkle.cream.8
mimic: icon.Ask.normal.3.me>thought.Star.gold.2 clones.2 glow.normal
mindreader: spot.psy.foe>thought.Eye.psy.2 target.psy
minimize: shrink.80*1.4>sparkle.white.4 clones.2*.6
morningsun: orb.orange.30.low halo.orange>skybeam.sun.16.me sparkle.sun.12 emit.Plus.green.3.1.me
naturepower: rise.Leaf.grass.6.1.me emit.Drop.water.3.1.me@120 emit.Flame.fire.3.1.me@240>ring.grass.3.120.floor.me quake.3 glow.grass
nobleroar: rear*1.4 icon.Crown.gold.3.me>wave.gold.4 quake.4!quiver.4 down.gold.4
odorsleuth: nod*1.4 smoke.cream.3.me>crawl.cream target.cream
painsplit: tint.violet.2 thread.blood.2.2>swap.blood hue.violet
perishsong: dark.black.8 sway.1 float.6.2.Note.ghost>ring.ghost.4.160.me emit.Skull.ghost.3.2 emit.Skull.ghost.3.2.me
playnice: hop.2.8 float.4.2.Heart.cream!sparkle.cream.6.foe down.pink.2
powershift: facets.gold.me spin.1>orbit.Up.fight.2.2 orbit.Down.steel.2.2
protect: crouch*.7>shield.green.dome flash.green.2
psychup: icon.Eye.violet.3.me*.8>drain.violet.10 up.violet.4
recover: charge.white.30.2 glow.white>sparkle.green.14 ring.green.2.44.me
recycle: orbit.Can.green.3.2.spin>icon.Bag.green.3.me spiral.green.36.me
reflecttype: icon.Mirror.rainbow.4.me>beam.rainbow.4.multi*.7 facets.rainbow.me glow.rainbow
refresh: rain.Drop.water.14*.8 glow.white>sparkle.white.10 emit.Bubble.water.5.1.me
revivalblessing: tint.gold.3 skybeam.gold.20.me halo.gold>emit.Feather.white.8.2.me ring.gold.3.90.me sparkle.gold.14
roar: rear*1.3 swell.20>wave.orange.5 quake.5!fling
safeguard: ring.teal.2.60.me>shield.teal.dome orbit.Plus.teal.5.1.flat
scaryface: dark.black.7 giant.Mask.blood.7.me!quiver.4 emit.Tear.water.3 down.ghost.4
screech: stretch shiver.4>wave.violet.7 static.violet.6!quiver.6 down.steel.5
sharpen: facets.steel.me icon.Crystal.steel.3.me>slash.white.2.20.2.me up.steel.2 glow.steel
shedtail: spin.1 emit.Tail.gold.1.4.me>smoke.white.8.me retreat icon.Doll.gold.4.me
shellsmash: harden.steel shiver.4>burst.Shell.rust.12.70.2.me burst.Shard.cream.14.me flash.white.4 up.fight.6 
simplebeam: icon.Ask.gold.3.me hop.1.6>beam.gold.4.wavy!spiral.gold.40 thought.Ask.gold.2.foe
sing: sway.2 float.7.2.Note.pink>emit.Z.white.4.2 emit.Note.pink.4 hue.pink
sketch: icon.Pin.rainbow.3.me.tilt>thread.rainbow.3.1 facets.white icon.Paper.white.3.me
slackoff: squash.me shrink.12 icon.Z.cream.3.me>emit.Bubble.cream.4.1.me sparkle.green.8
sleeptalk: emit.Z.white.4.2.me sway.1>thought.Bang.gold.2
smokescreen: swell.10*.7>throw.1.3.Bomb.black.arc!smoke.black.16 fog.black hue.black
softboiled: icon.Egg.white.5.me hop.1.8>burst.Egg.cream.5.36.me sparkle.gold.8 emit.Plus.green.4.1.me
splash: hop.4.20*1.5 splash.water.14.me splash.water.12.me@480
spotlight: hop.1.6>spot.white.foe sparkle.white.8.foe
stockpile: swell.26 charge.cream.22.6>up.cream.3 orbit.Ball.cream.3.2
stuffcheeks: icon.Berry.blood.4.me nod>swell.26 burst.Berry.blood.5.30.me up.steel.4
substitute: smoke.white.6.me shrink.25>icon.Doll.green.5.me burst.white.14.40.me
supersonic: stretch*.8>wave.violet.5!orbit.Ask.violet.4.1.flat.foe dizzy
swagger: sway.2 icon.Crown.gold.3.me>wave.blood.2!icon.Anger.blood.4 dizzy up.blood.4.foe
swallow: swell.20 charge.cream.24.7>shrink.14 sparkle.green.10 emit.Plus.green.3.2.me
sweetscent: sway.1 emit.Flower.pink.5.1.me>gale.Petal.pink.24 fog.pink!down.pink.2
swordsdance: orbit.Sword.steel.6.2.out spin.2>cross.white.40.me up.gold.6 flash.white.2
tailwhip: spin.2*1.2 icon.Tail.cream.3.me.tilt!quiver.1 down.cream.2
tearfullook: icon.Tear.water.3.me emit.Tear.water.4.1.me>eyes.water.3!down.water.4 quiver.1
teatime: icon.Cup.tea.4.me smoke.white.4.me>float.1.3.Cup.tea emit.Berry.blood.2.2 emit.Berry.blood.2.2.me
teeterdance: sway.3*1.2 emit.Ask.orange.4.1.me>dizzy*1.2 orbit.Star.orange.5.1.flat.foe
tickle: hop.2.6>hands.cream.5.2!quiver.6 emit.Tear.white.3 down.cream.4
tidyup: spin.3 gale.white.24>sparkle.white.16 sparkle.white.12.foe up.cream.4
transform: shiver.3 glow.pink>static.pink.16 facets.pink.me shrink.60 spiral.pink.40.me
whirlwind: wings.white.5>gale.white.54 twister.white.100!fling
wish: orb.gold.10.low rush.gold fall.Star.gold.1.4.me.trail>sparkle.gold.16 halo.gold
workup: shiver.2 icon.Anger.orange.2.me aura.orange.16>up.orange.4 stretch
yawn: stretch*1.3 icon.Bubble.white.4.me>float.2.3.Bubble.white!emit.Z.cream.2.2 thought.Z.white.2.foe

agility: lines.psy clones.4>up.psy.6 shiver.4
allyswitch: tele flash.psy.3>clones.2 tele sparkle.psy
amnesia: icon.Ask.psy.4.me.tilt sway.1>thought.Ask.psy.2 up.psy.6
barrier: crouch*.7>shield.pink.2 facets.pink.me up.pink.5
calmmind: levitate.18*1.3 ring.teal.3.60.me charge.teal.20.2>glow.teal up.teal.4
cosmicpower: space.violet levitate.14 orbit.Star.violet.8.1>up.violet.5 shield.violet.dome
gravity: tint.black.5 orb.violet.20>rush.violet quake.7 squash squash.me ring.violet.3.150.floor.me
guardsplit: shield.teal*.7 shield.steel.foe*.7>swap.teal glow.steel hue.steel
guardswap: icon.Lock.steel.2.me icon.Lock.steel.2>swap.Lock.steel
healblock: ring.violet.2.60.foe>giant.Plus.violet.5!giant.Cross.blood.5 static.violet.8 hue.violet
healingwish: halo.pink emit.Star.pink.8.2.me skybeam.pink.16.me>faint sparkle.pink.18
healpulse: charge.pink.20.8>wave.pink.4.full!sparkle.pink.12.foe emit.Plus.pink.5.2 hue.pink
heartswap: icon.Heart.pink.4.me icon.Heart.violet.4>swap.Heart.pink
hypnosis: eyes.psy>wave.psy.6!spiral.psy.50 emit.Z.white.3.2 dizzy
imprison: tint.violet.3 eyes.violet>ring.violet.2.80.foe!cage.violet icon.Lock.violet.3
instruct: icon.Hand.gold.3.me>wave.gold.2!icon.Bang.gold.3 star.gold
kinesis: icon.Spoon.steel.5.me.tilt shiver.1>flash.white.3!static.psy.6 hue.white dizzy
lightscreen: glow.sun>shield.sun.2 rays.sun.8.60.me
lunarblessing: orb.moon.24.low tint.moon.2>skybeam.moon.14.me emit.Moon.moon.4.1.me sparkle.green.12
lunardance: orb.moon.28.craters spin.3>emit.Moon.violet.6.1.me faint sparkle.moon.16
magiccoat: spin.1 orbit.Star.pink.5.1>shield.rainbow.dome sparkle.rainbow
magicpowder: hop.1.8 powder.violet.16.me>gale.pink.14!powder.rainbow.44 spiral.violet.34 hue.psy
magicroom: field.violet ring.violet.3.140.me>static.pink.10 emit.Bag.violet.2.2 emit.Bag.violet.2.2.me
meditate: levitate.24*1.4 orbit.Ball.gold.5.1.flat>ring.gold.2.50.me up.gold.2
miracleeye: giant.Eye.psy.5.me>beam.psy.2 target.psy!hue.psy sparkle.psy.8.foe
powersplit: aura.fight.12*.7 hue.fight>swap.fight glow.fight
powerswap: icon.Fist.fight.3.me icon.Fist.fight.3>swap.Fist.fight
powertrick: spin.1 icon.Fist.gold.3.me>facets.fight.me facets.steel.me@150 glow.gold
psychicterrain: levitate.12 ring.psy.4.150.floor.me>field.psy emit.Ball.psy.6 emit.Ball.psy.6.me
psychoshift: spiral.poison.40.me>ball.poison.8.slow!hue.poison smoke.poison.6 sparkle.white.6
reflect: glow.blueflame>shield.blueflame.2.brick flash.blueflame.2
rest: squash.me shrink.10 emit.Z.white.5.2.me>sparkle.green.14 halo.white tint.dark.2
roleplay: icon.Mask.gold.4.me.tilt>drain.Mask.gold.3 glow.gold clones.1
skillswap: icon.Bulb.gold.3.me icon.Bulb.psy.3>swap.Bulb.gold
speedswap: lines.elec shiver.4>swap.Boot.gold
takeheart: icon.Heart.water.5.me swell.16>burst.Heart.water.10.50.me up.water.4 sparkle.water
telekinesis: glow.psy hands.psy.2.3>lift.40*1.3 ring.psy.3.40.floor
teleport: static.psy.8 tele>tele vanish*.6 sparkle.psy.8
trick: hop.2.12 icon.Ask.violet.3.me>swap.Bag.violet smoke.violet.4.me smoke.violet.4
trickroom: dark.violet.6 clock.violet.60.me.rev>field.pink facets.pink.me facets.pink quiver.3
wonderroom: field.teal spin.1>static.teal.10 swap.Lock.teal facets.teal.me
confusion: glow.psy>wave.psy.3!hue.psy lift.16 orbit.Star.psy.4.1.flat.foe
dreameater: tint.ghost.6 thought.Z.white.2.foe>eyes.ghost!bite.ghost.4 drain.Bubble.pink.12 hue.ghost
eeriespell: tint.violet.3 orbit.Candle.violet.4.2>wave.violet.4 float.4.2.Skull.violet!boom.violet.24 spiral.violet.40 quiver
esperwing: wings.psy.5 clones.2>crescent.psy.3.18 lines.psy!slash.psy.2.38.4 sparkle.psy.8.foe knock.8
expandingforce: field.psy*.8 glow.psy>ring.psy.5.180.me quake.3!boom.psy.26 ring.pink.3.60 lift.18
extrasensory: eyes.gold levitate.10>static.gold.10 wave.gold.3!ring.gold.4.44 hue.gold twirl.1
freezingglare: tint.ice.3 eyes.ice.6>beam.ice.3 beam.psy.2@80!ice.ice*.8 facets.psy quiver.2
futuresight: clock.psy.36.me eyes.psy>portal.psy.30.me!portal.psy.36 fall.Star.psy.6.2.trail boom.psy.26@300 hue.psy
glitzyglow: orbit.Star.violet.8.2.spin glow.violet>rays.violet.10.90.me ball.violet.12!boom.violet.24 burst.Star.pink.12.54 shield.violet@200
hyperspacehole: vanish*.7 portal.gold.40.me>portal.rainbow.44!burst.rainbow.24.60 rays.gold.8 lift.24 quake.3
luminacrash: tint.teal.3 charge.teal.24.4 icon.Bulb.teal.3.me>rays.teal.12.100!boom.teal.30 facets.teal down.teal.5@240
lusterpurge: glow.blueflame levitate.16 sparkle.blueflame>flash.blueflame.6 beam.blueflame.8!boom.blueflame.28 rays.white.12 quiver
mirrorcoat: icon.Mirror.pink.4.me shield.pink>beam.pink.7 flash.pink.4!facets.pink boom.pink.22 knock.12
mistball: glow.pink levitate.16 charge.pink.20.9>ball.pink.11.slow fog.pink!smoke.pink.10 burst.Feather.pink.8 quiver
mysticalpower: tint.violet.2 orbit.Star.teal.6.1 charge.violet.24.8>ball.violet.11.rings!ring.teal.3.54 boom.violet.22 up.teal.3@200
photongeyser: dark.black.7 charge.white.40.14>flash skybeam.white.22!geyser.rainbow.60 boom.white.34 rays.rainbow.14 quake.8
prismaticlaser: glow.white orbit.Crystal.rainbow.8.2.flat charge.rainbow.40.14>beam.rainbow.16.multi beam.white.3 flash!facets.rainbow boom.rainbow.36 quake.8
psybeam: glow.pink*.7>beam.psy.5.wavy!ring.psy.2.40 hue.psy dizzy
psychic: tint.psy.3 levitate.10 glow.psy>wave.violet.3.full!toss hue.psy spiral.psy.40 star.psy@480
psychicnoise: shiver.3 stretch>wave.psy.6 static.psy.12!ring.psy.4.50 quiver.5 emit.Cross.psy.2.2
psychoboost: tint.psy.4 levitate.22 orbit.Ball.teal.6.2 charge.psy.30.14>ball.psy.17.sparks!boom.psy.40 spiral.teal.60 flash.psy.4 quake.7 down.psy.4.me@240
psyshock: orbit.Crystal.psy.8.1 glow.psy>throw.9.2.Shard.psy!star.psy.2 burst.Shard.psy.12.42 knock.9
psystrike: dark.violet.6 levitate.24 orbit.Ball.violet.8.2>shots.violet.10.7.wide quake.3!boom.violet.32 facets.white ring.psy.3.70 quake.7
psywave: sway.1 shiver.2>beam.rainbow.5.multi.wavy wave.psy.3!hue.psy ring.rainbow.3.44 quiver.3
storedpower: charge.pink.40.5 aura.psy.18 up.psy.3>ball.pink.13!boom.pink.28 ring.violet.3.54 quiver.4
synchronoise: ring.psy.2.50.me ring.psy.2.50.foe>wave.pink.5 hue.pink!ring.pink.4.60 static.pink.8 quiver.4
twinbeam: eyes.gold*.7>beam.pink.4.twin*.7!star.pink*.8 ring.psy.1.34*.8 quiver.3*.7
heartstamp: sway.1*.8 emit.Heart.pink.3.2.me>leap.50!hit.Heart.pink.1.6.down burst.Heart.pink.8.40 squash
psyblade: icon.Sword.psy.4.me*.9 glow.psy>dash!slash.psy.2.50.7 sparks.pink.6 facets.psy knock.10
psychicfangs: glow.psy eyes.psy*.7>lunge.56!bite.psy.4 facets.pink ring.psy.1.44 quiver.4
psychocut: spin.1*.8>crescent.pink.2.22!slash.pink.2.44.5 sparkle.pink.8.foe knock
psyshieldbash: shield.psy.dome aura.psy.14>dash!star.psy.2 facets.teal knock.16 up.teal.3@200
zenheadbutt: levitate.12 icon.Bulb.psy.2.me charge.psy.16.6>lunge.60!star.psy hit.Ball.psy.1.6 ring.psy.2.44 knock.12

alluringvoice: sway.2 emit.Heart.pink.3.1.me float.4.2.Note.fairy>wave.fairy.4!orbit.Heart.fairy.5.1.foe ring.fairy.3.46 dizzy
dazzlinggleam: glow.fairy charge.fairy.20.3>rays.fairy.16.150.me flash.fairy.6!sparkle.fairy.16.foe burst.fairy.20 quiver
disarmingvoice: stretch*.8 icon.Heart.fairy.2.me>throw.5.2.Heart.pink.fan wave.pink.2!ring.fairy.2.44 quiver.2
drainingkiss: sway.1 icon.Lips.pink.3.me>lunge.50!emit.Lips.pink.2.3 emit.Heart.pink.4 drain.Heart.pink.8
fairywind: spin.1 sparkle.fairy.8>gale.fairy.30!twister.fairy.50 sparkle.pink.8.foe quiver.2
fleurcannon: orbit.Petal.fairy.12.2.spin charge.fairy.36.16>beam.fairy.13 gale.Petal.pink.20!boom.fairy.36 burst.Flower.pink.10.60.2 quake.7 down.fairy.3.me@240
lightofruin: dark.black.8 icon.Flower.blood.4.me charge.fairy.44.18>beam.fairy.17.spiral flash!boom.blood.30 boom.fairy.44 rays.fairy.14 quake.10 kickback.24
mistyexplosion: field.fairy glow.fairy swell.30 charge.fairy.36.14>boom.fairy.58.me fog.fairy flash.fairy.7!boom.pink.38 smoke.fairy.12 quake.8 knock.20
moonblast: orb.moon.30 tint.fairy.2 charge.moon.30.12>ball.moon.14!boom.fairy.30 burst.Star.moon.10.52 quiver.4
naturesmadness: tint.grass.3 eyes.fairy orbit.Petal.fairy.6.1>crack.fairy ring.fairy.2.140.floor.me!geyser.fairy.40 hue.fairy squash
sparklyswirl: spin.2 sparkle.fairy.16>stream.Star.fairy.40!twister.Star.fairy.80 sparkle.rainbow.12.foe sparkle.green.8@300
springtidestorm: tint.pink.3 gale.Petal.pink.30 sway.1>gale.Heart.pink.30 surf.pink.40!twister.Petal.pink.90 burst.Heart.pink.10 quiver.4
strangesteam: swell.20 smoke.fairy.6.me>stream.fairy.54.wide fog.violet!smoke.fairy.12 spiral.pink.36 dizzy
magicaltorque: smoke.fairy.6.me shiver.3 orbit.Star.fairy.5.1>dash lines.fairy!burst.Wheel.fairy.4.42.2 burst.Star.pink.10 quake.4 dizzy
playrough: hop.2.10 emit.Heart.pink.2.1.me>leap.40!smoke.pink.8 star.fairy.4 burst.Star.gold.6 quiver.6 
spiritbreak: aura.fairy.20 icon.Fist.fairy.4.me>dash!hit.Fist.fairy.1.6 boom.fairy.24 facets.violet knock.16 down.violet.2@200
aromaticmist: sway.1 smoke.pink.6.me>fog.pink sparkle.pink.8 up.pink.2
babydolleyes: icon.Eye.water.3.me sway.1 sparkle.pink.8>eyes.fairy.4!down.fairy.2 emit.Heart.pink.2.1
charm: spin.1 emit.Heart.pink.5.1.me>float.5.2.Heart.fairy sparkle.pink!hue.pink down.pink.5
craftyshield: spin.1 orbit.Key.fairy.4.2>shield.fairy.2 sparkle.gold.8
decorate: icon.Cake.fairy.3.me>float.6.2.Berry.pink!sparkle.fairy.14.foe up.fairy.5.foe
fairylock: tint.fairy.3 icon.Key.gold.5.me.tilt>ring.fairy.3.150.floor.me cage.fairy cage.fairy.me
floralhealing: orbit.Flower.pink.5.1>float.6.2.Flower.pink!rise.Flower.pink.6 sparkle.green.12.foe
flowershield: rise.Flower.pink.7.2.me ring.pink.2.60.floor.me>shield.pink.dome orbit.Petal.pink.8.1 up.fairy.3
geomancy+: field.rainbow levitate.12 charge.rainbow.44.4
geomancy: tint.fairy.3 drain.rainbow.20 aura.rainbow.24>glow.fairy up.rainbow.7 rays.rainbow.12.90.me
mistyterrain: levitate.8 fog.fairy ring.fairy.3.160.floor.me>field.fairy smoke.fairy.6 smoke.fairy.6.me
moonlight: orb.moon.26 tint.black.4 halo.moon>sparkle.moon.14 emit.Plus.green.3.1.me glow.moon
sweetkiss: hop.1.10 icon.Lips.pink.3.me>float.1.4.Heart.pink!orbit.Heart.pink.4.1.flat.foe dizzy

anchorshot: stretch icon.Anchor.steel.3.me*.8>throw.1.4.Anchor.steel thread.steel.1.2!hit.Anchor.steel.1.5 bind.steel.3 quake.3
behemothbash: harden.gold giant.Shell.gold.6.me aura.gold.20>leap.70!hit.Shell.gold.1.7.down boom.gold.32 flash.gold.4 quake.9 squash
behemothblade: giant.Sword.gold.8.me tint.gold.3 charge.gold.30.2>dash!cleave.gold.66 slash.gold.1.60.10 flash.gold.4 quake.8
bulletpunch: glow.steel*.5>dash*.6!hit.Fist.steel.4.3*1.2 star.white.2 quiver.4
doubleironbash: spin.2*.7 glow.steel>dash*.7!hit.Nail.steel.1.6 star.steel ring.steel.1.40 knock.10
geargrind: icon.Gear.steel.3.me.tilt*.7>throw.1.3.Gear.steel.spin*.8!hit.Gear.steel.1.5 sparks.gold.5 quiver.3
gigatonhammer: icon.Hammer.steel.7.me.tilt spin.2>leap.80!hit.Hammer.steel.1.9.down boom.steel.36 ring.white.3.110.floor quake.10 squash
gyroball: spin.4 orbit.steel.6.1.flat>whirl.5!star.steel.2 ring.steel.3.50.floor twirl.2 knock.8
hardpress: aura.steel.12>shield.steel.2.foe!squash hands.steel.2.4 facets.steel quake.4
heavyslam: ascend*.8>dive!star.steel.2 squash ring.steel.3.90.floor quake.10 smoke.steel.6
ironhead: harden.steel nod*.8>lunge.60!hit.Ball.steel.1.6 star.white burst.steel.14 knock.13
irontail: glow.steel tumble>lunge.40!hit.Tail.steel.1.7.down slash.steel.1.44.7 squash quake.4
magnetbomb: orbit.Ball.steel.5.1>throw.5.2.Bomb.steel.fan pull.8!boom.steel.18 sparks.elec.6 ring.steel.1.40
metalburst: harden.steel shiver.3 charge.steel.20.4>burst.Shard.steel.16.90.2.me shots.steel.10.5.wide!boom.steel.28 burst.Shard.steel.12.50 quake.5
metalclaw: glow.steel*.6 icon.Claw.steel.2.me*.6>lunge.52!claw.steel.3 sparks.gold.3 knock.7
meteormash: orbit.Star.gold.5.1 icon.Fist.steel.4.me lines.gold>dash!hit.Fist.steel.1.7 burst.Star.gold.12.60 flash.gold.3 quake.6 knock.18
smartstrike: target.steel*.8 icon.Horn.steel.3.me>dash!hit.Horn.steel.1.5 facets.steel knock.10
spinout: spin.4 smoke.steel.6.me>whirl.4!sparks.gold.8 star.steel.3 quake.6 knock.18 down.steel.4.me@200
steelroller: shrink.10 quake.3>roll.4 lines.steel!star.steel.3 crack.steel ring.steel.2.120.floor quake.8 squash
steelwing: glow.steel wings.steel.5*.8>lunge.58!slash.steel.1.46.8.curve sparkle.white.5.foe knock.10
sunsteelstrike: space.sun orb.sun.34 glow.sun>dash rush.sun lines.sun!boom.sun.44 rays.sun.16.110 flash.sun.7 quake.10 knock.22
autotomize: shiver.4 burst.Nail.steel.8.60.me>burst.Gear.steel.5.50.me clones.3 up.steel.5
gearup: orbit.Gear.steel.4.2.spin shiver.2>orbit.Gear.gold.4.3.spin up.gold.4
irondefense: harden.steel*1.3 crouch>shield.steel.2.brick up.steel.6
kingsshield: icon.Crown.gold.3.me crouch>shield.gold.dome giant.Shell.steel.5.me sparkle.gold.6
metalsound: shiver.5>wave.steel.7 static.steel.10!quiver.5 facets.steel down.steel.6
shelter: harden.rock shrink.20>shield.rock.dome.brick up.rock.5
shiftgear: orbit.Gear.steel.5.3.spin.flat spin.1>lines.steel icon.Gear.gold.5.me.tilt up.elec.6
doomdesire: tint.gold.4 orb.gold.12.low levitate.20 orbit.Star.gold.5.1>rush.gold.up skybeam.gold.10.me!portal.gold.30 skybeam.gold.22 boom.steel.36 flash quake.8
flashcannon: glow.steel charge.steel.34.13>ball.steel.13.rings beam.white.4@100!boom.steel.26 rays.white.10 quiver.4
makeitrain: icon.Coin.gold.6.me hop.1.10>rain.Coin.gold.60 gale.Coin.gold.24!burst.Coin.gold.16.60.2 boom.gold.26 quake.4 down.gold.2.me@200
mirrorshot: icon.Mirror.steel.4.me flash.white.3>beam.steel.6!facets.white hue.white quiver.3
steelbeam: tint.steel.4 shiver.4 charge.steel.44.18 burst.Shard.steel.10.70.me>beam.steel.17 kickback.26 flash!boom.steel.44 facets.steel quake.10
tachyoncutter: glow.violet*.6>crescent.steel.1.24*.6!slash.violet.1.50.6*.8 static.violet.6*.8 knock.7

aquacutter: rear*.7 charge.water.12.5>crescent.water.1.22 beam.water.2!slash.water.1.50.4 splash.water.14
aquajet: splash.water.18.me aura.water.12*.7>dash lines.water!splash.water.28 star.water knock.13
aquastep: sway.2 orbit.Drop.water.6.1 spin.2>dash!splash.teal.26 star.water.2 ring.teal.2.50.floor up.water.2@200
aquatail: tumble splash.water.16.me>lunge.46!hit.Tail.water.1.7 slash.water.1.48.9.curve splash.water.30 quake.4
clamp: icon.Shell.water.4.me*.8>lunge.52!bite.Shell.water.4 bind.water.2 splash.water.10 squash
crabhammer: icon.Crab.orange.5.me rear>leap.50!hit.Crab.orange.1.7.down splash.water.36 star.gold quake.6
dive+: submerge splash.water.30.me ring.water.3.60.floor.me
dive: crawl.water*.8>dash!geyser.water.50 splash.water.30 lift.30 star.water
fishiousrend: eyes.water.5 aura.water.16>lunge.58!bite.teal.6 burst.Fish.water.5.50 splash.water.24 quake.6
flipturn: spin.1 splash.water.12.me>dash!hit.Tail.water.1.4 splash.water.20 retreat
jetpunch: splash.water.14.me*.6 icon.Fist.water.3.me*.6>dash*.7!hit.Fist.water.1.5 ring.water.2.50 splash.water.20 knock.15
liquidation: glow.water aura.water.20>dash!star.water.3 burst.Drop.water.14.56.2 facets.water knock.14 quake.4
razorshell: icon.Shell.cream.3.me*.7>dash!slash.water.2.42.4 burst.Shell.cream.3.36 splash.water.12
surgingstrikes: aura.water.10*.5>dash*.5!hit.Fist.water.1.4*.8 splash.water.16*.8 ring.white.1.40*.8 knock.8*.8
tripledive: submerge*.6 splash.water.12.me*.6>leap.50*.7!splash.water.26*.9 star.water*.8 squash*.8
waterfall: ascend*.7 geyser.water.50.me>rush.water leap.80!pillar.water.18 lift.34 splash.water.26 quake.3
wavecrash: surf.water.60 aura.water.24>dash lines.water!boom.water.34 splash.water.50 quake.8 knock.22 kickback.20
aquaring: ring.water.2.40.me.floor orbit.Drop.water.6.1.flat>bind.water.3.me sparkle.water.10
lifedew: fall.Drop.teal.8.2.me levitate.8>ring.teal.2.50.floor.me emit.Plus.green.4.1.me sparkle.teal.10
raindance: spin.2 rush.water.up>tint.water.4 rain.water.90*1.3
soak: rear>throw.1.5.Drop.water.arc!splash.water.44 hue.water stuck
watersport: hop.2.12 geyser.water.40.me>rain.water.24 splash.water.20.me
withdraw: shrink.35 harden.water>giant.Shell.water.5.me up.water.2
bouncybubble: hop.2.16 emit.Bubble.water.6.1.me>float.6.3.Bubble.water!burst.Bubble.teal.10.50.2 splash.water.18 drain.Bubble.water.8@160
brine: rear*.8 charge.teal.12.6>stream.teal.40 stream.Salt.white.16!splash.teal.30 powder.white.12 hue.teal
bubble: rear*.6>float.7.1.Bubble.water!burst.Bubble.water.6.26 quiver.2
bubblebeam: swell.12*.7>stream.Bubble.water.36!burst.Bubble.water.12.40 splash.water.12 quiver.3
chillingwater: glow.ice charge.water.16.6>stream.water.44 gale.Snow.ice.10!splash.ice.30 hue.ice down.ice.2@160
hydrocannon: tint.water.4 quake.2 charge.water.44.18>ball.water.20.sparks kickback.24!boom.water.42 splash.water.60 flash.water.4 quake.10 knock.24
hydropump: swell.18 charge.water.24.10>beam.water.12 stream.water.40 kickback.10!splash.water.50 boom.water.24 quake.5 knock.16
hydrosteam: orb.sun.16.low charge.lava.20.10>stream.water.60 stream.white.24!splash.water.30 smoke.white.12 hue.fire quiver.4
muddywater: tint.mud.2 rear>surf.mud.58!splash.mud.44 hue.mud quiver.3 down.mud.2@200
octazooka: swell.16 charge.black.14.8>ball.black.12!splash.black.40 smoke.violet.6 hue.black
originpulse: tint.blueflame.4 glow.blueflame orbit.Ball.blueflame.10.2>shots.blueflame.14.6.wide surf.blueflame.40!boom.blueflame.36 splash.water.40 rays.blueflame.10 quake.7
scald: glow.fire*.7 smoke.white.4.me>stream.water.50 stream.fire.10!splash.water.30 smoke.white.9 hue.fire
snipeshot: target.water*.9 crouch>beam.water.2 lines.water!star.water burst.Drop.water.10.40 knock.12
sparklingaria: sway.2 orbit.Bubble.water.8.2 float.4.2.Note.water>ring.water.4.150.me!burst.Bubble.water.14.56.2 sparkle.water.12.foe splash.water.20
splishysplash: hop.1.14 sparks.elec.5.me>surf.elec.54 surf.water.60@80!splash.water.36 sparks.elec.10 quiver.4
steameruption: quake.3 swell.24 smoke.orange.6.me>stream.white.70.wide stream.water.30!geyser.white.60 boom.orange.26 smoke.white.12 quake.6
surf: hop.1.12*.8>surf.water.80!splash.water.44 quiver.4 stuck
watergun: rear*.6>stream.water.26.thin!splash.water.16 quiver.2
waterpledge: rear pillar.water.8.me>crawl.water!pillar.water.20 splash.water.20 quiver
waterpulse: glow.water charge.water.12.8>ball.water.9.rings.slow!ring.water.4.54 dizzy
watershuriken: spin.1*.5>throw.1.3.Shuriken.water.spin*.6!splash.water.12*.8 slash.water.1.24.2*.8 quiver.2*.6
waterspout: tint.water.3 quake.3 geyser.water.70.me>rain.Drop.water.50 surf.water.50!geyser.water.60 splash.water.50 quake.7
whirlpool: spin.1 crawl.water!vortex.water.40.44 bind.water.3 twirl.2 splash.water.12

armorcannon: harden.orange charge.fire.30.10 icon.Shell.orange.3.me>throw.3.4.Shell.orange beam.fire.7!boom.fire.36 burst.Shard.orange.14.60.2 quake.6 down.orange.3.me@200
blastburn: tint.lava.4 aura.lava.26 quake.3>crack.lava ring.fire.2.160.floor.me!pillar.lava.30 boom.lava.44 flash.fire.6 quake.10 kickback.10
blueflare: tint.blueflame.5 aura.blueflame.24 charge.blueflame.34.14>ball.blueflame.18!pillar.blueflame.26 boom.blueflame.38 quake.7
burningjealousy: eyes.lava icon.Anger.violet.3.me aura.violet.16>stream.lava.50 crawl.violet!pillar.lava.18 smoke.violet.8 icon.Anger.blood.3
burnup: aura.fire.30 glow.lava swell.30>beam.lava.12 ring.fire.3.140.me!boom.lava.40 rays.fire.10 quake.6 smoke.black.7.me
ember: rear*.6>throw.3.1.Flame.fire!burst.fire.10.24 quiver.2
eruption: tint.lava.4 quake.6 geyser.lava.70.me swell.20>fall.Rock.lava.16.2.wide.trail!boom.lava.34 smoke.black.10 quake.8
fierydance: spin.3 orbit.Flame.fire.8.2 wings.fire.3>stream.Flame.fire.30 gale.fire.14!vortex.Flame.fire.18.40 boom.fire.22 up.fire.2@240
fireblast: rear charge.fire.28.11>ball.lava.15!cross.fire.46 boom.fire.36 burst.Flame.fire.10.60.2 quake.5
firepledge: rear pillar.fire.8.me>crawl.fire!pillar.fire.20 burst.Flame.fire.8 quiver
firespin: spin.1 stream.fire.24.thin!twister.fire.76 bind.fire.3 quiver.3
flameburst: rear*.8>ball.fire.10.arc!boom.fire.24 burst.Flame.orange.14.66 ring.fire.1.50
flamethrower: rear*1.1 glow.fire*.7>stream.fire.90!pillar.fire.14 hue.fire quiver.3
fusionflare: orb.lava.20.low charge.lava.40.18 levitate.16>ball.lava.22 tint.lava.3!boom.lava.44 rays.sun.12 ring.fire.3.80 quake.8
heatwave: wings.orange.4 swell.14>gale.orange.50 fog.fire!hue.fire quiver.3 smoke.orange.6
incinerate: swell.16*.8>stream.lava.50.wide!burst.lava.22 smoke.black.8 emit.Berry.black.2.1 quiver
inferno: tint.lava.4 eyes.fire rise.Flame.fire.6.2.me>ring.lava.2.120.floor.me!vortex.Flame.lava.24.44 pillar.lava.24 quake.5 hue.black
lavaplume: swell.24 quake.4>burst.Flame.lava.18.110.2.me fog.lava!geyser.lava.50 smoke.black.10 quake.4
magmastorm: tint.lava.4 quake.4 aura.lava>twister.lava.60.me*.6 crawl.lava!vortex.lava.44.46 twister.lava.90 fall.Rock.lava.5.1 quake.6
mindblown: icon.Bomb.pink.4.me spin.2 emit.Star.rainbow.4.1.me>throw.1.5.Ball.pink.arc.spin!boom.rainbow.44 burst.Star.rainbow.16.70.2 flash quake.8 boom.pink.18.me
mysticalfire: spin.1 orbit.Flame.violet.6.2 sparkle.violet>stream.violet.50 stream.Flame.fire.10!pillar.violet.16 spiral.pink.36 down.violet.2@200
overheat: glow.lava aura.lava.30 shiver.4 smoke.white.5.me>stream.white.40 beam.lava.15!boom.lava.40 pillar.fire.20 quake.6 down.lava.4.me@240
searingshot: levitate.12 orbit.Ball.lava.6.2 glow.lava>shots.lava.9.7.wide boom.fire.24.me!boom.lava.34 smoke.fire.8 quake.5
shelltrap: crouch giant.Shell.lava.5.me shiver.2>boom.lava.26.me burst.Shard.lava.12.80.me!boom.fire.36 flash.fire.5 quake.7 knock.16
torchsong: sway.1 emit.Note.fire.5.2.me>stream.Note.fire.26 stream.fire.40!boom.fire.24 emit.Note.gold.5 up.fire.2@240
bitterblade: tint.ghost.3 icon.Sword.ghost.5.me aura.ghost.14>dash!slash.fire.1.52.8 slash.ghost.1.40.4@90 drain.fire.14
blazekick: tumble glow.fire>leap.40!hit.Foot.fire.1.6 boom.fire.24 burst.Flame.fire.8 knock.14
blazingtorque: smoke.black.6.me shiver.3 aura.fire.10>dash lines.fire!burst.Wheel.fire.4.42.2 boom.fire.22 quake.4 knock.16
firefang: eyes.fire*.7>lunge.54!bite.fire.3 boom.fire.18 burst.Flame.fire.6.30
firelash: rear*1.1 aura.fire.10!whip.fire.1 slash.fire.1.44.6@160 burst.fire.18@160 knock@160 down.fire.2@260
firepunch: icon.Fist.fire.3.me*.9 glow.fire>lunge.58!hit.Fist.fire.1.6 burst.Flame.fire.10.44 knock.12
flamecharge: aura.fire.18 hop.2.8>dash lines.orange!star.fire burst.Flame.orange.8 up.fire.3@200 knock.9
flamewheel: vortex.Flame.fire.14.34.me*.8>roll.3!vortex.Flame.fire.12.30*.8 star.fire knock.9
flareblitz: tint.fire.3 aura.lava.30 charge.fire.30.6>dash lines.lava!boom.fire.44 burst.Flame.lava.16.70.2 quake.8 knock.22 kickback.22
heatcrash: glow.lava ascend*.8>rush.lava dive!boom.lava.30 squash quake.9 ring.fire.2.90.floor smoke.black.5
pyroball: hop.1.10 icon.Rock.fire.4.me.tilt>kickback.8*.5 throw.1.5.Rock.lava.spin lines.fire!boom.fire.34 burst.Rock.lava.8.56 quake.5 knock.18
ragingfury: icon.Anger.lava.4.me shiver.6 geyser.lava.30.me>lunge.56!hit.Fist.lava.4.4*1.4 boom.lava.26 quake.6*1.3 quiver.5
sacredfire: halo.sun aura.rainbow.24 orbit.Feather.gold.6.1>stream.sun.60.wide tint.sun.3!pillar.sun.24 burst.Flame.rainbow.14.60 cross.gold.40 quake.5
sizzlyslide: hop.2.16 aura.orange.16>roll.2 lines.orange!boom.orange.24 burst.Flame.fire.10 hue.fire knock.12
temperflare: icon.Anger.fire.3.me glow.fire shiver.5>leap.60!boom.fire.28 hit.Foot.fire.2.4 quake.4 smoke.black.4
vcreate: tint.lava.5 icon.Flame.lava.8.me charge.lava.40.6>dash rush.lava!cross.lava.50 pillar.lava.32 boom.lava.46 flash.fire.6 quake.10 down.lava.5.me@240
burningbulwark: aura.fire.20 crouch>shield.fire.dome orbit.Flame.fire.10.2
sunnyday: orb.sun.30 halo.sun>tint.sun.5*1.2 rays.sun.14.140.me flash.sun.3
willowisp: dark.ghost.4 orbit.Flame.blueflame.5.2.flat>float.5.2.Flame.blueflame!vortex.Flame.blueflame.8.34 hue.blueflame

armthrust: crouch*.4>lunge.46*.6!hit.Palm.fight.1.3*.7 star.gold*.7 knock.6*.7
axekick: stretch>leap.76!hit.Foot.fight.1.6.down slash.orange.1.46.6 squash quake.4 dizzy@200
bodypress: harden.steel ascend*.7>dive!squash star.fight.3 ring.orange.2.80.floor quake.8
brickbreak: rear*.8 icon.Hand.fight.3.me>lunge.56!hit.Hand.fight.1.5.down facets.white burst.Shard.rust.12.46 quake.3
circlethrow: lunge.56!twirl.2 ring.fight.2.50.floor fling@260 star.fight
closecombat: aura.fight.24 icon.Anger.blood.3.me>dash!hit.Fist.fight.7.3*1.9 star.gold.4*1.6 quake.5*1.6 quiver.4*1.5 down.fight.4.me@460
collisioncourse: tint.orange.3 aura.orange.30 glow.lava>ascend*.6>dive rush.orange!boom.orange.42 crack.lava ring.fight.3.110.floor quake.10 squash
combattorque: smoke.rust.6.me shiver.3 icon.Anger.fight.2.me>dash lines.fight!burst.Wheel.steel.4.44.2 star.fight.2 quake.5 knock.18
counter: crouch*1.3 aura.gold.14 icon.Eye.fight.2.me>lunge.50!hit.Fist.gold.1.6 star.fight.3 flash.gold.4 knock.24 quake.4
crosschop: icon.Cross.fight.4.me rear>leap.40!cross.fight.42 star.gold.2 quake.4 knock.12
doublekick: hop.1.10*.5>lunge.50*.7!hit.Foot.fight.1.4*.8 star.white*.8 knock.8*.8
drainpunch: aura.green.12 icon.Fist.green.3.me>lunge.56!hit.Fist.green.1.5 drain.green.16 knock.10
dynamicpunch: glow.fight charge.fight.26.12>leap.30!hit.Fist.blood.1.8 boom.fight.36 quake.8 dizzy knock.10
flyingpress: ascend*.7 emit.Feather.white.4.1.me>dive clones.1!cross.fly.44 squash star.fight.2 quake.6
focuspunch: tint.black.5 charge.white.36.8 levitate.6>dash!hit.Fist.white.1.8 flash rays.fight.12 quake.9 knock.28
forcepalm: rear*.7>lunge.54!hit.Palm.orange.1.5 ring.orange.3.56 wave.orange.2*.5 knock.14
hammerarm: icon.Hammer.fight.4.me.tilt>leap.60!hit.Hammer.fight.1.7.down squash quake.6 down.fight.2.me@200
highjumpkick: crouch*.8>leap.110!hit.Foot.orange.1.6 star.orange.3 lines.orange quake.6 knock.20
jumpkick: crouch*.6>leap.80!hit.Foot.white.1.5 star.white.2 knock.14
karatechop: rear*.7>lunge.52!hit.Hand.white.1.5.down slash.white.1.28.3 knock.7
lowkick: crouch*1.1>lunge.54!hit.Foot.rust.1.4 slash.rust.1.34.4.flat slam
lowsweep: spin.1*.8 crouch>lunge.54!slash.fight.1.44.6.flat star.white smoke.sand.4 down.fight.2@160 toss*.8
machpunch: lines.fight*.6>dash*.5!hit.Fist.fight.1.4 ring.white.2.40 knock.11
meteorassault: tint.gold.3 icon.Sword.gold.6.me aura.fight.24>dash rush.gold!hit.Sword.gold.1.8 boom.fight.42 burst.Star.gold.12.70 quake.10
poweruppunch: glow.fight*.7>lunge.50!hit.Fist.gold.1.4 star.fight knock.6 up.fight.3@160
revenge: icon.Anger.rust.4.me aura.rust.18 shiver.3>lunge.58!hit.Fist.rust.1.6 facets.blood quake.5 knock.18
reversal: shiver.5 aura.blood.24 icon.Drop.water.2.me>lunge.60!toss star.blood.3 hit.Fist.blood.1.5 quake.5@460
rocksmash: rear*.7>lunge.50!hit.Fist.rust.1.4 burst.Rock.rock.8.40 knock.6
rollingkick: tumble.2*.8>lunge.50!hit.Foot.gold.1.4 ring.gold.1.40 twirl.1 knock.8
sacredsword: glow.white icon.Sword.white.5.me sparkle.white.6>dash!slash.white.1.56.8 cross.gold.30@120 sparkle.gold.8.foe knock.10
seismictoss: lunge.60*.8>orb.teal.40.low ascend lift.90*1.2!slam quake.9 star.gold.2 ring.sand.2.90.floor smoke.sand.6
skyuppercut: crouch>lunge.50!hit.Fist.fight.1.6.up toss rush.orange.up star.gold
stormthrow: aura.steel.14*.8>lunge.58!twirl.1 slam quake.6@360 star.white.2 lines.steel
submission: lunge.60 tumble!tumble.2 toss star.fight.2 smoke.sand.8 quake.5
superpower: aura.gold.30 swell.36 quake.4>lunge.62!hit.Fist.gold.1.9 boom.gold.32 quake.10 lift.30 down.gold.4.me@260
thunderouskick: tint.elec.2 glow.elec levitate.10>dash!hit.Foot.gold.1.7 bolt.elec.1.4 ring.gold.2.60 quake.6 down.elec.2@240 knock.16
triplearrows: tumble*.7 icon.Arrow.grass.3.me>throw.3.3.Arrow.grass.fan!star.grass.3 hit.Arrow.gold.3.3 burst.Feather.grass.8 knock.10
triplekick: spin.1*.5>lunge.50*.6!hit.Foot.cream.1.4*.8 star.gold*.7 knock.7*.7
upperhand: hop.1.6*.4 icon.Bang.gold.2.me*.6>dash*.6!hit.Palm.gold.1.6.up icon.Bang.blood.3 knock.10
vitalthrow: crouch*1.2>lunge.58!toss*1.1 ring.normal.1.44.floor star.white@500 quake.4@500
wakeupslap: icon.Bell.gold.2.me.tilt*.8>lunge.50!hit.Palm.cream.1.6 icon.Bang.white.4 star.gold twirl.1
aurasphere: charge.blueflame.30.12 aura.blueflame.10>ball.blueflame.11.rings!boom.blueflame.26 ring.white.2.50 knock.12
finalgambit: aura.white.30 glow.gold emit.Heart.blood.3.2.me>dash vanish@0*.6!boom.white.46 flash quake.9 rays.gold.14
focusblast: crouch charge.gold.40.18*1.2>ball.gold.17.sparks!boom.gold.36 rays.fight.10 quake.7 knock.14
secretsword: glow.teal icon.Sword.teal.5.me levitate.10>crescent.teal.1.28!cross.teal.40 sparkle.teal.10.foe facets.teal
vacuumwave: spin.1*.6>crescent.fight.1.18*.6!ring.white.3.40 star.fight knock.8
bulkup: swell.24 aura.fight.16 shiver.2>stretch icon.Fist.fight.3.me up.fight.4
coaching: icon.Paper.cream.3.me hop.1.8 icon.Hand.gold.2.me.tilt>emit.Bang.gold.3.1.me up.orange.4
detect: icon.Eye.teal.4.me*.8 flash.teal.2>clones.3 sparkle.teal.8
matblock: rear*.7>rise.Card.sand.5.5.me shield.sand.3
noretreat: ring.blood.2.70.floor.me crouch>cage.gold.me aura.gold.20 up.gold.7
octolock: lunge.50>hands.fight.8.2 bind.fight.4!squash icon.Lock.fight.2 down.fight.3
quickguard: lines.gold*.6>shield.orange.1 sparkle.orange.6 flash.orange.2
victorydance: sway.2 spin.3 orbit.Flame.gold.6.1>burst.Star.gold.10.60.me aura.orange.20 up.orange.6

assurance: dark.black.3 eyes.dark*.8>lunge.54!hit.Fist.dark.2.4 star.violet knock.9
beatup: icon.Hand.dark.3.me.tilt*.6 clones.2*.5>dash*.5!hit.Fist.dark.1.4*.7 star.white*.7 knock.7*.6
bite: lunge.50!bite.white.2 star.dark quiver.3
brutalswing: icon.Tail.dark.4.me spin.2>lunge.44!cleave.dark.50 star.blood ring.dark.1.70.floor knock.12
ceaselessedge: icon.Shell.dark.3.me aura.water.10*.8>dash!slash.dark.3.46.6 splash.water.10 rise.Shard.dark.4.1.point@200
comeuppance: tint.blood.4 aura.dark.24 icon.Anger.blood.3.me shiver.3>dash!boom.dark.32 cross.blood.40 quake.6 knock.20
crunch: eyes.blood*.8 dark.black.3>lunge.56!bite.dark.5 facets.blood quake.3 quiver.4
darkestlariat: whirl.5 vortex.dark.20.36.me!twister.dark.60 star.lava.3 hit.Fist.lava.3.4 quake.5 knock.14
falsesurrender: nod*1.5 icon.Tear.water.2.me>vanish*.6 crawl.dark!hit.Horn.dark.3.4 star.violet knock.12
feintattack: vanish*.8 smoke.dark.5.me>emerge*.7!hit.Palm.dark.1.4 star.white knock.9
fling: icon.Bag.rust.3.me.tilt rear>throw.1.3.Bag.rust.arc.spin!star.rust burst.dark.12 knock.8
foulplay: sway.1 eyes.violet>lunge.54!toss*.9 hue.dark star.dark.2 hit.Foot.dark.1.4
hyperspacefury: portal.violet.40.me vanish*.7>portal.dark.30!hands.dark.6.4 hit.Fist.violet.6.4*1.6 burst.violet.24.60 quake.7*1.4
jawlock: eyes.dark*.7>lunge.58!bite.steel.6 bind.dark.2 icon.Lock.steel.2 squash
knockoff: rear*.7>lunge.54!hit.Palm.dark.1.6.down emit.Bag.gold.1.3 star.dark knock.14 slash.dark.1.36.5
kowtowcleave: crouch*1.6 dark.black.3>dash!cleave.dark.58 slash.blood.1.50.7 quake.4
lashout: icon.Anger.dark.4.me shiver.5>lunge.58!claw.blood.4 hit.Fist.dark.2.4 quake.4 knock.12
nightslash: dark.black.7 eyes.blood.3*.7>dash!slash.violet.2.48.6 slash.black.1.40.4@120 knock
payback: crouch*1.2 aura.dark.16>lunge.56!hit.Fist.dark.1.6 boom.dark.20 quake.3 knock.13
powertrip: icon.Crown.dark.3.me aura.violet.20 swell.16>lunge.56!hit.Foot.violet.1.6.down boom.violet.22 squash quake.4
punishment: icon.Hammer.dark.4.me*.9 dark.black.3>lunge.56!hit.Hammer.dark.1.6.down cross.violet.30 slam quake.5
pursuit: crawl.dark lines.dark>dash!star.dark hit.Claw.dark.1.4 knock.10
suckerpunch: dark.black.4*.7 vanish*.3>dash*.5!hit.Fist.violet.1.5 star.gold icon.Bang.violet.2 knock.12
thief: vanish*.6 clones.1>emerge*.7!slash.dark.1.30.3 emit.Bag.dark.1.2 drain.Coin.gold.3 knock.5
throatchop: icon.Hand.dark.4.me rear*.8>lunge.54!hit.Hand.dark.1.5 slash.dark.1.40.6.flat icon.Cross.dark.3@120 quiver
wickedblow: dark.black.6 crouch*1.2 charge.dark.24.6>dash!hit.Fist.black.1.8 flash.blood.4 rays.dark.10 quake.7 knock.20
wickedtorque: smoke.dark.6.me shiver.3 eyes.violet.3>dash lines.dark!burst.Wheel.dark.4.42.2 emit.Z.white.2.2 star.violet.2 quake.4
baddybad: tint.dark.4 icon.Mask.dark.4.me sway.1>wave.dark.5 float.4.2.Skull.dark!boom.dark.26 shield.dark.1@200 quiver.4
darkpulse: glow.dark charge.dark.24.8>wave.dark.5.full!ring.dark.3.54 boom.dark.22 quiver.4
fierywrath: tint.blood.4 aura.blood.24 eyes.blood wings.dark.4>stream.blood.60.wide!pillar.dark.20 boom.blood.24 quake.4
nightdaze: dark.black.8 aura.blood.20 levitate.10>ring.blood.4.170.me!boom.black.34 hue.dark rays.blood.10 quake.4
ruination: tint.blood.5 crack.blood quake.4 eyes.dark.6>rise.Shard.blood.9.2!pillar.black.26 dwindle.50 hue.blood quake.7
snarl: rear*.8 icon.Fang.dark.3.me>wave.dark.4 static.dark.6!quiver.4 down.dark.2@160
darkvoid: dark.black.9 levitate.12 portal.black.36.me>ball.black.16.slow!portal.black.44.floor emit.Z.violet.4.2 stuck
embargo: icon.Bag.dark.3.me*.8>throw.4.2.Link.dark!bind.dark.3 giant.Lock.dark.4 hue.dark
faketears: icon.Tear.water.4.me emit.Tear.water.6.1.me shiver.1>float.1.1.Tear.water!down.water.5 thought.Heart.pink.2.foe
flatter: nod emit.Star.gold.4.1.me>float.4.2.Star.pink!icon.Crown.gold.4 dizzy up.violet.2.foe
honeclaws: icon.Claw.steel.4.me>claw.steel.3.me sparks.gold.4.me up.dark.4
memento: tint.black.5 giant.Skull.ghost.6.me>faint ball.ghost.12.slow!emit.Skull.ghost.4.2 down.ghost.6 hue.ghost
nastyplot: thought.Bulb.dark.2 sway.1 eyes.violet.3>up.violet.6 aura.dark.14
obstruct: crouch*.7 dark.black.3>shield.dark.dome cage.dark.me
partingshot: rear*.7 icon.Anger.dark.2.me>wave.violet.3!down.dark.4 retreat
quash: icon.Down.dark.4.me*.7>giant.Hand.dark.6.foe!squash down.dark.3
snatch: vanish*.6 hands.dark.2.3.me>eyes.gold.3 icon.Bag.gold.3.me
switcheroo: hop.1.10 clones.2>swap.Bag.dark lines.dark twirl.1 
taunt: icon.Hand.blood.3.me.tilt hop.2.6>throw.3.1.Bang.blood!icon.Anger.blood.4 quiver.3
topsyturvy: tumble*.8>ring.dark.2.60.foe toss*1.2!spiral.dark.44 emit.Up.dark.2 emit.Down.dark.2
torment: eyes.blood>float.3.2.Anger.violet!orbit.Anger.violet.4.1.flat.foe quiver.3 hue.violet

astonish: vanish*.6 crawl.ghost>emerge*.6!icon.Bang.ghost.4 giant.Mask.ghost.5 quiver.6
lastrespects: tint.ghost.5 rise.Cross.steel.5.2.me emit.Ghost.ghost.4.1.me>throw.5.2.Ghost.ghost.fan!star.ghost.3 burst.Ghost.ghost.8.56.2 quake.5 knock.14
lick: stretch*.7>lunge.44!hit.Palm.pink.1.4.up slash.pink.1.40.9 splash.pink.8 quiver.5
phantomforce+: portal.ghost.34.me.floor vanish
phantomforce: portal.violet.38>emerge*.8!claw.ghost.4 boom.ghost.28 flash.ghost.4 knock.16
poltergeist: tint.ghost.5 eyes.ghost levitate.10>throw.7.2.Bag.ghost.fan.spin float.3.2.Candle.ghost!star.ghost.4 emit.Ghost.ghost.3.2 toss
ragefist: icon.Fist.blood.3.me aura.ghost.20 shiver.4>dash!hit.Fist.ghost.4.5*1.3 boom.blood.24 quake.6 knock.14
shadowbone: dark.ghost.4 icon.Bone.ghost.4.me.tilt>throw.1.4.Bone.ghost.spin!star.ghost.2 burst.Flame.ghost.10 facets.ghost knock.9
shadowclaw: glow.ghost*.8 icon.Claw.ghost.3.me>dash!claw.ghost.3 smoke.ghost.5 knock.8
shadowforce+: tint.black.6 portal.gold.36.me.floor vanish wings.black.5
shadowforce: tint.black.6 wings.black.6.foe>emerge*.7!boom.black.42 claw.gold.5 rays.ghost.12 quake.9 knock.20
shadowpunch: dark.ghost.3*.7 crawl.ghost*.8!hit.Fist.ghost.1.6.up smoke.ghost.4 knock.8
shadowsneak: burrow*.7>crawl.ghost*.7!rise.Claw.ghost.3.3 star.ghost knock.7
spectralthief: vanish*.7 emit.Ghost.violet.3.2.me>crawl.violet emerge*.8!claw.violet.3 drain.Up.gold.8 hue.ghost
spiritshackle: icon.Arrow.ghost.3.me stretch>throw.1.4.Arrow.ghost!hit.Arrow.ghost.1.5 bind.ghost.2 rise.Nail.ghost.3.2 stuck
astralbarrage: tint.ghost.6 rear portal.ghost.40.me>shots.ghost.14.6.wide throw.6.2.Ghost.ghost.fan!boom.ghost.38 burst.Ghost.ghost.10.70.2 quake.8
bittermalice: tint.ice.3 aura.ghost.18 eyes.ice>stream.ghost.40 stream.Snow.ice.12!ice.ghost*.8 smoke.ghost.8 down.ghost.2@200
hex: tint.ghost.4 orbit.Flame.ghost.6.2>giant.Eye.violet.5.foe!vortex.Flame.ghost.10.36 hue.violet boom.ghost.20
infernalparade: dark.ghost.5 orbit.Flame.violet.8.2.flat sway.1>float.10.2.Flame.ghost!vortex.Flame.violet.18.42 pillar.ghost.16 emit.Ghost.ghost.4
moongeistbeam: space.ghost orb.violet.32.crescent charge.ghost.40.16>beam.ghost.15.spiral!boom.ghost.42 rays.violet.14 flash.violet.5 quake.10
nightshade: dark.black.8 giant.Ghost.ghost.8.me>eyes.blood.4 wave.ghost.2!hue.black quiver.6 emit.Ghost.ghost.2.2
ominouswind: tint.ghost.3 sway.1>gale.ghost.40 gale.Ghost.ghost.5!twister.ghost.60 hue.ghost quiver.3
shadowball: glow.ghost*.8 charge.ghost.26.12>ball.ghost.12.sparks!boom.ghost.26 smoke.black.6 quiver.4
confuseray: dark.black.4 icon.Ball.gold.3.me>float.3.3.Ball.gold!orbit.Ball.gold.5.1.flat.foe dizzy hue.gold
curse: tint.ghost.6 rise.Nail.steel.1.5.me hit.Nail.steel.1.5.down.me*1.2>emit.Skull.ghost.2.2.me crawl.ghost!bind.ghost.3 hue.ghost emit.Skull.ghost.4.2
destinybond: tint.ghost.6 eyes.ghost>thread.ghost.4.2 crawl.ghost ring.ghost.2.60.floor.me ring.ghost.2.60.floor
grudge: dark.black.6 aura.ghost.24 icon.Anger.ghost.3.me>giant.Ghost.blood.6.me smoke.ghost.6.me
nightmare: dark.black.8 thought.Skull.ghost.2.foe>giant.Mask.ghost.7.foe!quiver.5 hue.ghost emit.Skull.violet.3.1
spite: eyes.ghost.5>float.5.2.Skull.ghost!emit.Star.ghost.4.1 static.ghost.6 hue.ghost
trickortreat: orbit.Candle.orange.4.2 hop.2.14>float.3.3.Ghost.orange float.2.2.Cake.pink!giant.Mask.orange.4 hue.ghost emit.Bag.orange.2.1

attackorder: icon.Bee.gold.4.me ring.gold.2.50.me>stream.Bee.gold.26!star.gold.3 vortex.Bee.gold.10.36 quiver.4
bugbite: hop.1.10*.6>lunge.50!bite.bug.3 burst.Shard.bug.6.26 emit.Berry.blood.1.2
fellstinger: rear*.7 icon.Pin.bug.3.me>lunge.56!hit.Pin.bug.1.5 splash.toxic.12 knock.7
firstimpression: hop.1.14*.5 flash.bug.3>dash*.6!cross.bug.36 star.bug.2 icon.Bang.gold.2 knock.18 quake.4
furycutter: icon.Blade.bug.2.me*.6>dash!slash.bug.3.32.3 knock.6
leechlife: wings.bug.3*.8>lunge.54!bite.blood.2 hue.bug drain.blood.14
lunge: crouch*.7 lines.bug>leap.50!star.bug.2 burst.bug.14 squash down.bug.2@160
megahorn: icon.Horn.bug.6.me aura.bug.18>dash!hit.Horn.bug.1.8 star.gold.2 lift.36 quake.6
pinmissile: swell.10*.5>throw.3.1.Pin.bug.arc*.7!star.bug*.8 burst.Needle.bug.4.22*.8 quiver.2*.6
pounce: crouch*.8>leap.90!star.bug squash burst.Leaf.bug.5 down.bug.3@160
skittersmack: shiver.4 crawl.bug>dash!hit.Claw.bug.2.5 star.bug quiver.4 down.toxic.2@180
steamroller: smoke.sand.5.me>roll.3!squash star.bug.2 ring.sand.1.70.floor quake.6
twineedle: rear*.5>lunge.52*.7!hit.Pin.toxic.1.4*.8 star.bug*.7 splash.toxic.6*.7
uturn: glow.bug*.6 lines.green>dash!star.green.2 ring.bug.1.46 knock.12 retreat
xscissor: icon.Cross.bug.4.me*.8>dash!cross.bug.44 burst.bug.12 knock.9
bugbuzz: wings.bug.4 shiver.3>wave.bug.7 static.bug.6!ring.bug.4.54 quiver.6
infestation: ring.bug.1.40.me crawl.bug>stream.Bee.bug.20!vortex.Bee.bug.16.34 bind.black.2 quiver.4
pollenpuff: hop.1.12 charge.honey.16.8>throw.1.4.Ball.honey.arc.spin!boom.honey.24 powder.gold.30 burst.Flower.pink.5
signalbeam: static.rainbow.6*.8 charge.bug.14.7>beam.rainbow.7.multi.zig!facets.rainbow hue.pink dizzy
silverwind: wings.steel.4 sparkle.steel>gale.steel.40 powder.steel.20.me!twister.steel.56 sparkle.white.10.foe quiver.2
strugglebug: shiver.6 hop.2.6>burst.bug.24.70.me wave.bug.3!star.bug.2 quiver.3 down.bug.2@160
defendorder: orbit.Bee.gold.10.1.flat>shield.gold.dome orbit.Bee.bug.8.1 up.bug.4
healorder: orbit.Bee.gold.6.1>emit.Comb.honey.5.2.me sparkle.green.10 splash.honey.10.me
powder: wings.bug.3*.7>gale.black.10!powder.lava.40 powder.black.20 emit.Flame.fire.2.1
quiverdance: wings.rainbow.4 sway.2 powder.rainbow.24.me>spin.1 up.bug.6 sparkle.bug.12
ragepowder: shiver.2 powder.blood.30.me>gale.blood.18!hue.blood icon.Anger.blood.3 pull.10
silktrap: crouch*.7>net.white.me shield.white.dome bind.white.2.me
spiderweb: rear*.7>thread.white.6!net.white stuck icon.Lock.white.2
stickyweb: rear>thread.cream.8.2!net.cream powder.cream.10 ring.cream.2.60.floor
stringshot: rear*.5>thread.white.3.2!bind.white.4 down.white.3
tailglow: dark.black.6 icon.Bulb.bug.4.me>rays.bug.12.80.me glow.bug up.bug.7

aurawheel: spin.2 icon.Wheel.el.4.me.tilt sparks.el.6.me>whirl.4!vortex.el.26.40 sparks.el.10 up.el.3@200 knock.12
boltbeak: icon.Horn.elec.3.me sparks.elec.6.me>dash!hit.Horn.elec.1.6 bolt.elec.1.3 burst.Feather.gold.6 knock.10
boltstrike: tint.elec.4 bolt.elec.3.5.me aura.elec.26>dash lines.elec!boom.elec.42 bolt.elec.3.6 rays.elec.12 flash.elec.5 quake.9 knock.22
doubleshock: glow.elec*.9 charge.elec.30.8 sparks.elec.8.me>dash!hit.Palm.elec.2.5 bolt.elec.2.4 quake.6 sparkle.white.6
fusionbolt: orb.elec.18.low levitate.16 vortex.elec.30.40.me>dash rush.elec!boom.elec.38 sparks.elec.14 ring.blueflame.3.70 quake.8
nuzzle: hop.2.8 emit.Heart.pink.2.1.me>lunge.50!sparks.elec.6 emit.Heart.pink.2.1 quiver.3
plasmafists: field.elec*.7 icon.Fist.elec.5.me aura.teal.16>dash!hit.Fist.elec.3.6*1.2 bolt.teal.2.4 ring.elec.3.80.floor quake.7
spark: sparks.elec.6.me shiver.2>dash!sparks.elec.8 star.elec knock.8
supercellslam: tint.elec.3 ascend*.8 sparks.elec.6.me>dive bolt.elec.1.3!boom.elec.32 squash ring.elec.3.90.floor quake.9
thunderfang: sparks.elec.4.me*.7>lunge.54!bite.elec.3 bolt.elec.1.2 sparks.elec.6 quiver.3
thunderpunch: icon.Fist.elec.3.me*.9 sparks.elec.5.me>lunge.58!hit.Fist.elec.1.6 bolt.elec.1.3 knock.12
volttackle: tint.elec.3 aura.elec.30 sparks.elec.10.me hop.2.6>dash lines.elec!boom.elec.36 sparks.elec.16 flash.elec.4 quake.8 knock.22 kickback.20
wildcharge: rear aura.elec.20 sparks.elec.6.me>dash!star.elec.2 bolt.elec.1.4 burst.elec.24 quake.5 knock.16 kickback.14
zingzap: spin.1 orbit.Spark.elec.6.1.spin>leap.60!star.elec bolt.elec.1.2 burst.Spark.elec.8.40 squash
zippyzap: clones.5*.6 lines.elec>dash*.5!star.elec.3 slash.elec.3.36.3 sparks.elec.8 knock.14
buzzybuzz: hop.2.10 sparks.gold.8.me ring.gold.2.40.me>arc.gold.2 throw.4.1.Spark.gold!net.gold.zap sparks.gold.10 quiver.4
chargebeam: charge.elec.36.9 sparks.elec.4.me>beam.elec.5!star.elec burst.elec.12 up.elec.2@200
discharge: glow.elec shiver.3>sparks.elec.18.me rays.elec.12.120.me!sparks.elec.14 bolt.elec.1.3 quiver.5
electroball: hop.1.10 charge.elec.20.10 sparks.elec.4.me>ball.elec.11.sparks.arc!boom.elec.24 sparks.elec.10 knock.9
electrodrift: tint.violet.3 glow.elec sparks.violet.8.me>roll.3 lines.elec!boom.violet.30 sparks.elec.14 bolt.elec.2.3 quake.8 knock.20
electroshot+: rain.elec.30 bolt.elec.1.3.me charge.elec.40.10
electroshot: tint.elec.3 charge.elec.24.14*.7>beam.elec.12.zig!boom.elec.32 bolt.elec.2.4 quake.7
electroweb: rear*.8 sparks.elec.4.me>thread.elec.5!net.elec.zap down.elec.2@240 stuck
overdrive: icon.Notes.violet.3.me hop.3.8 sparks.violet.6.me>wave.violet.5 wave.elec.4@80!ring.elec.3.60 sparks.violet.10 emit.Notes.violet.3 quake.4
paraboliccharge: glow.gold halo.gold sparks.gold.6.me>ring.elec.4.150.me!sparks.elec.10 drain.elec.18 hue.gold
pikapapow: emit.Heart.gold.5.2.me sparks.elec.8.me hop.1.16>arc.elec.4 float.4.2.Heart.gold!bolt.gold.3.5 burst.Heart.gold.10.56.2 flash.elec.3 quake.5
risingvoltage: field.elec*.9 glow.elec>crawl.elec ring.elec.2.120.floor.me!pillar.elec.16 sparks.elec.10 lift.26
shockwave: shiver.2 glow.elec*.7>wave.elec.3.full arc.elec.1!ring.elec.2.46 sparks.elec.6 quiver.3
thunder: tint.black.5 sparks.elec.6.me>bolt.elec.1.2@60 flash.elec.3!bolt.elec.3.7 boom.elec.28 flash quake.8 quiver.5
thunderbolt: glow.elec sparks.elec.8.me>arc.elec.3!bolt.elec.2.4 sparks.elec.10 quiver.4
thundercage: tint.elec.3 levitate.14 sparks.elec.6.me>arc.elec.2!cage.elec sparks.elec.12 bolt.elec.1.3 stuck
thunderclap: dark.black.4*.6 flash.elec.3>arc.elec.1*.6!bolt.elec.1.6 ring.elec.2.50 icon.Bang.elec.2 quake.4
thundershock: sparks.elec.4.me*.7>arc.elec.1!sparks.elec.5 quiver.2
voltswitch: sparks.elec.6.me spin.1*.7>ball.elec.9.sparks!sparks.elec.10 ring.elec.1.44 retreat
wildboltstorm: tint.elec.3 gale.elec.20 swell.14>gale.white.40 bolt.elec.2.3!twister.elec.90 bolt.elec.3.4 quake.6 quiver.5
zapcannon: crouch charge.elec.44.18*1.2 sparks.elec.6.me>ball.elec.19.sparks.slow kickback.18!boom.elec.40 sparks.elec.18 flash.elec.5 quake.8
charge: charge.elec.44.5 sparks.elec.6.me>glow.elec aura.elec.14 up.elec.2
eerieimpulse: shiver.3 glow.violet>wave.green.4 static.green.6!sparks.violet.6 down.green.5 dizzy
electricterrain: sparks.elec.6.me ring.elec.3.160.floor.me>field.elec sparks.elec.8 flash.elec.3
electrify: icon.Spark.elec.4.me>arc.gold.1!hue.elec orbit.Spark.elec.5.1.foe
iondeluge: levitate.10 ring.elec.2.60.me>rain.elec.70 static.elec.10 tint.elec.3
magneticflux: orbit.Ball.steel.4.1.flat ring.elec.4.60.me>shield.elec.dome sparks.steel.6.me up.elec.4
magnetrise: ring.steel.3.40.floor.me levitate.34*1.4>sparks.elec.5.me levitate.26 up.steel.1
thunderwave: rear*.6>wave.gold.4 arc.elec.1@120!sparks.gold.8 stuck hue.elec

aurorabeam: glow.ice*.7 charge.rainbow.16.7>beam.rainbow.6.multi!sparkle.rainbow.10.foe hue.ice quiver.2
blizzard: tint.ice.4 swell.18>gale.ice.44 gale.Snow.ice.36 fog.white!ice.ice burst.Snow.ice.14.60 quake.4 quiver.4
freezedry: glow.ice>stream.ice.40.thin fog.white*.7!ice.white*.7 facets.ice hue.white
freezyfrost: hop.1.12 orbit.Crystal.ice.6.2 emit.Snow.ice.5.1.me>throw.6.2.Crystal.ice.spin!ice.blueflame burst.Snow.white.14.56 ring.ice.2.60 
frostbreath: swell.20 stretch>stream.ice.70.wide!ice.ice*.6 powder.ice.20 star.ice quiver.4
glaciate: tint.ice.5 crouch charge.ice.30.6>spikes.ice.9.30 fog.ice!ice.ice rise.Icicle.ice.7.3.point quake.6 down.ice.3@300
icebeam: glow.ice*.8 charge.ice.20.9>beam.ice.7.zig!ice.ice sparkle.ice.8.foe
iceburn+: orbit.Snow.ice.8.2 levitate.14 charge.ice.36.8 aura.lava.12
iceburn: tint.ice.4 aura.lava.20 aura.ice.20@80>vortex.Snow.ice.24.50 stream.ice.60.wide!ice.ice boom.fire.36 burst.Shard.ice.14.60.2 quake.8
icywind: swell.10*.8>gale.ice.30!powder.ice.24 emit.Snow.ice.4 down.ice.3@160 quiver.2
powdersnow: rear*.6>stream.Snow.ice.24!powder.white.34 quiver.1
sheercold: tint.ice.7 levitate.10 flash.ice.4>fog.white ring.ice.3.180.me!ice.white burst.Crystal.ice.16.70.2@240 flash quake.8@240
avalanche: quake.3 shiver.3 icon.Snow.ice.4.me>surf.white.50 fall.Ball.white.12.3.wide!smoke.white.12 squash quake.7
freezeshock+: orbit.Snow.ice.8.2 levitate.14 sparks.elec.8.me charge.ice.30.8
freezeshock: tint.ice.4 sparks.elec.10.me aura.ice.20>dash lines.ice!ice.ice bolt.elec.3.5 burst.Shard.ice.14.60.2 quake.8
glaciallance: tint.ice.5 rear*1.2 rise.Icicle.ice.5.4.me.point>throw.3.6.Icicle.ice lines.ice!hit.Icicle.ice.1.8 burst.Shard.ice.18.74.2 flash.ice.5 quake.10
iceball: orbit.Snow.ice.5.1*.7>roll.3 smoke.white.4.me!star.ice burst.Ball.white.8.40.2 quake.3 knock.10
icefang: glow.ice*.6>lunge.54!bite.ice.3 facets.ice ice.ice*.6
icehammer: icon.Hammer.ice.5.me.tilt rear>leap.60!hit.Hammer.ice.1.8.down burst.Shard.ice.14.50.2 squash quake.7 down.ice.2.me@200
icepunch: icon.Fist.ice.3.me*.9 glow.ice>lunge.58!hit.Fist.ice.1.6 burst.Snow.ice.10.42 facets.ice knock.12
iceshard: rear*.4>throw.3.2.Shard.ice*.6!star.ice burst.Shard.ice.8.32 quiver.3
icespinner: spin.3 ring.ice.2.50.floor.me sparkle.ice>whirl.4!slash.ice.3.36.3 burst.Snow.ice.8 ring.ice.2.70.floor knock.10
iciclecrash: rear quake.2>fall.Icicle.ice.7.3.point.wide!burst.Shard.ice.14.50 squash quake.6 star.ice
iciclespear: rear*.5>throw.1.3.Icicle.ice*.6!star.ice*.8 burst.Shard.ice.5.28*.8 quiver.3*.6
mountaingale: icon.Crystal.ice.7.me rear quake.3>throw.1.7.Crystal.ice.arc.spin!boom.ice.32 burst.Crystal.ice.12.66.2 gale.ice.24 quake.8 knock.20
tripleaxel: spin.3*.5 orbit.ice.4*.5>leap.40*.6!hit.Foot.ice.1.5*.8 ring.ice.1.40*.8 burst.Snow.ice.5.30*.8 knock.7*.7
auroraveil: levitate.10 sparkle.ice>curtain.rainbow shield.ice.2 sparkle.rainbow.12
chillyreception: icon.Ball.ice.3.me.tilt hop.2.6>rain.Snow.ice.40 fog.ice retreat
hail: rear rush.ice.up>tint.ice.4 rain.Pebble.ice.50*1.2
haze: swell.12 smoke.black.6.me>fog.black fog.dark@200 smoke.ghost.8
mist: swell.10 smoke.white.6.me>fog.white shield.white.dome
snowscape: spin.1 emit.Snow.ice.6.1.me>tint.white.3 rain.Snow.ice.70*1.3 fog.white

boneclub: icon.Bone.cream.3.me.tilt*.8>lunge.52!hit.Bone.cream.1.5.down star.white knock.8
bonemerang: rear*.5!boomer.Bone.cream.3*.9 star.gold@280*.8 knock.8@280*.8
bonerush: icon.Bone.cream.3.me.tilt*.5>lunge.50*.6!hit.Bone.sand.1.4*.8 star.sand*.7 quiver.3*.6
bulldoze: hop.2.14 quake.3>crack.sand smoke.sand.5.me!rise.Pebble.sand.8 quake.5 slam*.8 down.ground.2@200
dig+: burrow smoke.mud.6.me burst.Mud.mud.10.40.me
dig: crawl.mud quake.2 dig!burst.Mud.mud.14.50.2 lift.34 star.ground smoke.mud.5
drillrun: spin.4*.8 smoke.ground.4.me>dash!drill.ground.2 burst.Pebble.ground.10.44 knock.12 quake.3
earthquake: tint.ground.2 hop.1.40*1.1>quake.8 ring.ground.3.170.floor.me crack.ground!rise.Rock.ground.8.2 slam quake.10*1.4
fissure: tint.black.4 rear*1.2 quake.5>crack.lava*1.3 quake.9!portal.black.44.floor stuck dwindle.60 rays.lava.8 quake.10
headlongrush: aura.ground.22 crouch smoke.ground.6.me>dash lines.ground!star.ground.3 boom.ground.30 rise.Rock.ground.6.2 quake.9 knock.24 down.ground.3.me@240
highhorsepower: rear*1.3 aura.gold.10 quake.2>leap.60!hit.Boot.ground.2.6.down star.gold.2 smoke.sand.6 quake.7 squash
landswrath: tint.grass.3 levitate.20 charge.green.30.4>crack.green ring.green.3.170.floor.me!geyser.green.50 rays.green.10 quake.8 lift.24
magnitude: icon.Clock.ground.3.me.tilt shiver.4>quake.6*1.4 ring.sand.4.150.floor.me!rise.Pebble.ground.10.2 quake.8 quiver.5
precipiceblades: tint.lava.4 rear quake.5 aura.lava.18>spikes.lava.9.52 quake.7!rise.Shard.lava.9.5 geyser.lava.40 lift.36 quake.10
sandtomb: glow.sand>stream.sand.40!vortex.sand.44.40 bind.sand.3 stuck
stompingtantrum: icon.Anger.ground.4.me hop.4.12 quake.4>leap.40!hit.Boot.mud.3.5.down*1.2 smoke.mud.7 quake.7 squash
thousandarrows: tint.green.4 levitate.14 burst.Arrow.green.14.80.me>fall.Arrow.green.18.2.wide.point.trail!star.green.4 burst.Arrow.green.10.50 slam quake.8
thousandwaves: tint.green.4 quake.3 aura.black.16>surf.green.46 crawl.black!ring.green.4.80.floor vortex.black.24.40 stuck quake.7
earthpower: glow.ground levitate.8>crack.orange ring.orange.2.120.floor.me!geyser.lava.44 pillar.ground.14 lift.20 quake.5
mudbomb: rear*.8>throw.1.4.Mud.mud.arc!boom.mud.22 splash.mud.30 hue.mud
mudshot: rear*.6>shots.mud.7.5!splash.mud.24 burst.Mud.mud.6 down.mud.2@160
mudslap: spin.1*.6>throw.4.2.Mud.mud.fan!splash.mud.16 hue.mud dizzy*.8
sandsearstorm: tint.sand.4 swell.16 aura.lava.12>gale.sand.60 gale.fire.16!twister.sand.95 pillar.lava.10 hue.fire quake.5
scorchingsands: quake.2 glow.lava>stream.sand.60.wide stream.lava.24!splash.sand.36 smoke.orange.7 hue.lava
mudsport: tumble.2 splash.mud.22.me>splash.mud.30.me glow.mud ring.mud.2.120.floor.me
rototiller: crawl.mud quake.2>rise.Mud.mud.6.2.me rise.Leaf.grass.6.1.me@160 up.grass.4
sandattack: spin.1*.7>stream.sand.26!powder.sand.24 hue.sand dizzy*.8
shoreup: drain.sand.18 vortex.sand.20.36.me.in>glow.sand sparkle.green.10 rise.Pebble.sand.6.1.me
spikes: rear*.7>throw.6.2.Nail.steel.arc.spin!rise.Nail.steel.7.2 sparkle.steel.5.foe

breakingswipe: icon.Tail.green.4.me spin.1>lunge.50!cleave.green.56 star.dragon quake.4 down.green.2@160
dragonclaw: glow.dragon*.8 icon.Claw.dragon.4.me>dash!claw.dragon.4 burst.dragon.14 knock.10
dragondarts: icon.Arrow.dragon.3.me*.6>throw.1.4.Horn.green lines.green*.6!boom.dragon.18*.8 star.green*.8 knock.9*.7
dragonhammer: tumble aura.dragon.14>leap.70!hit.Hammer.dragon.1.7.down star.dragon.2 squash quake.6
dragonrush: tint.blueflame.3 aura.dragon.28 giant.Fang.dragon.5.me>dash rush.dragon!boom.dragon.34 star.white.2 quake.7 knock.22
dragontail: spin.2*.8 aura.dragon.10>lunge.52!hit.Tail.dragon.1.7 slash.dragon.1.46.8.curve fling@140
dualchop: icon.Hand.dragon.3.me*.6>lunge.52*.7!hit.Hand.dragon.1.5.down*.9 slash.dragon.1.34.5*.9 knock.8*.8
glaiverush: tint.ice.3 rear*1.2 icon.Blade.dragon.6.me>dash lines.ice!cleave.ice.64 boom.dragon.34 burst.Shard.ice.10 quake.9 knock.20
orderup: icon.Fish.orange.4.me hop.2.12>dash!splash.water.18 burst.Fish.orange.4.44.2 star.dragon up.dragon.2@200 knock.9
outrage: icon.Anger.dragon.4.me aura.lava.20 shiver.6 quake.3>lunge.60!boom.dragon.36 hit.Claw.lava.4.4*1.4 quake.8*1.3 quiver.5
scaleshot: shiver.3*.5>throw.3.2.Scale.dragon*.6!star.dragon*.8 burst.Scale.dragon.6.30*.8 quiver.3*.6
clangingscales: rear*1.2 orbit.Scale.gold.10.2.out shiver.5>wave.gold.6 burst.Scale.gold.12.100.2.me!ring.gold.4.64 burst.Scale.dragon.12 quiver.5 down.gold.2.me@200
coreenforcer: tint.green.5 levitate.24 icon.Z.green.6.me charge.green.40.16>beam.green.12 skybeam.green.12!boom.green.40 giant.Z.green.8 rays.green.12 quake.9
dracometeor: space.dragon rear aura.dragon.20>orb.orange.12 rush.orange fall.Rock.orange.14.3.wide.trail.slant!boom.orange.38 boom.dragon.24@120 quake.10 down.dragon.4.me@260
dragonbreath: swell.12*.8>stream.dragon.50!hue.dragon sparks.dragon.5 quiver.3
dragonenergy: tint.blood.4 aura.dragon.30 swell.26 orbit.Ball.blood.6.2>beam.blood.13.spiral beam.elec.4@90!boom.dragon.42 rays.elec.12 quake.9
dragonpulse: glow.dragon charge.dragon.26.11>ball.dragon.12.rings beam.violet.4@80!boom.dragon.26 ring.violet.3.56 quiver.4
dragonrage: eyes.blood shiver.3>throw.4.3.Flame.dragon!pillar.dragon.12 hue.dragon quiver.2
dynamaxcannon: tint.blood.4 orb.blood.22.low charge.pink.44.18>beam.pink.15 kickback.18!boom.pink.42 ring.blood.4.90 quake.9
eternabeam: space.blood charge.blood.50.22*1.3 levitate.20>beam.blood.18.spiral beam.pink.6 flash.blood.6!boom.blood.50 rays.pink.16.120 static.blood.16 quake.12
ficklebeam: icon.Ask.dragon.3.me clones.3>beam.dragon.4.twin beam.dragon.3.wavy@100!boom.dragon.22 star.green.2 quiver.3
nihillight: dark.black.9 icon.Cross.green.5.me charge.green.40.8>rays.green.16.180.me flash.green.8!facets.green boom.black.40 static.green.12 quake.9
roaroftime: space.steel clock.steel.60.me charge.violet.40.14>beam.violet.14 clock.violet.50.rev!boom.steel.40 clock.steel.44 static.violet.10 quake.10
spacialrend: space.pink glow.pink wings.pink.4>crescent.pink.2.30!portal.pink.40 slash.pink.1.64.10 facets.white quake.7
twister: spin.2*.8>gale.dragon.20!twister.dragon.76 twirl.2 quiver
clangoroussoul: aura.gold.28 orbit.Scale.gold.8.2.out shiver.5>ring.gold.4.100.me quake.4 up.gold.7 glow.dragon
dragoncheer: rear icon.Crown.dragon.3.me>ring.dragon.3.90.me aura.dragon.18 emit.Bang.dragon.3.2.me
dragondance: sway.2 aura.dragon.22 twister.dragon.70.me>up.dragon.6 stretch glow.blood

paleowave: tint.rock.3 rear>surf.rock.64!splash.mud.30 burst.Bone.cream.6.44 quiver.3
shadowstrike: dark.black.6 crawl.black>dash*.6!cross.ghost.34 star.black knock.12
polarflare: tint.ice.3 aura.fire.18>curtain.fire*.8 stream.fire.40.wide!pillar.fire.18 facets.ice emit.Snow.ice.4

10000000voltthunderbolt: tint.elec.5 orbit.Spark.rainbow.8.2 icon.Crown.gold.4.me charge.elec.50.16*1.3>arc.rainbow.7 flash.elec.5!bolt.rainbow.7.7 boom.elec.52 rays.rainbow.16.120 flash quake.13
aciddownpour: tint.poison.6 rain.violet.60 levitate.10>surf.poison.40!vortex.poison.50.60 portal.poison.56.floor splash.poison.60 quake.10
alloutpummeling: tint.fight.5 aura.fight.34 lines.fight>throw.12.3.Fist.orange.fan!hit.Fist.fight.10.4*2.4 boom.fight.48@500 quake.10*2
blackholeeclipse: dark.black.10 levitate.20 charge.black.50.20>portal.black.60.me*.6 ball.black.24.slow!portal.black.70 vortex.dark.40.60.in dwindle.70 boom.black.50@400 quake.12
bloomdoom: tint.grass.5 field.grass rise.Flower.pink.10.2.me>skybeam.sun.20.me rush.grass!boom.grass.52 rise.Flower.rainbow.10.4 burst.Petal.pink.24.90 quake.11
breakneckblitz: tint.normal.4 aura.gold.34 lines.gold clones.6>dash lines.white!boom.white.50 star.gold.5 flash quake.12 knock.30
catastropika: tint.elec.5 sparks.elec.14.me ascend>dive rush.elec!boom.elec.54 bolt.elec.5.7 ring.elec.4.120.floor squash quake.13
clangoroussoulblaze: space.gold orbit.Scale.gold.14.2.out swell.24>ring.gold.6.200.me wave.dragon.8!boom.gold.50 burst.Scale.gold.20.90.2 ring.dragon.5.90 quake.12 up.gold.6@300
continentalcrush: tint.rock.5 levitate.16 rise.Rock.rock.10.3.me quake.5>orb.rock.40.foe quake.6!drop.Rock.rock.12 boom.rock.52@340 burst.Rock.rock.16.90.3@340 quake.14@340 squash@340
corkscrewcrash: tint.steel.5 spin.5 glow.steel>dash rush.steel!drill.steel.3 boom.steel.48 facets.steel quake.11 lift.24
devastatingdrake: space.violet aura.dragon.34 giant.Wing.dragon.8.me>beam.dragon.18.spiral rush.dragon!boom.dragon.56 twister.dragon.110 rays.violet.14 quake.12
extremeevoboost: orbit.Star.rainbow.9.3 halo.rainbow>skybeam.rainbow.18.me aura.rainbow.30 up.rainbow.9.2 flash.white.4
genesissupernova: space.psy levitate.30 orbit.Star.psy.10.2 charge.psy.50.20>ball.psy.26.slow!boom.psy.58 rays.psy.18.140 ring.violet.5.110 field.psy flash quake.13
gigavolthavoc: tint.elec.6 charge.elec.50.20 sparks.elec.12.me>ball.elec.24.sparks!boom.elec.50 bolt.elec.5.6 net.elec.zap flash.elec.7 quake.12
guardianofalola: tint.gold.5 giant.Doll.gold.10.me halo.gold>giant.Fist.gold.10.foe!hit.Fist.gold.1.14.down boom.gold.50 dwindle.50 quake.13
hydrovortex: tint.water.6 submerge surf.water.90>crawl.water rain.Bubble.water.40!vortex.water.60.64 geyser.water.60 splash.water.60 twirl.3 quake.11
infernooverdrive: tint.lava.6 aura.lava.34 charge.lava.50.24>ball.lava.28!boom.lava.60 pillar.lava.40 burst.Flame.lava.20.100.3 flash.fire.7 quake.13
letssnuggleforever: tint.pink.4 emit.Heart.pink.10.2.me hop.3.14>dash hands.pink.2.5!smoke.pink.14 star.pink.6 burst.Heart.pink.18.80.3 squash quake.11
lightthatburnsthesky: dark.black.10 giant.Crystal.gold.9.me charge.gold.60.26*1.4>flash.gold.9 skybeam.sun.34 beam.gold.12!boom.white.60 rays.rainbow.20.170 facets.gold flash quake.14
maliciousmoonsault: tint.blood.6 ascend*.8 aura.lava.24>orb.blood.26.low dive rush.blood!boom.lava.52 star.black.5 ring.blood.4.120.floor squash quake.14
menacingmoonrazemaelstrom: space.violet orb.violet.44.crescent wings.violet.7 charge.violet.50.22>ball.violet.26 beam.black.8!boom.violet.58 vortex.violet.50.64 rays.ghost.16.130 quake.14
neverendingnightmare: dark.ghost.8 portal.ghost.50.me.floor emit.Ghost.ghost.6.2.me>crawl.ghost hands.black.8.3!hands.ghost.10.4 bind.ghost.5 boom.ghost.50 quake.11
oceanicoperetta: tint.water.5 sway.2 float.8.2.Note.teal charge.water.40.10>throw.1.10.Bubble.water.arc!boom.water.52 burst.Bubble.water.20.90.3 emit.Notes.teal.6.2 splash.water.60 quake.12
pulverizingpancake: tint.gold.3 icon.Z.white.5.me hop.3.20 quake.4>ascend*.7>dive!squash*1.5 star.gold.5 ring.gold.5.150.floor smoke.sand.14 quake.15
savagespinout: tint.bug.5 thread.white.6.2>lift.90 thread.white.8.2!slam bind.white.6 boom.bug.46 net.white quake.11
searingsunrazesmash: space.sun orb.sun.50 aura.sun.34 giant.Sun.sun.9.me>ascend*.6>dive rush.sun!boom.sun.60 rays.sun.20.160 ring.lava.4.110 flash.sun.8 quake.15
shatteredpsyche: tint.psy.5 levitate.20 ring.psy.4.80.me hands.psy.4.3>toss lines.psy!facets.psy facets.violet@160 boom.psy.48 slam static.psy.14 quake.11
sinisterarrowraid: dark.ghost.7 orbit.Arrow.ghost.12.2.out ascend*.8>dive throw.12.3.Arrow.ghost.fan!star.ghost.6 boom.ghost.50 burst.Feather.grass.16.90 quake.12
soulstealing7starstrike: dark.black.8 orbit.Star.violet.7.3 icon.Fist.ghost.5.me>dash!hit.Fist.ghost.7.5*2 burst.Star.violet.7.80.3@500 boom.ghost.48@500 quake.12*1.6
splinteredstormshards: tint.rock.6 rear*1.3 orbit.Shard.rock.10.3>fall.Shard.orange.18.3.wide.trail ring.orange.2.150.me!boom.rock.50 burst.Shard.rock.22.90.3 facets.orange quake.13
stokedsparksurfer: surf.elec.50 sparks.elec.10.me hop.1.30>dash rush.elec surf.elec.80!boom.elec.46 sparks.elec.24 ring.gold.4.90 splash.elec.40 quake.11
subzeroslammer: tint.ice.6 rise.Crystal.ice.8.4.me levitate.30>beam.ice.18 gale.Snow.ice.30!ice.ice*1.3 rise.Icicle.ice.9.5.point burst.Crystal.ice.18.90.3@400 flash.ice.6@400 quake.12
supersonicskystrike: tint.fly.5 wings.fly.7 ascend rush.fly.up>dive*1.2 rush.white!boom.fly.50 burst.Feather.white.20.90.2 ring.white.4.120.floor squash quake.13
tectonicrage: tint.ground.6 burrow quake.6 burst.Rock.ground.12.70.2.me>crack.lava*1.3 crawl.mud quake.8!portal.lava.56.floor geyser.lava.70 boom.ground.50 stuck quake.14
twinkletackle: tint.fairy.4 orbit.Star.fairy.10.2 spin.3 float.8.2.Star.fairy>dash lines.fairy!boom.fairy.48 burst.Star.rainbow.20.90.3 sparkle.fairy.20.foe quake.11
`;
  G.MOVES_FX = {}; for (const l of TXT.split('\n')) { const i = l.indexOf(':'); if (i > 0) G.MOVES_FX[l.slice(0, i)] = l.slice(i + 1).trim(); }
  if (typeof module !== 'undefined') module.exports = G.MOVES_FX;
})(typeof window === 'undefined' ? globalThis : window);
