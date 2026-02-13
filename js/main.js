import { App } from "./App.js";

console.log('main.js loaded');
console.log('THREE available?', typeof window.THREE);
console.log('PIXI available?', typeof window.PIXI);
console.log('gsap available?', typeof window.gsap);

window.addEventListener("load", () => {
  console.log('Window loaded, starting app...');
  const app = new App();
  app.start();
});
