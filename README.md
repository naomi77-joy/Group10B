# Virtual Biology Laboratory

A free, browser-based biology lab for Classes 8, 9 and 10. Students can explore 22 guided experiments, interact with procedural Three.js models, take short quizzes, and save progress in the browser.

Try the live site: <https://naomi77-joy.github.io/Group10B/>.

The repository is public, and GitHub Actions deploys the site to GitHub Pages when changes are pushed to `main`.

## Run in Visual Studio Code

1. Open this folder in VS Code.
2. Install a current Node.js LTS release if Node.js is not already available.
3. Open the integrated terminal and run:

   ```powershell
   npm install
   npm run dev
   ```

4. Open the local URL printed by Vite (normally `http://localhost:5173`).

Create a production build with `npm run build`; preview it with `npm run preview`.

The app does not require a backend, paid service, or external 3D assets. Experiment completion, quiz scores and recent activity are stored in the browser's LocalStorage. Three.js models are generated from lightweight geometry. If WebGL is unavailable, the experiment instructions and controls remain available as a 2D fallback.

## Project structure

- `src/data/experiments.js` — class-wise experiment guides and quizzes
- `src/lab/scene.js` — reusable procedural Three.js laboratory and experiment models
- `src/main.js` — navigation, experiment workflow, controls, quizzes and progress
- `src/styles.css` — responsive layout and component styling
- `index.html` — app entry point

## Using the lab

Choose a class or browse the experiment library, open an experiment guide, and enter the virtual lab. Drag the scene to orbit, scroll to zoom, and drag equipment to move it. Use the experiment controls to change the model, record an observation, reveal the result, and complete the quiz. The dashboard shows progress saved on the current device.

3D biology models are simplified educational representations. They are intended to explain concepts and do not replace supervised laboratory practice or safety guidance.
# Group10B
Community Project

### Live Chemistry Virtual Lab
Open the interactive 3D lab here: https://chemistry-virtual-lab-group10b.onrender.com/chemistry
