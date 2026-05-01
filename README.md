# Numberblocks Grid Spel

Een educatief grid-based tekening/kleur spel voor kinderen, geïnspireerd door Numberblocks.

## Features

- 🎨 Interactief grid met kleuren gebaseerd op Numberblocks 1-9
- 📐 Verschillende grid groottes: 1×1 tot 10×10 (vierkante getallen)
- 👆 Touch en muis support
- 🖼️ Officiële Numberblocks afbeeldingen
- 🧹 Clear functionaliteit
- ⛶ Fullscreen mode

## Gebruik

### Lokaal draaien

```bash
cd /home/wouter/numberspel
python -m http.server 8000
```

Open dan je browser naar: http://localhost:8000

### Bediening

1. **Selecteer een Numberblock** (onderaan) om een kleur te kiezen
2. **Selecteer een grid grootte** (rechts) om het aantal vakjes te bepalen
3. **Klik/tap op vakjes** in het grid om ze in te kleuren
4. **Klik/tap opnieuw** op een gekleurd vakje om het zwart te maken
5. **Wissen knop** om het hele grid te legen
6. **Fullscreen knop** voor volledige scherm modus

## Technologie

- Vanilla HTML/CSS/JavaScript (geen frameworks)
- Geoptimaliseerd voor touchscreen en muis input
- Responsive layout met CSS Grid

## Toekomstige Features

- 🔊 Geluidseffecten
- 💾 Opslaan en laden van tekeningen
- 🎯 Opdrachten mode (patronen namaken)
- 🎤 Custom geluiden opnemen

## Structuur

```
/home/wouter/numberspel/
├── index.html              # Main HTML
├── css/
│   ├── main.css           # Overall layout
│   ├── grid.css           # Grid styling
│   └── toolbar.css        # Toolbar styling
├── js/
│   ├── config.js          # Numberblocks config
│   ├── utils.js           # Touch/mouse events
│   ├── state.js           # State management
│   ├── grid.js            # Grid rendering
│   ├── toolbar.js         # Toolbar rendering
│   └── main.js            # App initialization
└── assets/
    └── numberblocks/      # PNG images (1-9, squares)
```

## Numberblock Kleuren

1. Rood (Crimson)
2. Oranje
3. Geel
4. Groen (Lime)
5. Oranje-rood
6. Bruin
7. Wit
8. Paars
9. Blauw
