# Modelli 3D `.glb` per DinoColori

Questa cartella ospita veri modelli 3D completi in formato **GLB** (es. creati con **Tripo3D**, **Meshy.ai**, **Blender** o scaricati da **Sketchfab**).

## Come aggiungere un modello 3D `.glb` permanente
1. Metti il file `.glb` in questa cartella usando l'ID esatto del personaggio, ad esempio:
   - `assets/models/ironman.glb`
   - `assets/models/spidey.glb`
   - `assets/models/goku.glb`
   - `assets/models/vegeta.glb`
   - `assets/models/topolino.glb`
   - `assets/models/elsa.glb`
   - `assets/models/luffy.glb`
   - `assets/models/saetta.glb`
2. Aggiungi l'ID nell'elenco in `assets/models/manifest.json`:
   ```json
   {
     "models": ["ironman", "spidey", "goku", "topolino"]
   }
   ```
   L'app lo rileverà automaticamente all'avvio e aprirà il vero modello 3D a 360° con luci da studio!

## Come provare subito un file `.glb` dal telefono o PC
Apri qualsiasi personaggio in **Cartoni** o **Spidey**, clicca **🧊 Palco 3D / .GLB** e poi **📦 .GLB** in alto a sinistra (oppure trascina il file `.glb` sopra il riquadro 3D): il modello verrà centrato, scalato e illuminato automaticamente a 360°!
