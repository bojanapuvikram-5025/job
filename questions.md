# Questions to Ask

- **What data/props will be passed to this component?**
  - The component currently accepts a `words` prop, which is an optional array of strings. We need to know if the application will pass dynamic words, and if so, how they are generated or fetched.
- **Are there any specific state management requirements?**
  - The component relies heavily on internal `useRef` for the animation loop and `useEffect` for setup/teardown. Does the rest of the application need to control when the animation starts, stops, or changes words, which might require lifting state or exposing an imperative handle?
- **Are there any required assets (images, icons, etc.)?**
  - The component draws its own particles via Canvas. It doesn't seem to require external images or icons based on the provided code.
- **What is the expected responsive behavior?**
  - The canvas currently has hardcoded `canvas.width = 1000` and `canvas.height = 500`. We need to determine if it should resize dynamically with the window or container.
- **What is the best place to use this component in the app?**
  - Given its visual nature, it seems ideal for a hero section on a landing page, an engaging background, or a feature showcase. Where is the intended integration point?
