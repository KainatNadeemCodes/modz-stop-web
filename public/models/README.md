# Custom 3D Vehicle Models (`.glb`)

By default, the MODZ STOP LTD 3D Studio renders built-in sculpted 3D vehicles (**Luxury SUV** and **Executive GT**) with zero external downloads so mobile devices load instantly.

## How to Drop In a Custom `.glb` Car Model
1. Place a Draco-compressed `.glb` file in this folder (for example: `public/models/g-wagon.glb`, ideally under 3 MB for mobile performance).
2. Name meshes cleanly inside Blender/glTF using keywords `body`/`paint`, `roof`, `glass`/`window`, and `chrome`/`trim` so the live Wrap, Roof Wrap, Window Tint, and De-Chrome controls map automatically.
3. Add to `.env`:
   ```env
   NEXT_PUBLIC_CUSTOM_CAR_GLB="/models/g-wagon.glb"
   ```
4. Restart the app — the 3D studio will automatically switch to your custom `.glb` model while preserving all live materials, lighting, and WhatsApp booking links.
