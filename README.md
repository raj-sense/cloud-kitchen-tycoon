# Cloud Kitchen Tycoon

Run your own cloud kitchen. Start with one stove in Kolkata and grow into a chain across sixteen Indian cities. A 3D management game for a desktop browser.

**Play:** https://raj-sense.github.io/cloud-kitchen-tycoon/

The first load is about 12 MB. Sharper textures follow while you play. It is made for a laptop or desktop.

## What you do

- Hire cooks, helpers, packers and cleaners, train them and keep them rested
- Set the menu and prices. Price too high and orders vanish
- Build the floor from 29 machines, then fix whatever jams first
- Open outlets on real city maps, with managers and a central kitchen
- Fight rival brands with a campaign, or buy them out
- Raise money from investors and hit the order target they set
- Deal with cooks who do not turn up, buyers who pad the bills, suppliers who stop the vans, and weeks when the orders dry up
- Get through cloudbursts, power cuts, food safety visits, vegetarian weeks and festivals

Five modes: Scale it (biryani, volume), Brand it (gourmet burgers, margin), City by city, Free play, and a Weekly challenge where everyone gets the same city, food and problems for 14 days.

## Every city has its own rule

| City | Rule |
|---|---|
| Kolkata | Durga Puja brings 80% more orders for four days |
| Bengaluru | Rides take 30% longer from 6 to 9 pm |
| Mumbai | Orders jump 50% after 9.30 pm |
| Delhi NCR | Wedding and party orders come three times as often |
| Hyderabad | Biryani under 4 stars struggles to sell |
| Chennai | Loyal customers. Rivals take half as many orders |
| Lucknow | Prices matter 25% more here |
| Pune | Offices and hostels. Weekdays up 15%, weekends down 15% |
| Jaipur | Tourist town. Weekends up 40%, weekdays down 15% |
| Ahmedabad | Mostly vegetarian, and discounts work twice as well |
| Kochi | Heavy monsoon, but fish costs 40% less |
| Chandigarh | Fewer orders, much bigger bills |
| Indore | Night food city. Quiet by day, up 70% after 9.30 pm |
| Guwahati | Ingredients cost 12% more, and rain cuts deliveries by half |
| Bhubaneswar | The best cooks to hire, at the lowest wages |
| Varanasi | Meat sells a third as well. Festivals double your orders |

## Run it locally

```
python3 -m http.server 8000
```

Open http://localhost:8000. There is no build step. Every balance number lives in `js/data.js` and can also be changed inside the game, under Numbers.

## Credits

Built with three.js. Streets and water © OpenStreetMap contributors (ODbL). Song and voices made with ElevenLabs (elevenlabs.io). Third-party models, materials and fonts keep their own licences; the full list is in [CREDITS.md](CREDITS.md). Shop names and wall advertisements are invented.
