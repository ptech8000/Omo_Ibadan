# Real 3D Models Drop-In Guide (Characters, Cars & Ibadan Landmarks)

**Ibadan Life 3D** automatically detects any `.glb` file dropped into the folders below — **zero code changes needed**, automatic ground alignment (`y = 0`), automatic height/length scaling, real shadow casting, and automatic **Mixamo animation playback** (`Idle`, `Walk`, `Sit`, `Sleep`).

---

## 1. Rigged Human Characters (`public/models/characters/`)
Create realistic avatars at **[Ready Player Me](https://readyplayer.me)** or **[Mixamo](https://www.mixamo.com)** (free), combine **Idle + Walk + Sit + Sleep** animations in Blender (or export from Mixamo as `.glb`), and drop them here:

- `public/models/characters/player.glb` — Replaces your playable character (or use a specific avatar ID like `avatar_tunde.glb`, `avatar_amara.glb`, `avatar_musa.glb`, `avatar_kemi.glb`)
- `public/models/characters/human.glb` — Replaces **all** NPCs and pedestrians at once!
- Or customize individual Ibadan NPCs:
  - `npc_tobi.glb` (Tobi Micra Driver)
  - `npc_iya_basira.glb` (Iya Basira Amala Buka)
  - `npc_prof.glb` (Prof. Adeyemi)
  - `npc_kemi.glb` (Officer Kemi)
  - `npc_baba_mapo.glb` (Baba Mapo)
  - `npc_seyi.glb` (Seyi)

> **Animation Clip Names Detected Automatically:**
> - **Walk:** any clip containing `walk`, `run`, `jog`, or `locomotion`
> - **Idle:** any clip containing `idle`, `breath`, or `stand`
> - **Sit (Watching TV / Remote Work):** any clip containing `sit`, `chair`, or `sofa`
> - **Sleep (In Bed):** any clip containing `sleep` or `lay`

---

## 2. Real Ibadan Cars (`public/models/cars/`)
Download low-poly `.glb` vehicles from **Sketchfab** or **CGTrader**, paint the Micra in Ibadan yellow & maroon in Blender, and drop them here:

- `public/models/cars/micra.glb` (or `car_micra.glb`) — Replaces **ALL** Ibadan Micra taxis (your car, AI traffic, and live street scenarios!)
- `public/models/cars/car_keke.glb` — Ibadan Keke Napep
- `public/models/cars/car_corolla.glb` — Ring Road Sedan (Toyota Corolla)
- `public/models/cars/car_suv.glb` — Jericho Luxury SUV

---

## 3. Real Ibadan Landmarks (`public/models/landmarks/`)
Model in **Blender** or convert real Ibadan photos to 3D with **Polycam / Luma AI / Meshy**, and drop them into `public/models/landmarks/` (or directly into `public/models/`):

- `government_house.glb` — Oyo State Government House (Agodi GRA)
- `oyo_secretariat.glb` — Oyo State Secretariat (Agodi)
- `cocoa_house.glb` — Cocoa House (Dugbe)
- `mapo_hall.glb` — Mapo Hall (Oja Oba)
- `ui_gate.glb` — University of Ibadan Gate
- `bowers_tower.glb` — Bower's Tower (Oke Are)
- `uch_hospital.glb` — UCH Ibadan Hospital
- `shoprite_palms.glb` — Shoprite / Palms Mall (Ring Road)
- `foodco.glb` — FoodCo Supermarket
- `ventura_mall.glb` — Ventura Mall (Samonda)
- `heritage_mall.glb` — Heritage Mall (Dugbe)
- `item7go.glb` — Item7Go
- `osuntokun_strip.glb` — Osuntokun Avenue
- `first_health.glb` — First Health Synergy Wellness
- `agodi_gardens.glb` — Agodi Gardens
- `adamasingba_stadium.glb` — Adamasingba (Lekan Salami) Stadium
- `bodija_market.glb` — Bodija Market
- `amala_buka.glb` — Iya Basira Amala Buka
- `player_home.glb` — Your Home (Mokola)
- `jericho_estate.glb` — Jericho GRA & Akobo
- `oluyole_work.glb` — Oluyole Work Hub
- `auto_mart.glb` — Ring Road Auto Mart
- `iwo_road_events.glb` — Iwo Road Interchange
- `polling_unit.glb` — Challenge Polling Unit 04
- `akobo_hub.glb` — Akobo / Basorun Hub

---

## Recommended Export Settings (Fast Web + Android)
- Format: **glTF Binary (`.glb`)** with **Draco compression**
- Triangles: **3,000 – 15,000** per landmark/car, **5,000 – 12,000** per character
- Textures: **512×512 or 1024×1024** JPEG/WebP embedded inside the `.glb`
- Orientation: Facing **`+Z`** (height & ground position `y = 0` are auto-normalized by the game!)
