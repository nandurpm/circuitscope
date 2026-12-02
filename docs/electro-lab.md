# ELECTRO Lab on CircuitScope
The browser workbench is hosted at `/electro/`. It includes the calculator catalogue, utilities and unit converter, English/Tamil lessons, a simulated multimeter, pinout and resource tables, part databases and component artwork. Bookmarks, recent items, calculation inputs and saved results use a dedicated local browser key, not the Android preference store or any cloud account.
 
- Source: ELECTRO commit `bc4b161dad7aeeacef7ed95c31f8cdccb1a21a2f`, under the MIT license.
- The compiled module reuses the Android Kotlin calculator, utility and converter models. The adapter isolates JVM-only display formatting and radix operations; the browser UI implements the colour bands and formula browser separately. The site does not execute expressions as JavaScript.
- Core calculations do not call a backend. Reference content and component illustrations are read from the pinned public ELECTRO commit on demand, so first-time access to them requires Internet access. Artwork is illustrative, not manufacturer authority.
- Android UI, Android update/install handling, and mobile OS integration remain app-only. Preferences do not sync between the web and the Android app. No electrical connection to an actual meter is made.
- Rebuild the engine and local catalogue assets: `bash scripts/electro/build.sh /path/to/electro /path/to/kotlin-compiler-package` with Kotlin compiler 2.4.21, JDK 17, Python 3 and Node.js. The source notices ship with the web application. Run `node scripts/check-electro-lab.mjs` after rebuilding.
