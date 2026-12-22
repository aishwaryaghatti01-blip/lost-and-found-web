// Serve the built Vite app from the static assets binding
export default {
  async fetch(request, env) {
    return env.ASSETS.fetch(request);
  },
};
