# Cloud Kitchen Tycoon

Run your own cloud kitchen. Start with one stove in Kolkata and grow into a chain across eight Indian cities. A 3D management game for a desktop browser.

**Play:** https://raj-sense.github.io/cloud-kitchen-tycoon/

The first load brings in about 45 MB of models, textures and sound.

## What you do

- Hire cooks, helpers, packers and cleaners, train them and keep them rested
- Set the menu and prices. Price too high and orders vanish
- Build the floor from 29 machines, then fix whatever jams first
- Open outlets on real city maps, with managers and a central kitchen
- Fight rival brands with a campaign, or buy them out
- Raise money from investors and hit the order target they set
- Deal with cooks who do not turn up, buyers who pad the bills, suppliers who stop the vans, and weeks when the orders dry up
- Get through cloudbursts, power cuts, food safety visits, vegetarian weeks and festivals

Four modes: Scale it (biryani, volume), Brand it (gourmet burgers, margin), City by city, and Free play.

## Run it locally

```
python3 -m http.server 8000
```

Open http://localhost:8000. There is no build step. Every balance number lives in `js/data.js` and can also be changed inside the game, under Numbers.

## Credits

Built with three.js. Streets and water © OpenStreetMap contributors (ODbL). Song and voices made with ElevenLabs (elevenlabs.io). Third-party models, materials and fonts keep their own licences; the full list is in [CREDITS.md](CREDITS.md). Shop names and wall advertisements are invented.
