# Reusable Blender engineering geometry library

Original procedural, illustrative geometry (not manufacturer CAD). Run in Blender 4.x+ in a new workspace; generates one independent named .blend per requested model. Models include induction motor assembly, stator, squirrel-cage rotor/shaft, contactor, MCB, PLC, transformer, relay. Named parts/materials are editable for animation. Schematic geometry is a visual starting point only: compare actual product drawings and engineering references before explaining operation, slots, coil layout, contact path, trip mechanism, insulation or ratings. Not for fabrication, certification, wiring or safety design.

```sh
blender -b --factory-startup --python-exit-code 1 --python skills/engineering-models/build_models.py -- --out /path/to/new/project --model all
```

Open a .blend, inspect parts in the Outliner, adjust actual dimensions/model topology, animate part transforms or cutaways, and choose camera/lighting for the narration. Motor components are separately named; the rotor cage, shaft and stator winding visuals are simplified. The MCB, contactor and PLC are generic schematic models; no exact internal mechanism or commercial model is claimed. The generator refuses to overwrite existing outputs unless explicitly requested. Render a single frame first. See [Windows guide](../ANTIGRAVITY_WINDOWS.md) and [CMS contract](../CONTENT_CMS.md). Blender execution on the actual target machine must be verified before claiming render readiness.
