# Modelli 3D `.glb` per DinoColori

Questa cartella ospita eventuali modelli 3D fotorealistici in formato **GLB / GLTF** (es. creati con Blender, Tripo3D, Meshy o Sketchfab).

## Come aggiungere un modello 3D `.glb` permanente
1. Copia il file `.glb` in questa cartella con il nome dell'ID del personaggio, ad esempio:
   - `assets/models/saetta.glb`
   - `assets/models/goku.glb`
   - `assets/models/spidey.glb`
   - `assets/models/topolino.glb`
2. Registralo in `CARTOON_GLB_MODELS` dentro `app.js`:
   ```js
   const CARTOON_GLB_MODELS = {
     goku: 'assets/models/goku.glb',
     saetta: 'assets/models/saetta.glb'
   };
   ```

## Come provare subito un file `.glb` dal computer o telefono
Apri la vista **🧊 Vista 3D** su qualsiasi personaggio in **Cartoni** o **Spidey** e clicca il pulsante **📦 .GLB** in alto a sinistra (oppure trascina il file `.glb` direttamente sopra il palco 3D): il modello verrà centrato, scalato e illuminato automaticamente con luci studio HDRI a 360°!
